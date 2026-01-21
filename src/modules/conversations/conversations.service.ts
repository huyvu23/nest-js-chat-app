import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation, ConversationType } from './entities/conversation.entity';
import { ConversationParticipant } from './entities/conversation-participant.entity';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UsersService } from '../users/users.service';

/**
 * Conversations Service
 * Handles conversation creation, participant management, and retrieval
 * Implements business logic for both direct and group conversations
 */
@Injectable()
export class ConversationsService {
    constructor(
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
        @InjectRepository(ConversationParticipant)
        private participantRepository: Repository<ConversationParticipant>,
        private usersService: UsersService,
    ) { }

    /**
     * Create a new conversation
     * For DIRECT conversations: checks if conversation already exists between users
     * For GROUP conversations: creates new conversation with all participants
     * 
     * @param userId - ID of user creating the conversation
     * @param createConversationDto - Conversation creation data
     * @returns Created conversation with participants
     */
    async createConversation(
        userId: string,
        createConversationDto: CreateConversationDto,
    ): Promise<Conversation> {
        const { type, name, participantIds } = createConversationDto;

        // Validate participant count based on conversation type
        if (type === ConversationType.DIRECT && participantIds.length !== 1) {
            throw new BadRequestException(
                'Direct conversation must have exactly 1 other participant',
            );
        }

        // Check if all participants exist
        const participants = await this.usersService.findByIds(participantIds);
        if (participants.length !== participantIds.length) {
            throw new NotFoundException('One or more participants not found');
        }

        // For DIRECT conversations, check if conversation already exists
        if (type === ConversationType.DIRECT) {
            const existingConversation = await this.findDirectConversation(
                userId,
                participantIds[0],
            );
            if (existingConversation) {
                return existingConversation;
            }
        }

        // Create conversation
        const conversation = this.conversationRepository.create({
            type,
            name: type === ConversationType.GROUP && name ? name : undefined,
            createdBy: userId,
        });

        await this.conversationRepository.save(conversation);

        // Add creator as participant
        await this.addParticipant(conversation.id, userId);

        // Add other participants
        for (const participantId of participantIds) {
            await this.addParticipant(conversation.id, participantId);
        }

        // Fetch and return conversation with relations
        return this.findById(conversation.id, userId);
    }

    /**
     * Find existing direct conversation between two users
     * Used to prevent duplicate direct conversations
     * 
     * @param userId1 - First user ID
     * @param userId2 - Second user ID
     * @returns Conversation if exists, null otherwise
     */
    async findDirectConversation(
        userId1: string,
        userId2: string,
    ): Promise<Conversation | null> {
        const conversation = await this.conversationRepository
            .createQueryBuilder('conversation')
            .innerJoin('conversation.participants', 'p1', 'p1.userId = :userId1', { userId1 })
            .innerJoin('conversation.participants', 'p2', 'p2.userId = :userId2', { userId2 })
            .where('conversation.type = :type', { type: ConversationType.DIRECT })
            .getOne();

        return conversation || null;
    }

    /**
     * Get all conversations for a user
     * Returns conversations ordered by most recent activity
     * 
     * @param userId - User ID
     * @returns Array of conversations with participant info
     */
    async getUserConversations(userId: string): Promise<Conversation[]> {
        const conversations = await this.conversationRepository
            .createQueryBuilder('conversation')
            .innerJoin('conversation.participants', 'participant', 'participant.userId = :userId', { userId })
            .leftJoinAndSelect('conversation.participants', 'allParticipants')
            .leftJoinAndSelect('allParticipants.user', 'user')
            .leftJoinAndSelect('conversation.creator', 'creator')
            .orderBy('conversation.updatedAt', 'DESC')
            .getMany();

        return conversations;
    }

    /**
     * Get conversation by ID
     * Verifies user has access to the conversation
     * 
     * @param conversationId - Conversation ID
     * @param userId - User ID requesting access
     * @returns Conversation with participants
     * @throws NotFoundException if conversation not found
     * @throws ForbiddenException if user is not a participant
     */
    async findById(conversationId: string, userId: string): Promise<Conversation> {
        const conversation = await this.conversationRepository.findOne({
            where: { id: conversationId },
            relations: ['participants', 'participants.user', 'creator'],
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        // Check if user is a participant
        const isParticipant = conversation.participants.some(
            (p) => p.userId === userId,
        );

        if (!isParticipant) {
            throw new ForbiddenException('You are not a participant in this conversation');
        }

        return conversation;
    }

    /**
     * Add participant to conversation
     * Only works for GROUP conversations
     * 
     * @param conversationId - Conversation ID
     * @param userId - User ID to add
     */
    async addParticipant(conversationId: string, userId: string): Promise<void> {
        // Check if already a participant
        const existing = await this.participantRepository.findOne({
            where: { conversationId, userId },
        });

        if (existing) {
            return; // Already a participant
        }

        const participant = this.participantRepository.create({
            conversationId,
            userId,
        });

        await this.participantRepository.save(participant);
    }

    /**
     * Add multiple participants to a conversation
     * Only works for GROUP conversations
     * 
     * @param conversationId - Conversation ID
     * @param requestingUserId - User making the request
     * @param userIds - Array of user IDs to add
     * @throws BadRequestException if conversation is DIRECT
     * @throws ForbiddenException if requesting user is not a participant
     */
    async addParticipants(
        conversationId: string,
        requestingUserId: string,
        userIds: string[],
    ): Promise<Conversation> {
        const conversation = await this.findById(conversationId, requestingUserId);

        if (conversation.type === ConversationType.DIRECT) {
            throw new BadRequestException('Cannot add participants to direct conversation');
        }

        // Add each participant
        for (const userId of userIds) {
            await this.addParticipant(conversationId, userId);
        }

        return this.findById(conversationId, requestingUserId);
    }

    /**
     * Remove participant from conversation
     * Only works for GROUP conversations
     * 
     * @param conversationId - Conversation ID
     * @param userId - User ID to remove
     */
    async removeParticipant(conversationId: string, userId: string): Promise<void> {
        await this.participantRepository.delete({ conversationId, userId });
    }

    /**
     * Update last read timestamp for user in conversation
     * Used for read receipts and unread count
     * 
     * @param conversationId - Conversation ID
     * @param userId - User ID
     */
    async markAsRead(conversationId: string, userId: string): Promise<void> {
        await this.participantRepository.update(
            { conversationId, userId },
            { lastReadAt: new Date() },
        );
    }
}
