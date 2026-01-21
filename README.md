# Chat Application Backend - NestJS + PostgreSQL

A scalable, production-ready real-time chat application built with NestJS, PostgreSQL, and WebSocket (Socket.IO).

## Features

- ✅ **User Authentication**: JWT-based authentication with secure password hashing
- ✅ **Real-time Messaging**: WebSocket support for instant message delivery
- ✅ **Direct & Group Conversations**: Support for one-to-one and group chats
- ✅ **Typing Indicators**: Real-time typing status updates
- ✅ **Online/Offline Status**: User presence tracking
- ✅ **Message History**: Paginated message retrieval
- ✅ **Read Receipts**: Track when users last read messages
- ✅ **User Search**: Find users to start conversations with

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Real-time**: Socket.IO
- **Authentication**: JWT with Passport
- **Validation**: class-validator & class-transformer
- **Password Hashing**: bcrypt

## Project Structure

```
src/
├── config/              # Configuration files (database, JWT)
├── common/              # Shared utilities (guards, decorators, filters)
├── modules/
│   ├── auth/           # Authentication (register, login, JWT strategy)
│   ├── users/          # User management (profile, search)
│   ├── conversations/  # Conversation management (create, participants)
│   ├── messages/       # Message management (send, history, pagination)
│   └── chat/           # WebSocket gateway (real-time features)
├── app.module.ts       # Root module
└── main.ts             # Application entry point
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or you're already in it)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   
   Update `.env` file with your PostgreSQL credentials:
   ```env
   PORT=3000
   NODE_ENV=development

   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   DB_DATABASE=chat_app

   # JWT
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRATION=7d
   ```

4. **Create PostgreSQL database**:
   ```bash
   createdb chat_app
   ```
   Or using PostgreSQL:
   ```sql
   CREATE DATABASE chat_app;
   ```

5. **Run the application**:
   ```bash
   # Development mode
   npm run start:dev

   # Production mode
   npm run build
   npm run start:prod
   ```

The server will start on `http://localhost:3000` (or your configured PORT).

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
  ```json
  {
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - Login user
  ```json
  {
    "usernameOrEmail": "john_doe",
    "password": "password123"
  }
  ```

### Users (Requires Authentication)

- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update current user profile
- `GET /api/users/search?q=john` - Search users by username
- `GET /api/users/:id` - Get user by ID

### Conversations (Requires Authentication)

- `POST /api/conversations` - Create new conversation
  ```json
  {
    "type": "DIRECT",
    "participantIds": ["user-id"]
  }
  ```

- `GET /api/conversations` - Get all user's conversations
- `GET /api/conversations/:id` - Get conversation by ID
- `POST /api/conversations/:id/participants` - Add participants (GROUP only)
- `PUT /api/conversations/:id/read` - Mark conversation as read

### Messages (Requires Authentication)

- `POST /api/messages` - Send a message
  ```json
  {
    "conversationId": "conversation-id",
    "content": "Hello, world!"
  }
  ```

- `GET /api/messages/conversation/:conversationId?page=1&limit=50` - Get messages (paginated)
- `GET /api/messages/:id` - Get message by ID
- `DELETE /api/messages/:id` - Delete message

## WebSocket Events

Connect to WebSocket: `ws://localhost:3000`

### Client → Server Events

- `user:join` - Join the chat (authenticate)
- `message:send` - Send a message
  ```json
  {
    "conversationId": "conversation-id",
    "content": "Hello!"
  }
  ```
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `conversation:join` - Join a conversation room
- `conversation:leave` - Leave a conversation room

### Server → Client Events

- `user:online` - User came online
- `user:offline` - User went offline
- `message:new` - New message received
- `typing:user` - User typing status changed

### Authentication

Include JWT token in WebSocket connection:

