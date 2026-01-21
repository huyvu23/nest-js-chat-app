import {
    Controller,
    Get,
    Put,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from './entities/user.entity';

/**
 * Users Controller
 * Handles user-related HTTP requests
 * All endpoints require authentication
 */
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    /**
     * Get current user's profile
     * GET /users/me
     * 
     * @param user - Current authenticated user
     * @returns User profile
     */
    @Get('me')
    getProfile(@CurrentUser() user: User) {
        return user;
    }

    /**
     * Update current user's profile
     * PUT /users/me
     * 
     * @param user - Current authenticated user
     * @param updateUserDto - Updated profile data
     * @returns Updated user profile
     */
    @Put('me')
    updateProfile(
        @CurrentUser() user: User,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        return this.usersService.updateProfile(user.id, updateUserDto);
    }

    /**
     * Search users by username
     * GET /users/search?q=john
     * Used for finding users to start conversations with
     * 
     * @param query - Search query
     * @returns Array of matching users
     */
    @Get('search')
    searchUsers(@Query('q') query: string) {
        return this.usersService.searchUsers(query);
    }

    /**
     * Get user by ID
     * GET /users/:id
     * 
     * @param id - User ID
     * @returns User profile
     */
    @Get(':id')
    getUserById(@Param('id') id: string) {
        return this.usersService.findById(id);
    }
}
