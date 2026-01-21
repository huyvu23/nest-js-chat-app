import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Conversation } from './conversation.entity';

/**
 * ConversationParticipant Entity
 * Junction table with additional metadata for the many-to-many relationship
 * between Users and Conversations
 * Stores participation-specific data like join time and read receipts
 */
@Entity('conversation_participants')
@Index(['conversationId', 'userId'], { unique: true }) // Prevent duplicate participants
export class ConversationParticipant {
    /**
     * Primary key - UUID
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Reference to the conversation
     * Indexed for fast lookup of all participants in a conversation
     */
    @ManyToOne(() => Conversation, (conversation) => conversation.participants, {
        onDelete: 'CASCADE', // Delete participant when conversation is deleted
    })
    @JoinColumn({ name: 'conversationId' })
    @Index()
    conversation: Conversation;

    @Column()
    conversationId: string;

    /**
     * Reference to the user
     * Indexed for fast lookup of all conversations a user participates in
     */
    @ManyToOne(() => User, (user) => user.participations, {
        onDelete: 'CASCADE', // Delete participant when user is deleted
    })
    @JoinColumn({ name: 'userId' })
    @Index()
    user: User;

    @Column()
    userId: string;

    /**
     * Timestamp when the user joined this conversation
     */
    @CreateDateColumn()
    joinedAt: Date;

    /**
     * Timestamp of the last message the user has read
     * Used for unread message count and read receipts
     * Null means user hasn't read any messages yet
     */
    @Column({ type: 'timestamp', nullable: true })
    lastReadAt?: Date;
}