```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

## Database Schema

### Entities

- **User**: User accounts with authentication
- **Conversation**: Chat conversations (DIRECT or GROUP)
- **ConversationParticipant**: Many-to-many relationship with read receipts
- **Message**: Chat messages with type support (TEXT, IMAGE, FILE)

### Key Relationships

- User → Messages (one-to-many)
- User → ConversationParticipant (one-to-many)
- Conversation → Messages (one-to-many)
- Conversation → ConversationParticipant (one-to-many)

## Architecture Highlights

### Scalability Features

- **Connection Pooling**: Configured for efficient database connections
- **Pagination**: All list endpoints support pagination
- **Indexed Queries**: Database indexes on frequently queried fields
- **Modular Design**: Easy to split into microservices
- **Stateless WebSockets**: Can be scaled horizontally with Redis adapter

### Code Quality

- **Comprehensive Comments**: Every class, method, and complex logic is documented
- **SOLID Principles**: Loose coupling, dependency injection, single responsibility
- **DTOs & Validation**: Strong typing and automatic request validation
- **Error Handling**: Consistent error responses across the application
- **Security**: Password hashing, JWT authentication, input validation

## Security & Data Protection

### Overview

The application implements a **multi-layer security architecture** to ensure that users can only access their own data. This section explains how conversation and message access control works.

### Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      AUTHENTICATION FLOW                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   1. Client sends request with JWT token                                     │
│      Authorization: Bearer <token>                                           │
│                        │                                                     │
│                        ▼                                                     │
│   2. JwtAuthGuard intercepts request                                         │
│      ├── Extracts token from Authorization header                            │
│      └── Validates token signature and expiration                            │
│                        │                                                     │
│                        ▼                                                     │
│   3. JwtStrategy decodes payload                                             │
│      Token payload: { sub: "user-id", username: "john", email: "..." }       │
│                        │                                                     │
│                        ▼                                                     │
│   4. @CurrentUser() decorator injects user into controller                   │
│      Controller receives: { id: "user-id", username: "john", ... }           │
│                        │                                                     │
│                        ▼                                                     │
│   5. Service uses userId to filter data                                      │
│      Only returns data that belongs to this user                             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Conversation Access Control

#### How It Works

The system uses **two mechanisms** to ensure users can only access their conversations:

##### 1. List Conversations - INNER JOIN Filtering

When a user requests their conversation list, the system uses `INNER JOIN` to filter:

```typescript
// File: src/modules/conversations/conversations.service.ts

async getUserConversations(userId: string): Promise<Conversation[]> {
    const conversations = await this.conversationRepository
        .createQueryBuilder('conversation')
        // ⬇️ KEY: INNER JOIN only returns conversations where user is a participant
        .innerJoin(
            'conversation.participants', 
            'participant', 
            'participant.userId = :userId', 
            { userId }
        )
        .leftJoinAndSelect('conversation.participants', 'allParticipants')
        .leftJoinAndSelect('allParticipants.user', 'user')
        .leftJoinAndSelect('conversation.creator', 'creator')
        .orderBy('conversation.updatedAt', 'DESC')
        .getMany();

    return conversations;
}
```

**How INNER JOIN protects data:**

```
Database Tables:
┌─────────────────────┐     ┌──────────────────────────────┐
│   conversations     │     │   conversation_participants   │
├─────────────────────┤     ├──────────────────────────────┤
│ id: conv-1          │◄────│ conversationId: conv-1        │
│ type: DIRECT        │     │ userId: user-1               │
│                     │     ├──────────────────────────────┤
│                     │◄────│ conversationId: conv-1        │
│                     │     │ userId: user-2               │
├─────────────────────┤     ├──────────────────────────────┤
│ id: conv-2          │◄────│ conversationId: conv-2        │
│ type: DIRECT        │     │ userId: user-2               │
│                     │     ├──────────────────────────────┤
│                     │◄────│ conversationId: conv-2        │
│                     │     │ userId: user-3               │
└─────────────────────┘     └──────────────────────────────┘

Query for user-1:
SELECT * FROM conversations c
INNER JOIN conversation_participants p ON c.id = p.conversationId
WHERE p.userId = 'user-1'

Result: Only conv-1 (user-1 is participant)
        conv-2 is NOT returned (user-1 is NOT a participant)
```

##### 2. Get Single Conversation - Participant Validation

When accessing a specific conversation, the system validates participation:

```typescript
// File: src/modules/conversations/conversations.service.ts

async findById(conversationId: string, userId: string): Promise<Conversation> {
    // Step 1: Fetch conversation with all participants
    const conversation = await this.conversationRepository.findOne({
        where: { id: conversationId },
        relations: ['participants', 'participants.user', 'creator'],
    });

    // Step 2: Check if conversation exists
    if (!conversation) {
        throw new NotFoundException('Conversation not found');
    }

    // Step 3: ⬇️ KEY SECURITY CHECK - Verify user is a participant
    const isParticipant = conversation.participants.some(
        (p) => p.userId === userId,
    );

    // Step 4: If not participant, deny access with 403 Forbidden
    if (!isParticipant) {
        throw new ForbiddenException('You are not a participant in this conversation');
    }

    return conversation;
}
```

**Visual flow:**

```
User Request: GET /api/conversations/conv-2
User Token: Contains userId = "user-1"

