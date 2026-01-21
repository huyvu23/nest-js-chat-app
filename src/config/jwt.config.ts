import { registerAs } from '@nestjs/config';

/**
 * JWT configuration factory
 * Provides configuration for JWT token generation and validation
 * Used for both REST API and WebSocket authentication
 */
export default registerAs('jwt', () => ({
    // Secret key for signing JWT tokens
    // CRITICAL: Change this in production and keep it secure
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',

    // Token expiration time
    // Format: https://github.com/vercel/ms
    // Examples: '60s', '2h', '7d'
    expiresIn: process.env.JWT_EXPIRATION || '7d',
}));
