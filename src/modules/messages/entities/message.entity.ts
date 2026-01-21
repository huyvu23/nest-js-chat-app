import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Conversation } from '../../conversations/entities/conversation.entity';

/**
 * Message Type Enum
 * Extensible for different message types (text, images, files, etc.)
 */
export enum MessageType {
    TEXT = 'TEXT',
    IMAGE = 'IMAGE',
    FILE = 'FILE',
}

/**
 * Message Entity
 * Represents a single message in a conversation
 * Supports different message types and metadata for attachments
 */
@Entity('messages')
export class Message {
    /**
     * Primary key - UUID
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Reference to the conversation this message belongs to
     * Indexed for fast retrieval of all messages in a conversation
     */
    @ManyToOne(() => Conversation, (conversation) => conversation.messages, {
        onDelete: 'CASCADE', // Delete message when conversation is deleted
    })
    @JoinColumn({ name: 'conversationId' })
    @Index()
    conversation: Conversation;

    @Column()
    conversationId: string;

    /**
     * Reference to the user who sent this message
     * Indexed for fast lookup of all messages from a specific user
     */
    @ManyToOne(() => User, (user) => user.messages, {
        onDelete: 'SET NULL', // Keep message but mark sender as null if user is deleted
    })
    @JoinColumn({ name: 'senderId' })
    @Index()
    sender: User;

    @Column({ nullable: true })
    senderId: string;

    /**
     * Message content
     * For TEXT: the actual message text
     * For IMAGE/FILE: could be a caption or description
     */
    @Column('text')
    content: string;

    /**
     * Type of message (TEXT, IMAGE, FILE)
     * Determines how the client should render the message
     */
    @Column({
        type: 'enum',
        enum: MessageType,
        default: MessageType.TEXT,
    })
    type: MessageType;

    /**
     * Additional metadata for the message (stored as JSON)
     * For IMAGE/FILE messages: { url: string, filename: string, size: number, mimeType: string }
     * For future features: { replyTo: messageId, mentions: [userId], ... }
     */
    @Column('jsonb', { nullable: true })
    metadata?: Record<string, any>;

    /**
     * Message creation timestamp
     * Indexed for chronological retrieval and pagination
     */
    @CreateDateColumn()
    @Index()
    createdAt: Date;

    /**
     * Message update timestamp
     * Used for edit history (if implemented)
     */
    @UpdateDateColumn()
    updatedAt: Date;
}