┌─────────────────────────────────────────────────────────────────────────────┐
│  Step 1: Fetch conversation conv-2                                           │
│                                                                              │
│  Conversation: {                                                             │
│    id: "conv-2",                                                             │
│    participants: [                                                           │
│      { userId: "user-2", ... },                                              │
│      { userId: "user-3", ... }                                               │
│    ]                                                                         │
│  }                                                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│  Step 2: Check if user-1 is in participants                                  │
│                                                                              │
│  participants.some(p => p.userId === "user-1")                               │
│                                                                              │
│  user-2 === user-1 ? ❌ NO                                                   │
│  user-3 === user-1 ? ❌ NO                                                   │
│                                                                              │
│  Result: isParticipant = false                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  Step 3: Access Denied                                                       │
│                                                                              │
│  Response: {                                                                 │
│    "message": "You are not a participant in this conversation",              │
│    "error": "Forbidden",                                                     │
│    "statusCode": 403                                                         │
│  }                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Message Access Control

Messages are protected through conversation validation:

```typescript
// File: src/modules/messages/messages.service.ts

async getConversationMessages(
    conversationId: string,
    userId: string,
    page: number = 1,
    limit: number = 50,
): Promise<{ messages: Message[]; total: number; page: number; totalPages: number }> {
    
    // ⬇️ KEY: First verify user is a participant in the conversation
    await this.conversationsService.findById(conversationId, userId);
    // If user is NOT a participant, findById throws ForbiddenException
    // and the code below never executes

    // Only if user IS a participant, fetch messages
    const [messages, total] = await this.messageRepository.findAndCount({
        where: { conversationId },
        relations: ['sender', 'conversation'],
        order: { createdAt: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
    });

    return { messages, total, page, totalPages: Math.ceil(total / limit) };
}
```

### Security Test Results

| Test Case | Expected | Actual | Status |
|-----------|----------|--------|--------|
| User1 gets their conversations | 1 conversation (with user2) | 1 conversation | ✅ PASS |
| User2 gets their conversations | 2 conversations (with user1 & user3) | 2 conversations | ✅ PASS |
| User3 gets their conversations | 1 conversation (with user2) | 1 conversation | ✅ PASS |
| User1 accesses user2-user3 conversation | 403 Forbidden | 403 Forbidden | ✅ PASS |
| User1 reads messages from user2-user3 conv | 403 Forbidden | 403 Forbidden | ✅ PASS |
| User1 sends message to user2-user3 conv | 403 Forbidden | 403 Forbidden | ✅ PASS |

### Database Schema for Access Control

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ENTITY RELATIONSHIP DIAGRAM                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐         ┌───────────────────────┐        ┌──────────────┐  │
│  │    users    │         │ conversation_         │        │conversations │  │
│  ├─────────────┤         │   participants        │        ├──────────────┤  │
│  │ id (PK)     │◄───────┐├───────────────────────┤┌──────►│ id (PK)      │  │
│  │ username    │        ││ id (PK)               ││       │ name         │  │
│  │ email       │        ││ userId (FK) ──────────┘│       │ type         │  │
│  │ password    │        ││ conversationId (FK) ───┘       │ createdBy    │  │
│  │ avatar      │        ││ joinedAt              │        │ createdAt    │  │
│  │ lastSeen    │        ││ lastReadAt            │        │ updatedAt    │  │
│  └─────────────┘        │└───────────────────────┘        └──────────────┘  │
│         │               │                                         │         │
│         │               │    This table is the KEY to             │         │
│         │               │    access control! It links             │         │
│         │               │    users to their conversations.        │         │
│         │               │                                         │         │
│         │               └─────────────────────────────────────────┘         │
│         │                                                                    │
│         ▼                                                                    │
│  ┌─────────────┐                                                             │
│  │  messages   │                                                             │
│  ├─────────────┤                                                             │
│  │ id (PK)     │                                                             │
│  │ content     │     Access to messages is controlled through                │
│  │ senderId    │     conversation membership validation                      │
│  │ conversationId                                                            │
│  │ type        │                                                             │
│  │ createdAt   │                                                             │
│  └─────────────┘                                                             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Security Principles Applied

1. **Defense in Depth**: Multiple layers of validation (Guards → Service → Database)
2. **Principle of Least Privilege**: Users only see/access their own data
3. **Fail-Safe Defaults**: Default is to deny access; access must be explicitly granted
4. **Complete Mediation**: Every request is validated, no bypasses possible

### Code Files Responsible for Security

| File | Responsibility |
|------|----------------|
| `src/common/guards/jwt-auth.guard.ts` | Validates JWT tokens for HTTP requests |
| `src/common/guards/ws-jwt.guard.ts` | Validates JWT tokens for WebSocket connections |
| `src/common/decorators/current-user.decorator.ts` | Extracts authenticated user from request |
| `src/modules/conversations/conversations.service.ts` | Validates conversation membership |
| `src/modules/messages/messages.service.ts` | Uses conversation validation for message access |

---

