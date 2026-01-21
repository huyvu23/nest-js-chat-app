import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO for user login
 * Accepts either username or email with password
 */
export class LoginDto {
    /**
     * Username or email for login
     */
    @IsString()
    @IsNotEmpty()
    usernameOrEmail: string;

    /**
     * User password
     */
    @IsString()
    @IsNotEmpty()
    password: string;
}
