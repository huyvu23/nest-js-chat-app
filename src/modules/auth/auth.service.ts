import {
    Injectable,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt.strategy';

/**
 * Authentication Service
 * Handles user registration, login, and token generation
 * Uses bcrypt for password hashing and JWT for token management
 */
@Injectable()
export class AuthService {
    // Salt rounds for bcrypt hashing (higher = more secure but slower)
    private readonly SALT_ROUNDS = 10;

    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService,
    ) { }

    /**
     * Register a new user
     * Validates uniqueness of username and email
     * Hashes password before storing
     * 
     * @param registerDto - User registration data
     * @returns New user object and JWT token
     * @throws ConflictException if username or email already exists
     */
    async register(registerDto: RegisterDto): Promise<{ user: User; token: string }> {
        const { username, email, password } = registerDto;

        // Check if username already exists
        const existingUser = await this.userRepository.findOne({
            where: [{ username }, { email }],
        });

        if (existingUser) {
            throw new ConflictException('Username or email already exists');
        }

        // Hash password using bcrypt
        const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);

        // Create new user
        const user = this.userRepository.create({
            username,
            email,
            password: hashedPassword,
        });

        await this.userRepository.save(user);

        // Generate JWT token
        const token = this.generateToken(user);

        return { user, token };
    }

    /**
     * Authenticate user and generate token
     * Accepts username or email for login
     * 
     * @param loginDto - Login credentials
     * @returns User object and JWT token
     * @throws UnauthorizedException if credentials are invalid
     */
    async login(loginDto: LoginDto): Promise<{ user: User; token: string }> {
        const { usernameOrEmail, password } = loginDto;
        // Find user by username or email
        const user = await this.userRepository.findOne({
            where: [
                { username: usernameOrEmail },
                { email: usernameOrEmail },
            ],
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate JWT token
        const token = this.generateToken(user);

        return { user, token };
    }

    /**
     * Generate JWT token for authenticated user
     * Token contains user ID, username, and email
     * 
     * @param user - Authenticated user
     * @returns JWT token string
     */
    private generateToken(user: User): string {
        const payload: JwtPayload = {
            sub: user.id,
            username: user.username,
            email: user.email,
        };

        return this.jwtService.sign(payload);
    }

    /**
     * Validate user credentials (used by local strategy if needed)
     * 
     * @param username - Username or email
     * @param password - Plain text password
     * @returns User object if valid, null otherwise
     */
    async validateUser(username: string, password: string): Promise<User | null> {
        const user = await this.userRepository.findOne({
            where: [{ username }, { email: username }],
        });

        if (user && (await bcrypt.compare(password, user.password))) {
            return user;
        }

        return null;
    }
}
