import { IsOptional, IsString } from 'class-validator';

/**
 * DTO for updating user profile
 * All fields are optional
 */
export class UpdateUserDto {
    @IsString()
    @IsOptional()
    username?: string;

    @IsString()
    @IsOptional()
    avatar?: string;
}
