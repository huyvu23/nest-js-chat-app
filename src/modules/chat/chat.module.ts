import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChatGateway } from './chat.gateway';
import { MessagesModule } from '../messages/messages.module';
import { UsersModule } from '../users/users.module';

/**
 * Chat Module
 * Provides WebSocket gateway for real-time chat functionality
 * Requires JWT for WebSocket authentication
 */
@Module({
    imports: [
        MessagesModule,
        UsersModule,
        // Import JwtModule for WsJwtGuard
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('jwt.secret') || 'default-secret',
                signOptions: { expiresIn: '7d' },
            }),
            inject: [ConfigService],
        }),
    ],
    providers: [ChatGateway],
    exports: [ChatGateway], // Export for potential use in other modules
})
export class ChatModule { }
