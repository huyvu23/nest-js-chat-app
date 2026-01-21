import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Database configuration factory
 * Provides TypeORM configuration for PostgreSQL connection
 * Environment variables are used for flexible deployment across different environments
 */
export default registerAs(
    'database',
    (): TypeOrmModuleOptions => ({
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_DATABASE || 'chat_app',

        // Auto-load all entities from the entities folders
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],

        // Synchronize schema in development only
        // WARNING: Set to false in production and use migrations instead
        synchronize: process.env.NODE_ENV !== 'production',

        // Enable logging in development for debugging
        logging: process.env.NODE_ENV === 'development',

        // Connection pool configuration for better performance
        extra: {
            max: 20, // Maximum number of connections in pool
            min: 5,  // Minimum number of connections in pool
        },
    }),
);
