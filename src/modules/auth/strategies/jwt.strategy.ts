import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';

/**
 * JWT Payload Interface
 * Defines the structure of data stored in JWT tokens
 */
export interface JwtPayload {
    sub: string; // User ID (subject)
    username: string;
    email: string;
}

/**
 * JWT Strategy for Passport
 * Validates JWT tokens and loads user data
 * Used by JwtAuthGuard to protect routes
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private configService: ConfigService,
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) {
        super({
            // Extract JWT from Authorization header as Bearer token
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

            // Reject expired tokens
            ignoreExpiration: false,

            // Secret key for verifying token signature
            secretOrKey: configService.get<string>('jwt.secret') || 'default-secret',
        });
    }

    /**
     * Validate method is called after token is verified
     * Payload is the decoded JWT content
     * Return value is attached to request.user
     * 
     * @param payload - Decoded JWT payload
     * @returns User object without password
     * @throws UnauthorizedException if user not found
     */
    async validate(payload: JwtPayload): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id: payload.sub },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        // Password is automatically excluded via @Exclude() decorator
        return user;
    }
}
