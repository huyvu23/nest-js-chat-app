import { IsNotEmpty, IsUUID } from 'class-validator';

/**
 * DTO for typing indicator
 */
export class TypingDto {
    @IsUUID()
    @IsNotEmpty()
    conversationId: string;
}
