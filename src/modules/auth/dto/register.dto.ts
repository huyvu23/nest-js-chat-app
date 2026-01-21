import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

/**
 * DTO for user registration
 * Validates incoming registration requests
 */
export class RegisterDto {
    /**
     * Username must be provided and non-empty
     */
    @IsString()
    @IsNotEmpty()
    username: string;

    /**
     * Valid email address required
     */
    @IsEmail()
    @IsNotEmpty()
    email: string;

    /**
     * Password with minimum length of 6 characters
     * Consider adding complexity requirements in production
     */
    @IsString()
    @MinLength(6)
    password: string;
}
