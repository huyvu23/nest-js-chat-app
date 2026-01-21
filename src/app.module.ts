import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_PIPE } from '@nestjs/core';

// Configuration
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ConversationsModule } from './modules/conversations/conversations.module';
import { MessagesModule } from './modules/messages/messages.module';
import { ChatModule } from './modules/chat/chat.module';

/**
 * Root Application Module
 * Orchestrates all feature modules and global configuration
 * 
 * Architecture:
 * - ConfigModule: Environment-based configuration
 * - TypeOrmModule: PostgreSQL database with auto-loaded entities
 * - Feature Modules: Auth, Users, Conversations, Messages, Chat
 * - Global Validation: Automatic DTO validation using class-validator
 */
@Module({
  imports: [
    // Load environment variables and configuration
    ConfigModule.forRoot({
      isGlobal: true, // Make config available everywhere
      load: [databaseConfig, jwtConfig],
      envFilePath: '.env',
    }),

    // Configure TypeORM with PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database')!,
      }),
      inject: [ConfigService],
    }),

    // Feature modules
    AuthModule,
    UsersModule,
    ConversationsModule,
    MessagesModule,
    ChatModule,
  ],
  providers: [
    // Global validation pipe for automatic DTO validation
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true, // Strip properties not in DTO
        forbidNonWhitelisted: true, // Throw error on extra properties
        transform: true, // Auto-transform payloads to DTO instances
        transformOptions: {
          enableImplicitConversion: true, // Convert types automatically
        },
      }),
    },
  ],
})
export class AppModule { }
