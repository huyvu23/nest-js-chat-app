import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from '../users/entities/user.entity';

/**
 * Authentication Module
 * Provides authentication services, JWT token management, and strategies
 * Exports JwtStrategy for use in other modules' guards
 */
@Module({
    imports: [
        // Import User entity for repository injection
        TypeOrmModule.forFeature([User]),

        // Configure Passport for authentication
        PassportModule.register({ defaultStrategy: 'jwt' }),

        // Configure JWT module with async configuration
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('jwt.secret') || 'default-secret',
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [JwtStrategy, PassportModule], // Export for use in guards
})
export class AuthModule { }
