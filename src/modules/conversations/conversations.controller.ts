import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Put,
    UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

/**
 * Conversations Controller
 * Handles conversation management HTTP requests
 * All endpoints require authentication
 */
@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
    constructor(private readonly conversationsService: ConversationsService) { }

    /**
     * Create a new conversation
     * POST /conversations
     * 
     * @param user - Current authenticated user
     * @param createConversationDto - Conversation creation data
     * @returns Created conversation
     */
    @Post()
    createConversation(
        @CurrentUser() user: User,
        @Body() createConversationDto: CreateConversationDto,
    ) {
        return this.conversationsService.createConversation(
            user.id,
            createConversationDto,
        );
    }

    /**
     * Get all conversations for current user
     * GET /conversations
     * 
     * @param user - Current authenticated user
     * @returns Array of user's conversations
     */
    @Get()
    getUserConversations(@CurrentUser() user: User) {
        return this.conversationsService.getUserConversations(user.id);
    }

    /**
     * Get conversation by ID
     * GET /conversations/:id
     * 
     * @param user - Current authenticated user
     * @param id - Conversation ID
     * @returns Conversation details
     */
    @Get(':id')
    getConversation(@CurrentUser() user: User, @Param('id') id: string) {
        return this.conversationsService.findById(id, user.id);
    }

    /**
     * Add participants to a conversation
     * POST /conversations/:id/participants
     * Only works for GROUP conversations
     * 
     * @param user - Current authenticated user
     * @param id - Conversation ID
     * @param addParticipantsDto - User IDs to add
     * @returns Updated conversation
     */
    @Post(':id/participants')
    addParticipants(
        @CurrentUser() user: User,
        @Param('id') id: string,
        @Body() addParticipantsDto: AddParticipantsDto,
    ) {
        return this.conversationsService.addParticipants(
            id,
            user.id,
            addParticipantsDto.userIds,
        );
    }

    /**
     * Mark conversation as read
     * PUT /conversations/:id/read
     * Updates last read timestamp for current user
     * 
     * @param user - Current authenticated user
     * @param id - Conversation ID
     */
    @Put(':id/read')
    markAsRead(@CurrentUser() user: User, @Param('id') id: string) {
        return this.conversationsService.markAsRead(id, user.id);
    }
}
