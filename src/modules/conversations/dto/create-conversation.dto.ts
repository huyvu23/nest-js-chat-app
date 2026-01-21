import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ConversationType } from '../entities/conversation.entity';

/**
 * DTO for creating a new conversation
 */
export class CreateConversationDto {
    /**
     * Type of conversation (DIRECT or GROUP)
     */
    @IsEnum(ConversationType)
    @IsNotEmpty()
    type: ConversationType;

    /**
     * Conversation name (required for GROUP, optional for DIRECT)
     */
    @IsString()
    @IsOptional()
    name?: string;

    /**
     * Array of participant user IDs
     * For DIRECT: must contain exactly 1 other user ID (creator is added automatically)
     * For GROUP: can contain multiple user IDs
     */
    @IsArray()
    @IsUUID('4', { each: true })
    @IsNotEmpty()
    participantIds: string[];
}
