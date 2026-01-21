import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConversationsController } from './conversations.controller';
import { ConversationsService } from './conversations.service';
import { Conversation } from './entities/conversation.entity';
import { ConversationParticipant } from './entities/conversation-participant.entity';
import { UsersModule } from '../users/users.module';

/**
 * Conversations Module
 * Provides conversation and participant management
 * Exports ConversationsService for use in other modules
 */
@Module({
    imports: [
        TypeOrmModule.forFeature([Conversation, ConversationParticipant]),
        UsersModule, // Import for participant validation
    ],
    controllers: [ConversationsController],
    providers: [ConversationsService],
    exports: [ConversationsService], // Export for use in messages and chat modules
})
export class ConversationsModule { }
