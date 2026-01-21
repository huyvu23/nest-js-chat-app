import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
    Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ConversationParticipant } from 'src/modules/conversations/entities/conversation-participant.entity';

/**
 * User Entity
 * Represents a user in the chat application
 * Contains authentication credentials and profile information
 */
@Entity('users')
export class User {
    /**
     * Primary key - UUID for better distribution and security
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Unique username for login and display
     * Indexed for fast lookup during authentication
     */
    @Column({ unique: true })
    @Index()
    username: string;

    /**
     * Unique email address
     * Indexed for fast lookup during authentication
     */
    @Column({ unique: true })
    @Index()
    email: string;

    /**
     * Hashed password using bcrypt
     * Excluded from JSON responses for security
     */
    @Column()
    @Exclude()
    password: string;

    /**
     * Optional profile avatar URL
     */
    @Column({ nullable: true })
    avatar?: string;

    /**
     * Last seen timestamp for online/offline status
     * Updated when user connects/disconnects from WebSocket
     */
    @Column({ type: 'timestamp', nullable: true })
    lastSeen?: Date;

    /**
     * Account creation timestamp
     */
    @CreateDateColumn()
    createdAt: Date;

    /**
     * Last update timestamp
     */
    @UpdateDateColumn()
    updatedAt: Date;

    /**
     * Relationship: Messages sent by this user
     * One user can send many messages
     */
    @OneToMany('Message', 'sender')
    messages: any[];

    /**
     * Relationship: Conversations this user participates in
     * Many-to-many through ConversationParticipant
     */
    @OneToMany(() => ConversationParticipant, (participant) => participant.user)
    participations: ConversationParticipant[];
}
