import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

/**
 * DTO for sending a message via WebSocket
 */
export class SendMessageDto {
    @IsUUID()
    @IsNotEmpty()
    conversationId: string;

    @IsString()
    @IsNotEmpty()
    content: string;
}
