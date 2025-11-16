export interface User {
  id: string;
  username: string;
  avatar?: string;
  isReady?: boolean;
}

export interface Room {
  id: string;
  code: string;
  hostId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  maxPlayers: number;
  isPrivate: boolean;
  status: 'waiting' | 'active' | 'completed';
  players: User[];
  textContent?: string;
  textLength?: number;
  createdAt: Date;
}

export interface TypingProgress {
  userId: string;
  position: number;
  wpm: number;
  accuracy: number;
  errors: number;
  isCompleted: boolean;
  completionTime?: number;
}

export interface CompetitionResult {
  userId: string;
  username: string;
  wpm: number;
  accuracy: number;
  completionTime: number;
  finalPosition: number;
  errors: TypingError[];
}

export interface TypingError {
  position: number;
  expected: string;
  actual: string;
}

export interface TextContent {
  id: string;
  content: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  wordCount: number;
}

export interface RoomSettings {
  difficulty: 'easy' | 'medium' | 'hard';
  maxPlayers: number;
  isPrivate: boolean;
  textLength: number;
}

export interface WebSocketEvent {
  event: 'typing_update' | 'player_joined' | 'player_left' | 'room_update' | 'competition_start' | 'competition_end';
  roomId: string;
  userId: string;
  data: any;
  timestamp: number;
}