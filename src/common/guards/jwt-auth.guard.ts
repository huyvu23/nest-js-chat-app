import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT Authentication Guard
 * Protects routes by requiring valid JWT token
 * Uses the JwtStrategy for validation
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard)
 * async protectedRoute() { ... }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }
