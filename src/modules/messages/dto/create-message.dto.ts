import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { MessageType } from '../entities/message.entity';

/**
 * DTO for creating a message
 */
export class CreateMessageDto {
    /**
     * Conversation ID where message will be sent
     */
    @IsUUID()
    @IsNotEmpty()
    conversationId: string;

    /**
     * Message content
     */
    @IsString()
    @IsNotEmpty()
    content: string;

    /**
     * Type of message (TEXT, IMAGE, FILE)
     */
    @IsEnum(MessageType)
    @IsOptional()
    type?: MessageType;

    /**
     * Additional metadata for non-text messages
     */
    @IsObject()
    @IsOptional()
    metadata?: Record<string, any>;
}