## System Flow & Workflow

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│   Web/Mobile App                                                            │
│   ├── REST API Calls (HTTP) ──────────────────────────────────────────┐    │
│   └── WebSocket Connection (Socket.IO) ───────────────────────────────┼──┐ │
└───────────────────────────────────────────────────────────────────────┼──┼─┘
                                                                        │  │
┌───────────────────────────────────────────────────────────────────────┼──┼─┐
│                              SERVER LAYER                             │  │ │
├───────────────────────────────────────────────────────────────────────┼──┼─┤
│                                                                       ▼  ▼ │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐       │
│   │   Auth Module   │    │  Users Module   │    │  Chat Gateway   │       │
│   │  ┌───────────┐  │    │  ┌───────────┐  │    │  (WebSocket)    │       │
│   │  │ Register  │  │    │  │  Profile  │  │    │  ┌───────────┐  │       │
│   │  │  Login    │  │    │  │  Search   │  │    │  │ Real-time │  │       │
│   │  │   JWT     │  │    │  │  Update   │  │    │  │ Messages  │  │       │
│   │  └───────────┘  │    │  └───────────┘  │    │  │  Typing   │  │       │
│   └─────────────────┘    └─────────────────┘    │  │ Presence  │  │       │
│                                                  │  └───────────┘  │       │
│   ┌─────────────────┐    ┌─────────────────┐    └─────────────────┘       │
│   │Conversations    │    │ Messages Module │                              │
│   │    Module       │    │  ┌───────────┐  │                              │
│   │  ┌───────────┐  │    │  │   Send    │  │                              │
│   │  │  Create   │  │    │  │  History  │  │                              │
│   │  │   List    │  │    │  │  Delete   │  │                              │
│   │  │   Join    │  │    │  └───────────┘  │                              │
│   │  └───────────┘  │    └─────────────────┘                              │
│   └─────────────────┘                                                      │
└────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                     │
├────────────────────────────────────────────────────────────────────────────┤
│   PostgreSQL Database (TypeORM)                                            │
│   ┌────────────┐  ┌────────────────────────┐  ┌────────────────────────┐  │
│   │   users    │  │    conversations       │  │       messages         │  │
│   ├────────────┤  ├────────────────────────┤  ├────────────────────────┤  │
│   │ id (UUID)  │  │ id (UUID)              │  │ id (UUID)              │  │
│   │ username   │  │ name                   │  │ conversationId (FK)    │  │
│   │ email      │  │ type (DIRECT/GROUP)    │  │ senderId (FK)          │  │
│   │ password   │  │ createdBy (FK)         │  │ content                │  │
│   │ avatar     │  │ createdAt              │  │ type (TEXT/IMAGE/FILE) │  │
│   │ lastSeen   │  └────────────────────────┘  │ metadata (JSON)        │  │
│   │ createdAt  │                              │ createdAt              │  │
│   └────────────┘  ┌────────────────────────┐  └────────────────────────┘  │
│                   │ conversation_participants│                             │
│                   ├────────────────────────┤                               │
│                   │ id (UUID)              │                               │
│                   │ conversationId (FK)    │                               │
│                   │ userId (FK)            │                               │
│                   │ lastReadAt             │                               │
│                   │ joinedAt               │                               │
│                   └────────────────────────┘                               │
└────────────────────────────────────────────────────────────────────────────┘
```

### Workflow Diagrams

#### 1. User Registration Flow

```
┌──────────┐          ┌──────────────┐          ┌──────────────┐          ┌────────────┐
│  Client  │          │ AuthController│          │  AuthService │          │  Database  │
└────┬─────┘          └──────┬───────┘          └──────┬───────┘          └─────┬──────┘
     │                       │                         │                        │
     │ POST /api/auth/register                         │                        │
     │ { username, email, password }                   │                        │
     │──────────────────────>│                         │                        │
     │                       │                         │                        │
     │                       │ register(dto)           │                        │
     │                       │────────────────────────>│                        │
     │                       │                         │                        │
     │                       │                         │ Check existing user    │
     │                       │                         │───────────────────────>│
     │                       │                         │                        │
     │                       │                         │<───────────────────────│
     │                       │                         │                        │
     │                       │                         │ Hash password (bcrypt) │
     │                       │                         │────────┐               │
     │                       │                         │<───────┘               │
     │                       │                         │                        │
     │                       │                         │ Save user              │
     │                       │                         │───────────────────────>│
     │                       │                         │                        │
     │                       │                         │<───────────────────────│
     │                       │                         │                        │
     │                       │                         │ Generate JWT token     │
     │                       │                         │────────┐               │
     │                       │                         │<───────┘               │
     │                       │                         │                        │
     │                       │<────────────────────────│                        │
     │                       │ { user, token }         │                        │
     │<──────────────────────│                         │                        │
     │ 201 Created           │                         │                        │
