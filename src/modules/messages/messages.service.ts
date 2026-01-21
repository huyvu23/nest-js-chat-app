import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { ConversationsService } from '../conversations/conversations.service';

/**
 * Messages Service
 * Handles message creation, retrieval, and pagination
 * Validates user access to conversations before operations
 */
@Injectable()
export class MessagesService {
    constructor(
        @InjectRepository(Message)
        private messageRepository: Repository<Message>,
        private conversationsService: ConversationsService,
    ) { }

    /**
     * Create a new message
     * Validates that user is a participant in the conversation
     * 
     * @param userId - ID of user sending the message
     * @param createMessageDto - Message data
     * @returns Created message with sender info
     */
    async createMessage(
        userId: string,
        createMessageDto: CreateMessageDto,
    ): Promise<Message> {
        const { conversationId, content, type, metadata } = createMessageDto;

        // Verify user is participant in conversation
        await this.conversationsService.findById(conversationId, userId);

        // Create message
        const message = this.messageRepository.create({
            conversationId,
            senderId: userId,
            content,
            type,
            metadata,
        });

        const savedMessage = await this.messageRepository.save(message);

        // Fetch with relations for return
        const messageWithRelations = await this.messageRepository.findOne({
            where: { id: savedMessage.id },
            relations: ['sender', 'conversation'],
        });

        if (!messageWithRelations) {
            throw new Error('Failed to retrieve created message');
        }

        return messageWithRelations;
    }

    /**
     * Get messages for a conversation with pagination
     * Returns messages in reverse chronological order (newest first)
     * 
     * @param conversationId - Conversation ID
     * @param userId - User requesting messages
     * @param page - Page number (1-indexed)
     * @param limit - Messages per page
     * @returns Paginated messages with metadata
     */
    async getConversationMessages(
        conversationId: string,
        userId: string,
        page: number = 1,
        limit: number = 50,
    ): Promise<{ messages: Message[]; total: number; page: number; totalPages: number }> {
        // Verify user is participant
        await this.conversationsService.findById(conversationId, userId);

        // Calculate offset
        const skip = (page - 1) * limit;

        // Get messages with pagination
        const [messages, total] = await this.messageRepository.findAndCount({
            where: { conversationId },
            relations: ['sender'],
            order: { createdAt: 'DESC' },
            take: limit,
            skip,
        });

        return {
            messages,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }

    /**
     * Get a single message by ID
     * Validates user has access to the conversation
     * 
     * @param messageId - Message ID
     * @param userId - User requesting the message
     * @returns Message with sender info
     */
    async findById(messageId: string, userId: string): Promise<Message> {
        const message = await this.messageRepository.findOne({
            where: { id: messageId },
            relations: ['sender', 'conversation'],
        });

        if (!message) {
            throw new NotFoundException('Message not found');
        }

        // Verify user is participant in the conversation
        await this.conversationsService.findById(message.conversationId, userId);

        return message;
    }

    /**
     * Get unread message count for a conversation
     * Counts messages created after user's last read timestamp
     * 
     * @param conversationId - Conversation ID
     * @param userId - User ID
     * @param lastReadAt - User's last read timestamp
     * @returns Number of unread messages
     */
    async getUnreadCount(
        conversationId: string,
        userId: string,
        lastReadAt: Date | null,
    ): Promise<number> {
        if (!lastReadAt) {
            // If never read, count all messages not sent by user
            return this.messageRepository.count({
                where: {
                    conversationId,
                    senderId: userId ? undefined : userId, // Exclude own messages
                },
            });
        }

        return this.messageRepository
            .createQueryBuilder('message')
            .where('message.conversationId = :conversationId', { conversationId })
            .andWhere('message.senderId != :userId', { userId })
            .andWhere('message.createdAt > :lastReadAt', { lastReadAt })
            .getCount();
    }

    /**
     * Delete a message
     * Only the sender can delete their own messages
     * 
     * @param messageId - Message ID
     * @param userId - User requesting deletion
     */
    async deleteMessage(messageId: string, userId: string): Promise<void> {
        const message = await this.messageRepository.findOne({
            where: { id: messageId },
        });

        if (!message) {
            throw new NotFoundException('Message not found');
        }

        if (message.senderId !== userId) {
            throw new ForbiddenException('You can only delete your own messages');
        }

        await this.messageRepository.delete(messageId);
    }
}
