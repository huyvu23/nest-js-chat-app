import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { Message } from './entities/message.entity';
import { ConversationsModule } from '../conversations/conversations.module';

/**
 * Messages Module
 * Provides message management functionality
 * Exports MessagesService for use in chat gateway
 */
@Module({
    imports: [
        TypeOrmModule.forFeature([Message]),
        ConversationsModule, // Import for participant validation
    ],
    controllers: [MessagesController],
    providers: [MessagesService],
    exports: [MessagesService], // Export for use in chat gateway
})
export class MessagesModule { }