```

#### 2. Authentication (Login) Flow

```
┌──────────┐          ┌──────────────┐          ┌──────────────┐          ┌────────────┐
│  Client  │          │ AuthController│          │  AuthService │          │  Database  │
└────┬─────┘          └──────┬───────┘          └──────┬───────┘          └─────┬──────┘
     │                       │                         │                        │
     │ POST /api/auth/login  │                         │                        │
     │ { usernameOrEmail, password }                   │                        │
     │──────────────────────>│                         │                        │
     │                       │                         │                        │
     │                       │ login(dto)              │                        │
     │                       │────────────────────────>│                        │
     │                       │                         │                        │
     │                       │                         │ Find user by           │
     │                       │                         │ username OR email      │
     │                       │                         │───────────────────────>│
     │                       │                         │                        │
     │                       │                         │<───────────────────────│
     │                       │                         │                        │
     │                       │                         │ Verify password        │
     │                       │                         │ (bcrypt.compare)       │
     │                       │                         │────────┐               │
     │                       │                         │<───────┘               │
     │                       │                         │                        │
     │                       │                         │ Generate JWT           │
     │                       │                         │ { sub, username, email}│
     │                       │                         │────────┐               │
     │                       │                         │<───────┘               │
     │                       │                         │                        │
     │                       │<────────────────────────│                        │
     │ 200 OK               │                         │                        │
     │ { user, token }       │                         │                        │
     │<──────────────────────│                         │                        │
```

#### 3. Protected API Request Flow

```
┌──────────┐      ┌────────────┐      ┌────────────┐      ┌────────────┐      ┌──────────┐
│  Client  │      │ JwtAuthGuard│      │ JwtStrategy│      │ Controller │      │ Service  │
└────┬─────┘      └─────┬──────┘      └─────┬──────┘      └─────┬──────┘      └────┬─────┘
     │                  │                   │                   │                  │
     │ GET /api/users/me│                   │                   │                  │
     │ Authorization: Bearer <token>        │                   │                  │
     │─────────────────>│                   │                   │                  │
     │                  │                   │                   │                  │
     │                  │ Validate Token    │                   │                  │
     │                  │──────────────────>│                   │                  │
     │                  │                   │                   │                  │
     │                  │                   │ Decode JWT        │                  │
     │                  │                   │ Verify signature  │                  │
     │                  │                   │────────┐          │                  │
     │                  │                   │<───────┘          │                  │
     │                  │                   │                   │                  │
     │                  │<──────────────────│                   │                  │
     │                  │ User payload      │                   │                  │
     │                  │                   │                   │                  │
     │                  │ Attach user to request                │                  │
     │                  │──────────────────────────────────────>│                  │
     │                  │                   │                   │                  │
     │                  │                   │                   │ Get user profile │
     │                  │                   │                   │─────────────────>│
     │                  │                   │                   │                  │
     │                  │                   │                   │<─────────────────│
     │                  │                   │                   │                  │
     │<────────────────────────────────────────────────────────│                  │
     │ 200 OK { user }  │                   │                   │                  │
```

#### 4. Real-time Messaging Flow (WebSocket)

```
┌──────────┐         ┌─────────────┐         ┌───────────────┐         ┌──────────┐
│ Client A │         │ ChatGateway │         │MessagesService│         │ Client B │
└────┬─────┘         └──────┬──────┘         └───────┬───────┘         └────┬─────┘
     │                      │                        │                      │
     │ Connect with JWT     │                        │                      │
     │─────────────────────>│                        │                      │
     │                      │                        │                      │
     │ 'user:join'          │                        │                      │
     │─────────────────────>│                        │                      │
     │                      │                        │                      │
     │                      │ Store socket mapping   │                      │
     │                      │───────┐                │                      │
     │                      │<──────┘                │                      │
     │                      │                        │                      │
     │                      │ Broadcast 'user:online'│                      │
     │                      │──────────────────────────────────────────────>│
     │                      │                        │                      │
     │ 'message:send'       │                        │                      │
     │ { conversationId,    │                        │                      │
     │   content }          │                        │                      │
     │─────────────────────>│                        │                      │
     │                      │                        │                      │
     │                      │ createMessage()        │                      │
     │                      │───────────────────────>│                      │
     │                      │                        │                      │
     │                      │                        │ Save to DB            │
     │                      │                        │────────┐              │
     │                      │                        │<───────┘              │
     │                      │                        │                      │
     │                      │<───────────────────────│                      │
     │                      │ { message }            │                      │
     │                      │                        │                      │
     │                      │ Broadcast 'message:new'│                      │
     │<─────────────────────│───────────────────────────────────────────────>│
     │                      │                        │                      │
