import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

/**
 * WebSocket JWT Authentication Guard
 * Validates JWT tokens for WebSocket connections
 * Extracts token from handshake auth or query parameters
 * 
 * Usage in Gateway:
 * @UseGuards(WsJwtGuard)
 * handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket) { ... }
 */
@Injectable()
export class WsJwtGuard implements CanActivate {
    constructor(private jwtService: JwtService) { }

    /**
     * Validates WebSocket connection authentication
     * Extracts JWT from handshake and verifies it
     * Attaches decoded user data to client.data.user
     * 
     * @param context - Execution context containing WebSocket client
     * @returns true if authenticated, throws WsException otherwise
     */
    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const client: Socket = context.switchToWs().getClient();

            // Extract token from handshake auth or query
            const token =
                client.handshake?.auth?.token ||
                client.handshake?.query?.token;

            if (!token) {
                throw new WsException('No token provided');
            }

            // Verify and decode token
            const payload = this.jwtService.verify(token);

            // Attach user data to socket for later use
            client.data.user = payload;

            return true;
        } catch (error) {
            throw new WsException('Invalid token');
        }
    }
}
