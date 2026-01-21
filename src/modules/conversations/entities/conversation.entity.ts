import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Message } from 'src/modules/messages/entities/message.entity';
import { ConversationParticipant } from './conversation-participant.entity';

/**
 * Conversation Type Enum
 * DIRECT: One-to-one conversation between two users
 * GROUP: Group conversation with multiple participants
 */
export enum ConversationType {
    DIRECT = 'DIRECT',
    GROUP = 'GROUP',
}

/**
 * Conversation Entity
 * Represents a chat conversation (either direct or group)
 * Acts as a container for messages and participants
 */
@Entity('conversations')
export class Conversation {
    /**
     * Primary key - UUID
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Conversation name (optional)
     * Required for group chats, null for direct messages
     */
    @Column({ nullable: true })
    name?: string;

    /**
     * Type of conversation: DIRECT or GROUP
     * Indexed for filtering queries
     */
    @Column({
        type: 'enum',
        enum: ConversationType,
        default: ConversationType.DIRECT,
    })
    @Index()
    type: ConversationType;

    /**
     * User who created this conversation
     * Indexed for quick lookup of created conversations
     */
    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'createdBy' })
    @Index()
    creator: User;

    @Column()
    createdBy: string;

    /**
     * Creation timestamp
     */
    @CreateDateColumn()
    createdAt: Date;

    /**
     * Last update timestamp
     * Updated when conversation settings change
     */
    @UpdateDateColumn()
    updatedAt: Date;

    /**
     * Relationship: Messages in this conversation
     * One conversation has many messages
     */
    @OneToMany(() => Message, (message) => message.conversation)
    messages: Message[];

    /**
     * Relationship: Participants in this conversation
     * Many-to-many through ConversationParticipant
     */
    @OneToMany(() => ConversationParticipant, (participant) => participant.conversation)
    participants: ConversationParticipant[];
}