```

#### 5. Typing Indicator Flow

```
┌──────────┐              ┌─────────────┐              ┌──────────┐
│ Client A │              │ ChatGateway │              │ Client B │
└────┬─────┘              └──────┬──────┘              └────┬─────┘
     │                           │                          │
     │ 'typing:start'            │                          │
     │ { conversationId }        │                          │
     │──────────────────────────>│                          │
     │                           │                          │
     │                           │ Broadcast 'typing:user'  │
     │                           │ { userId, isTyping: true }
     │                           │─────────────────────────>│
     │                           │                          │
     │                           │                      Show typing indicator
     │                           │                          │
     │ 'typing:stop'             │                          │
     │ { conversationId }        │                          │
     │──────────────────────────>│                          │
     │                           │                          │
     │                           │ Broadcast 'typing:user'  │
     │                           │ { userId, isTyping: false}
     │                           │─────────────────────────>│
     │                           │                          │
     │                           │                      Hide typing indicator
```

### Step-by-Step Workflow

#### Starting a New Chat Session

1. **User Registration/Login**
   - Client sends credentials to `/api/auth/register` or `/api/auth/login`
   - Server validates, hashes password (registration), generates JWT
   - Client stores JWT for subsequent requests

2. **Establish WebSocket Connection**
   - Client connects to WebSocket server with JWT in auth header
   - Server validates token and accepts connection
   - Client emits `user:join` to register presence
   - Server broadcasts `user:online` to all connected clients

3. **Create or Join Conversation**
   - **Direct Chat**: POST `/api/conversations` with `{ type: 'DIRECT', participantIds: [userId] }`
   - **Group Chat**: POST `/api/conversations` with `{ type: 'GROUP', participantIds: [...], name: 'Group Name' }`
   - Server creates conversation and adds participants

4. **Load Message History**
   - GET `/api/messages/conversation/:id?page=1&limit=50`
   - Server returns paginated messages (newest first)
   - Client renders message history

5. **Send Messages (Real-time)**
   - Client emits `message:send` with `{ conversationId, content }`
   - Server saves message to database
   - Server broadcasts `message:new` to all connected clients
   - Receiving clients update their UI

6. **Typing Indicators**
   - When user starts typing: emit `typing:start`
   - When user stops typing: emit `typing:stop`
   - Other users see typing indicator in real-time

7. **Disconnect**
   - Client disconnects from WebSocket
   - Server updates `lastSeen` timestamp
   - Server broadcasts `user:offline` to all clients

### Data Flow Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          REQUEST FLOW                                        │
│                                                                              │
│  HTTP Request ──> Guards (Auth) ──> Controller ──> Service ──> Repository   │
│       │              │                   │            │            │         │
│       │              │                   │            │            ▼         │
│       │              │                   │            │       PostgreSQL     │
│       │              │                   │            │            │         │
│       │              │                   │            │<───────────┘         │
│       │              │                   │<───────────┘                      │
│       │              │<──────────────────┘                                   │
│       │<─────────────┘                                                       │
│       │                                                                      │
│  HTTP Response                                                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                        WEBSOCKET FLOW                                        │
│                                                                              │
│  WebSocket Event ──> WsJwtGuard ──> Gateway ──> Service ──> Repository      │
│       │                 │             │            │            │            │
│       │                 │             │            │            ▼            │
│       │                 │             │            │       PostgreSQL        │
│       │                 │             │            │            │            │
│       │                 │             │            │<───────────┘            │
│       │                 │             │<───────────┘                         │
│       │                 │<────────────┘                                      │
│       │                 │                                                    │
│  Broadcast to connected clients                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Development

```bash
# Run in development mode with hot reload
npm run start:dev

# Build for production
npm run build

# Run tests
npm run test

# Run e2e tests
npm run test:e2e

# Lint code
npm run lint
```

## Production Considerations

1. **Environment Variables**: Update `.env` for production (especially JWT_SECRET)
2. **Database Migrations**: Set `synchronize: false` and use migrations
3. **CORS**: Configure allowed origins instead of wildcard
4. **Rate Limiting**: Add rate limiting middleware
5. **Logging**: Implement proper logging (Winston, Pino)
6. **Redis**: For WebSocket scaling across multiple instances
7. **File Upload**: Implement file storage for image/file messages
8. **Email**: Add email verification for registration

## Frontend Integration Guide

This section provides a complete guide for frontend developers to integrate with this backend API.

### Required Dependencies

```bash
# For React/Next.js
npm install axios socket.io-client

# For Vue.js
npm install axios socket.io-client

