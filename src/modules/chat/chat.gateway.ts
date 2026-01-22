import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { MessagesService } from '../messages/messages.service';
import { UsersService } from '../users/users.service';
import { SendMessageDto } from './dto/send-message.dto';
import { TypingDto } from './dto/typing.dto';
import { CLIENT_EVENTS, SERVER_EVENTS } from './chat.events';

/**
 * Chat Gateway
 * Handles WebSocket connections for real-time messaging
 * Features:
 * - Real-time message delivery
 * - Typing indicators
 * - Online/offline status
 * - User presence in conversations
 */
@WebSocketGateway({
    cors: {
        origin: '*', // Configure this properly in production
        credentials: true,
    },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    // Map to store user ID -> socket ID mappings for presence
    private userSockets: Map<string, string> = new Map();

    constructor(
        private messagesService: MessagesService,
        private usersService: UsersService,
    ) { }

    /**
     * Handle client connection
     * Called when a client connects to the WebSocket
     * Extracts user info from JWT and tracks connection
     * 
     * @param client - Connected socket client
     */
    async handleConnection(client: Socket) {
        try {
            // Token is validated in WsJwtGuard, but for connection we need to extract user
            const token = client.handshake?.auth?.token || client.handshake?.query?.token;

            if (!token) {
                client.disconnect();
                return;
            }

            // Note: In production, verify token here using JwtService
            // For now, we'll get user info from events that use WsJwtGuard
            console.log(`Client connected: ${client.id}`);

        } catch (error) {
            console.error('Connection error:', error);
            client.disconnect();
        }
    }

    /**
     * Handle client disconnection
     * Updates user's last seen timestamp and removes from online users
     * 
     * @param client - Disconnected socket client
     */
    async handleDisconnect(client: Socket) {
        try {
            // Use explicitly stored userId if available (set in handleUserJoin), or fallback
            const userId = client.data.userId || client.data.user?.sub;

            if (userId) {
                // Update last seen
                await this.usersService.updateLastSeen(userId);

                // Remove from user sockets map
                this.userSockets.delete(userId);

                // Broadcast offline status to all clients
                this.server.emit(SERVER_EVENTS.USER_OFFLINE, { userId });
            }

            console.log(`Client disconnected: ${client.id}`);
        } catch (error) {
            console.error('Disconnection error:', error);
        }
    }


    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.USER_JOIN)
    async handleUserJoin(@ConnectedSocket() client: Socket) {
        const userId = client.data.user.sub;
        const username = client.data.user.username;

        console.log('User joined:', userId);

        // --- SỬA ĐOẠN NÀY ---
        client.data.userId = userId;
        client.data.username = username; // Lưu username vào client.data
        // --------------------

        this.userSockets.set(userId, client.id);

        client.broadcast.emit(SERVER_EVENTS.USER_ONLINE, {
            userId,
            username,
        });

        const onlineUserIds = Array.from(this.userSockets.keys());

        for (const onlineUserId of onlineUserIds) {
            if (onlineUserId === userId) continue;

            const socketId = this.userSockets.get(onlineUserId);
            if (!socketId) continue;

            const socket = this.server.sockets.sockets.get(socketId);
            if (!socket) continue;

            // --- SỬA ĐOẠN NÀY ---
            // Kiểm tra username từ data thay vì data.user
            if (socket.data.username) {
                client.emit(SERVER_EVENTS.USER_ONLINE, {
                    userId: onlineUserId,
                    username: socket.data.username, // Lấy username từ data
                });
            } else {
                console.log(`Socket ${socketId} exists but has no user data`);
            }
            // --------------------
        }

        return { status: 'joined', userId };
    }

    /**
     * Handle sending a message
     * Creates message in database and broadcasts to conversation participants
     * 
     * Event: 'message:send'
     * Payload: SendMessageDto { conversationId, content }
     * Returns: Created message
     * Emits: 'message:new' to conversation participants
     */
    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.MESSAGE_SEND)
    async handleSendMessage(
        @MessageBody() sendMessageDto: SendMessageDto,
        @ConnectedSocket() client: Socket,
    ) {
        try {
            const userId = client.data.user.sub;

            // Create message using MessagesService
            const message = await this.messagesService.createMessage(userId, {
                conversationId: sendMessageDto.conversationId,
                content: sendMessageDto.content,
            });

            // Broadcast message to conversation room
            // In a production app, you'd want to manage room subscriptions
            // For now, we'll emit to all clients and let them filter
            this.server.emit(SERVER_EVENTS.MESSAGE_NEW, message);

            return message;
        } catch (error) {
            return { error: error.message };
        }
    }

    /**
     * Handle user typing indicator
     * Broadcasts typing status to other conversation participants
     * 
     * Event: 'typing:start'
     * Payload: TypingDto { conversationId }
     * Emits: 'typing:user' to conversation participants
     */
    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.TYPING_START)
    async handleTypingStart(
        @MessageBody() typingDto: TypingDto,
        @ConnectedSocket() client: Socket,
    ) {
        const userId = client.data.user.sub;
        const username = client.data.user.username;

        // Broadcast typing indicator (exclude sender)
        client.broadcast.emit(SERVER_EVENTS.TYPING_USER, {
            conversationId: typingDto.conversationId,
            userId,
            username,
            isTyping: true,
        });

        return { status: 'typing_started' };
    }

    /**
     * Handle user stopped typing
     * Broadcasts stop typing status to conversation participants
     * 
     * Event: 'typing:stop'
     * Payload: TypingDto { conversationId }
     * Emits: 'typing:user' to conversation participants
     */
    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.TYPING_STOP)
    async handleTypingStop(
        @MessageBody() typingDto: TypingDto,
        @ConnectedSocket() client: Socket,
    ) {
        const userId = client.data.user.sub;
        const username = client.data.user.username;

        // Broadcast stop typing (exclude sender)
        client.broadcast.emit(SERVER_EVENTS.TYPING_USER, {
            conversationId: typingDto.conversationId,
            userId,
            username,
            isTyping: false,
        });

        return { status: 'typing_stopped' };
    }

    /**
     * Handle user joining a conversation room
     * Allows targeted message delivery to conversation participants
     * 
     * Event: 'conversation:join'
     * Payload: { conversationId: string }
     */
    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.CONVERSATION_JOIN)
    async handleJoinConversation(
        @MessageBody() data: { conversationId: string },
        @ConnectedSocket() client: Socket,
    ) {
        // Join the conversation room
        client.join(data.conversationId);

        return { status: 'joined', conversationId: data.conversationId };
    }

    /**
     * Handle user leaving a conversation room
     * 
     * Event: 'conversation:leave'
     * Payload: { conversationId: string }
     */
    @UseGuards(WsJwtGuard)
    @SubscribeMessage(CLIENT_EVENTS.CONVERSATION_LEAVE)
    async handleLeaveConversation(
        @MessageBody() data: { conversationId: string },
        @ConnectedSocket() client: Socket,
    ) {
        // Leave the conversation room
        client.leave(data.conversationId);

        return { status: 'left', conversationId: data.conversationId };
    }

    /**
     * Utility method to send message to specific conversation
     * Can be called from other services
     * 
     * @param conversationId - Conversation ID
     * @param event - Event name
     * @param data - Data to send
     */
    emitToConversation(conversationId: string, event: string, data: any) {
        this.server.to(conversationId).emit(event, data);
    }

    /**
     * Utility method to send message to specific user
     * 
     * @param userId - User ID
     * @param event - Event name
     * @param data - Data to send
     */
    emitToUser(userId: string, event: string, data: any) {
        const socketId = this.userSockets.get(userId);
        if (socketId) {
            this.server.to(socketId).emit(event, data);
        }
    }
}
