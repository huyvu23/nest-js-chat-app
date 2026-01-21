import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    ParseIntPipe,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

/**
 * Messages Controller
 * Handles message-related HTTP requests
 * All endpoints require authentication
 */
@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
    constructor(private readonly messagesService: MessagesService) { }

    /**
     * Create a new message
     * POST /messages
     * 
     * @param user - Current authenticated user
     * @param createMessageDto - Message data
     * @returns Created message
     */
    @Post()
    createMessage(
        @CurrentUser() user: User,
        @Body() createMessageDto: CreateMessageDto,
    ) {
        return this.messagesService.createMessage(user.id, createMessageDto);
    }

    /**
     * Get messages for a conversation (paginated)
     * GET /messages/conversation/:conversationId?page=1&limit=50
     * 
     * @param user - Current authenticated user
     * @param conversationId - Conversation ID
     * @param page - Page number (default: 1)
     * @param limit - Messages per page (default: 50)
     * @returns Paginated messages
     */
    @Get('conversation/:conversationId')
    getConversationMessages(
        @CurrentUser() user: User,
        @Param('conversationId') conversationId: string,
        @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
        @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 50,
    ) {
        return this.messagesService.getConversationMessages(
            conversationId,
            user.id,
            page,
            limit,
        );
    }

    /**
     * Get a single message by ID
     * GET /messages/:id
     * 
     * @param user - Current authenticated user
     * @param id - Message ID
     * @returns Message details
     */
    @Get(':id')
    getMessage(@CurrentUser() user: User, @Param('id') id: string) {
        return this.messagesService.findById(id, user.id);
    }

    /**
     * Delete a message
     * DELETE /messages/:id
     * 
     * @param user - Current authenticated user
     * @param id - Message ID
     */
    @Delete(':id')
    deleteMessage(@CurrentUser() user: User, @Param('id') id: string) {
        return this.messagesService.deleteMessage(id, user.id);
    }
}
