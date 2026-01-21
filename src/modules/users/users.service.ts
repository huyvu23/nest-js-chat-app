import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * Users Service
 * Handles user management operations
 * Provides methods for retrieving and updating user information
 */
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    /**
     * Find user by ID
     * 
     * @param id - User ID
     * @returns User object
     * @throws NotFoundException if user not found
     */
    async findById(id: string): Promise<User> {
        const user = await this.userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    /**
     * Find user by email
     * 
     * @param email - User email
     * @returns User object or null
     */
    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { email } });
    }

    /**
     * Find user by username
     * 
     * @param username - Username
     * @returns User object or null
     */
    async findByUsername(username: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { username } });
    }

    /**
     * Search users by username (for adding to conversations)
     * Case-insensitive partial match
     * 
     * @param query - Search query
     * @param limit - Maximum results to return
     * @returns Array of matching users
     */
    async searchUsers(query: string, limit: number = 10): Promise<User[]> {
        return this.userRepository
            .createQueryBuilder('user')
            .where('LOWER(user.username) LIKE LOWER(:query)', { query: `%${query}%` })
            .take(limit)
            .getMany();
    }

    /**
     * Update user profile
     * 
     * @param userId - User ID
     * @param updateUserDto - Fields to update
     * @returns Updated user
     * @throws NotFoundException if user not found
     */
    async updateProfile(userId: string, updateUserDto: UpdateUserDto): Promise<User> {
        const user = await this.findById(userId);

        // Update fields
        Object.assign(user, updateUserDto);

        return this.userRepository.save(user);
    }

    /**
     * Update user's last seen timestamp
     * Called when user connects/disconnects from WebSocket
     * 
     * @param userId - User ID
     */
    async updateLastSeen(userId: string): Promise<void> {
        await this.userRepository.update(userId, { lastSeen: new Date() });
    }

    /**
     * Get multiple users by IDs
     * Useful for fetching conversation participants
     * 
     * @param userIds - Array of user IDs
     * @returns Array of users
     */
    async findByIds(userIds: string[]): Promise<User[]> {
        return this.userRepository.findByIds(userIds);
    }
}
