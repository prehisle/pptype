## 1. Architecture Design

```mermaid
graph TD
  A[User Browser] --> B[React Frontend Application]
  B --> C[WebSocket Connection]
  C --> D[Node.js Backend Server]
  D --> E[Redis Cache]
  D --> F[Supabase Database]
  D --> G[Room State Manager]

  subgraph "Frontend Layer"
      B
  end

  subgraph "Backend Layer"
      D
      G
  end

  subgraph "Data Layer"
      E
      F
  end

  subgraph "Real-time Layer"
      C
  end
```

## 2. Technology Description

- **Frontend**: React@18 + TypeScript + TailwindCSS@3 + Vite
- **Real-time Communication**: Socket.io@4 for WebSocket connections
- **Backend**: Node.js@18 + Express@4 + Socket.io server
- **Database**: Supabase (PostgreSQL) for user data and room history
- **Caching**: Redis for active room state and real-time data
- **State Management**: Zustand for frontend state management

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | Home page with room creation/joining interface |
| /room/:roomId | Room lobby for waiting and settings |
| /competition/:roomId | Active typing competition interface |
| /results/:roomId | Competition results and statistics |
| /profile/:userId | User profile with statistics and achievements |
| /practice | Solo practice mode |
| /leaderboard | Global and friends leaderboard |
| /auth/login | User authentication page |
| /auth/register | User registration page |

## 4. API Definitions

### 4.1 Room Management APIs

**Create Room**
```
POST /api/rooms/create
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| difficulty | string | true | Text difficulty level ('easy', 'medium', 'hard') |
| maxPlayers | number | true | Maximum players allowed (2-8) |
| isPrivate | boolean | true | Room visibility setting |
| textLength | number | false | Text passage length in words |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| roomId | string | Unique 6-digit room identifier |
| roomCode | string | Shareable room code |
| status | string | Room creation status |

### 4.2 User APIs

**Get User Statistics**
```
GET /api/users/:userId/statistics
```

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| averageWPM | number | Average words per minute |
| totalCompetitions | number | Total competitions participated |
| winRate | number | Win percentage |
| bestWPM | number | Personal best WPM |
| achievements | array | Unlocked achievement badges |

### 4.3 Competition APIs

**Submit Competition Results**
```
POST /api/competitions/:roomId/results
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| wpm | number | true | Words per minute achieved |
| accuracy | number | true | Typing accuracy percentage |
| completionTime | number | true | Time taken to complete |
| errors | array | true | Array of error details |

## 5. Server Architecture Diagram

```mermaid
graph TD
  A[Client / Frontend] --> B[Socket.io Connection Handler]
  B --> C[Room Manager Service]
  C --> D[Competition Service]
  D --> E[Redis Cache]
  C --> F[Supabase Database]
  D --> G[Text Generation Service]

  subgraph "WebSocket Layer"
      B
  end

  subgraph "Business Logic Layer"
      C
      D
      G
  end

  subgraph "Data Access Layer"
      E
      F
  end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
  USER ||--o{ ROOM : creates
  USER ||--o{ COMPETITION : participates
  ROOM ||--o{ COMPETITION : contains
  COMPETITION ||--o{ RESULT : produces

  USER {
    uuid id PK
    string email UK
    string username UK
    string password_hash
    string avatar_url
    timestamp created_at
    timestamp last_active
  }
  
  ROOM {
    uuid id PK
    string room_code UK
    uuid host_id FK
    string difficulty
    integer max_players
    boolean is_private
    string status
    timestamp created_at
  }
  
  COMPETITION {
    uuid id PK
    uuid room_id FK
    string text_content
    integer text_length
    timestamp started_at
    timestamp ended_at
  }
  
  RESULT {
    uuid id PK
    uuid competition_id FK
    uuid user_id FK
    integer wpm
    float accuracy
    integer completion_time_ms
    json error_details
    integer final_position
  }
```

### 6.2 Data Definition Language

**Users Table**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500),
  total_competitions INTEGER DEFAULT 0,
  average_wpm DECIMAL(5,2) DEFAULT 0,
  best_wpm INTEGER DEFAULT 0,
  win_rate DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_last_active ON users(last_active DESC);
```

**Rooms Table**
```sql
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(6) UNIQUE NOT NULL,
  host_id UUID REFERENCES users(id),
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  max_players INTEGER NOT NULL CHECK (max_players BETWEEN 2 AND 8),
  is_private BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'completed')),
  text_length INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_rooms_code ON rooms(room_code);
CREATE INDEX idx_rooms_host ON rooms(host_id);
CREATE INDEX idx_rooms_status ON rooms(status);
```

**Competitions Table**
```sql
CREATE TABLE competitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id),
  text_content TEXT NOT NULL,
  text_length INTEGER NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_competitions_room ON competitions(room_id);
CREATE INDEX idx_competitions_started ON competitions(started_at DESC);
```

**Results Table**
```sql
CREATE TABLE results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id UUID REFERENCES competitions(id),
  user_id UUID REFERENCES users(id),
  wpm INTEGER NOT NULL,
  accuracy DECIMAL(5,2) NOT NULL,
  completion_time_ms INTEGER NOT NULL,
  error_details JSONB,
  final_position INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(competition_id, user_id)
);

-- Indexes
CREATE INDEX idx_results_competition ON results(competition_id);
CREATE INDEX idx_results_user ON results(user_id);
CREATE INDEX idx_results_wpm ON results(wpm DESC);
```

**Achievements Table**
```sql
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  achievement_type VARCHAR(50) NOT NULL,
  achievement_level INTEGER DEFAULT 1,
  progress_current INTEGER DEFAULT 0,
  progress_target INTEGER NOT NULL,
  is_unlocked BOOLEAN DEFAULT false,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_type)
);

-- Indexes
CREATE INDEX idx_achievements_user ON achievements(user_id);
CREATE INDEX idx_achievements_unlocked ON achievements(is_unlocked);
```

**Supabase Row Level Security (RLS)**
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- Grant basic read access to anon users
GRANT SELECT ON rooms TO anon;
GRANT SELECT ON competitions TO anon;

-- Grant full access to authenticated users
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON rooms TO authenticated;
GRANT ALL PRIVILEGES ON competitions TO authenticated;
GRANT ALL PRIVILEGES ON results TO authenticated;
GRANT ALL PRIVILEGES ON achievements TO authenticated;
```

## 7. Real-time Implementation Details

### WebSocket Event Structure
```typescript
interface TypingEvent {
  event: 'typing_update' | 'player_joined' | 'player_left' | 'competition_start' | 'competition_end';
  roomId: string;
  userId: string;
  data: {
    position?: number;
    wpm?: number;
    accuracy?: number;
    errors?: number;
    isCompleted?: boolean;
  };
  timestamp: number;
}
```

### Redis Cache Structure
```
rooms:{roomId} -> Room state and settings
rooms:{roomId}:players -> Connected player list
rooms:{roomId}:progress -> Real-time progress data
users:{userId}:stats -> Cached user statistics
leaderboard:daily -> Daily leaderboard rankings
leaderboard:weekly -> Weekly leaderboard rankings
```

## 8. Security Considerations

- **Input Validation**: Sanitize all user inputs on both client and server
- **Rate Limiting**: Implement rate limiting for room creation and API endpoints
- **CORS Configuration**: Strict CORS policies for API access
- **WebSocket Authentication**: Token-based authentication for socket connections
- **Data Encryption**: Encrypt sensitive data in transit and at rest
- **SQL Injection Prevention**: Use parameterized queries and ORM protections