# For Angular
npm install axios socket.io-client
```

### API Configuration

```typescript
// src/api/axiosInstance.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to all requests
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (token expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
```

### Authentication Service

```typescript
// src/api/authApi.ts
import axiosInstance from './axiosInstance';

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
  };
  token: string;
}

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await axiosInstance.post('/auth/login', data);
    // Store token for future requests
    localStorage.setItem('accessToken', response.data.token);
    return response.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await axiosInstance.post('/auth/register', data);
    localStorage.setItem('accessToken', response.data.token);
    return response.data;
  },

  logout() {
    localStorage.removeItem('accessToken');
  },
};
```

### Conversations Service

```typescript
// src/api/conversationsApi.ts
import axiosInstance from './axiosInstance';

export interface Conversation {
  id: string;
  name: string | null;
  type: 'DIRECT' | 'GROUP';
  participants: Array<{
    id: string;
    user: {
      id: string;
      username: string;
      avatar: string | null;
    };
    lastReadAt: string | null;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConversationRequest {
  type: 'DIRECT' | 'GROUP';
  participantIds: string[];
  name?: string; // Required for GROUP
}

export const conversationsApi = {
  async getAll(): Promise<Conversation[]> {
    const response = await axiosInstance.get('/conversations');
    return response.data;
  },

  async getById(id: string): Promise<Conversation> {
    const response = await axiosInstance.get(`/conversations/${id}`);
    return response.data;
  },

  async create(data: CreateConversationRequest): Promise<Conversation> {
    const response = await axiosInstance.post('/conversations', data);
    return response.data;
  },

  async markAsRead(id: string): Promise<void> {
    await axiosInstance.put(`/conversations/${id}/read`);
  },

  async addParticipants(id: string, userIds: string[]): Promise<Conversation> {
    const response = await axiosInstance.post(`/conversations/${id}/participants`, { userIds });
    return response.data;
  },
};
```

### Messages Service

```typescript
// src/api/messagesApi.ts
import axiosInstance from './axiosInstance';

export interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  sender: {
    id: string;
    username: string;
    avatar: string | null;
  };
  conversationId: string;
  createdAt: string;
}

export interface MessagesResponse {
  messages: Message[];
  total: number;
  page: number;
  totalPages: number;
}

export const messagesApi = {
  async getByConversation(
    conversationId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<MessagesResponse> {
    const response = await axiosInstance.get(
      `/messages/conversation/${conversationId}?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  async send(conversationId: string, content: string): Promise<Message> {
    const response = await axiosInstance.post('/messages', {
      conversationId,
      content,
    });
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await axiosInstance.delete(`/messages/${id}`);
  },
};
```

### WebSocket Service (Real-time)

```typescript
// src/services/socketService.ts
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  /**
   * Connect to WebSocket server
   * Call this after user logs in
   */
  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to WebSocket');
      // Register user as online
      this.socket?.emit('user:join');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from WebSocket:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    // Forward all events to registered listeners
    this.socket.onAny((event, data) => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.forEach((callback) => callback(data));
      }
    });
  }

  /**
   * Disconnect from WebSocket
   * Call this when user logs out
   */
  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  /**
   * Join a conversation room
   * Call this when user opens a conversation
   */
  joinConversation(conversationId: string): void {
    this.socket?.emit('conversation:join', { conversationId });
  }

  /**
   * Leave a conversation room
   * Call this when user closes a conversation
   */
  leaveConversation(conversationId: string): void {
    this.socket?.emit('conversation:leave', { conversationId });
  }

  /**
   * Send a message in real-time
   * Use this for instant delivery instead of REST API
   */
  sendMessage(conversationId: string, content: string): void {
    this.socket?.emit('message:send', { conversationId, content });
  }

  /**
   * Notify others that user started typing
   */
  startTyping(conversationId: string): void {
    this.socket?.emit('typing:start', { conversationId });
  }

  /**
   * Notify others that user stopped typing
   */
  stopTyping(conversationId: string): void {
    this.socket?.emit('typing:stop', { conversationId });
  }

  /**
   * Listen for new messages
   */
  onNewMessage(callback: (message: any) => void): void {
    this.addListener('message:new', callback);
  }

  /**
   * Listen for typing indicators
   */
  onTyping(callback: (data: { conversationId: string; userId: string; username: string; isTyping: boolean }) => void): void {
    this.addListener('typing:user', callback);
  }

  /**
   * Listen for user online status
   */
  onUserOnline(callback: (data: { userId: string; username: string }) => void): void {
    this.addListener('user:online', callback);
  }

  /**
   * Listen for user offline status
   */
  onUserOffline(callback: (data: { userId: string }) => void): void {
    this.addListener('user:offline', callback);
  }

  private addListener(event: string, callback: Function): void {
    const existing = this.listeners.get(event) || [];
    existing.push(callback);
    this.listeners.set(event, existing);
  }

  /**
   * Remove all listeners for an event
   */
  removeListeners(event: string): void {
    this.listeners.delete(event);
  }
}

// Export singleton instance
export const socketService = new SocketService();
```

### React Hook Example

```typescript
// src/hooks/useChat.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { socketService } from '../services/socketService';
import { messagesApi, Message } from '../api/messagesApi';

export function useChat(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load message history
  useEffect(() => {
    async function loadMessages() {
      try {
        setLoading(true);
        const response = await messagesApi.getByConversation(conversationId);
        // Messages come in DESC order (newest first), reverse for display
        setMessages(response.messages.reverse());
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load messages');
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
    socketService.joinConversation(conversationId);

    return () => {
      socketService.leaveConversation(conversationId);
    };
  }, [conversationId]);

  // Listen for real-time events
  useEffect(() => {
    socketService.onNewMessage((message: Message) => {
      if (message.conversationId === conversationId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socketService.onTyping((data) => {
      if (data.conversationId === conversationId) {
        setTypingUsers((prev) => {
          if (data.isTyping) {
            return prev.includes(data.username) ? prev : [...prev, data.username];
          } else {
            return prev.filter((u) => u !== data.username);
          }
        });
      }
    });

    return () => {
      socketService.removeListeners('message:new');
      socketService.removeListeners('typing:user');
    };
  }, [conversationId]);

  // Send message function
  const sendMessage = useCallback((content: string) => {
    if (!content.trim()) return;
    socketService.sendMessage(conversationId, content);
  }, [conversationId]);

  // Typing indicator with debounce
  const handleTyping = useCallback(() => {
    socketService.startTyping(conversationId);

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(conversationId);
    }, 2000);
  }, [conversationId]);

  return {
    messages,
    loading,
    error,
    typingUsers,
    sendMessage,
    handleTyping,
  };
}
```

### Complete React Component Example

```tsx
// src/components/ChatWindow.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
}

export function ChatWindow({ conversationId, currentUserId }: ChatWindowProps) {
  const { messages, loading, error, typingUsers, sendMessage, handleTyping } = useChat(conversationId);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      sendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    handleTyping();
  };

  if (loading) {
    return <div className="loading">Loading messages...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="chat-window">
      {/* Messages List */}
      <div className="messages-container">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.sender.id === currentUserId ? 'sent' : 'received'}`}
          >
            <div className="message-sender">{message.sender.username}</div>
            <div className="message-content">{message.content}</div>
            <div className="message-time">
              {new Date(message.createdAt).toLocaleTimeString()}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="typing-indicator">
          {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="message-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="message-input"
        />
        <button type="submit" className="send-button">
          Send
        </button>
      </form>
    </div>
  );
}
```

### Quick Start Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FRONTEND INTEGRATION FLOW                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. User opens app                                                           │
│     └── Check localStorage for token                                         │
│           ├── No token → Show login page                                     │
│           └── Has token → Continue to step 2                                 │
│                                                                              │
│  2. After login/register                                                     │
│     ├── Store token: localStorage.setItem('accessToken', token)              │
│     └── Connect WebSocket: socketService.connect(token)                      │
│                                                                              │
│  3. Load conversations list                                                  │
│     └── GET /api/conversations → Display conversation list                   │
│                                                                              │
│  4. User clicks on a conversation                                            │
│     ├── socketService.joinConversation(conversationId)                       │
│     ├── GET /api/messages/conversation/:id → Load message history            │
│     └── Listen for 'message:new' events                                      │
│                                                                              │
│  5. User sends a message                                                     │
│     └── socketService.sendMessage(conversationId, content)                   │
│         ├── Message saved to database                                        │
│         └── 'message:new' event sent to all participants                     │
│                                                                              │
│  6. User logs out                                                            │
│     ├── localStorage.removeItem('accessToken')                               │
│     └── socketService.disconnect()                                           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Testing with cURL

```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "email": "john@test.com", "password": "123456"}'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail": "john", "password": "123456"}'

# 3. Get conversations (use token from login response)
curl http://localhost:3000/api/conversations \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. Create a conversation
curl -X POST http://localhost:3000/api/conversations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"type": "DIRECT", "participantIds": ["OTHER_USER_ID"]}'

# 5. Send a message
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"conversationId": "CONVERSATION_ID", "content": "Hello!"}'

# 6. Get messages
curl "http://localhost:3000/api/messages/conversation/CONVERSATION_ID?page=1&limit=50" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## License

MIT

## Author

Built with ❤️ using NestJS
