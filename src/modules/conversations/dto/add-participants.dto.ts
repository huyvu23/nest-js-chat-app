import { IsArray, IsUUID } from 'class-validator';

/**
 * DTO for adding participants to a conversation
 */
export class AddParticipantsDto {
    /**
     * Array of user IDs to add to the conversation
     */
    @IsArray()
    @IsUUID('4', { each: true })
    userIds: string[];
}
