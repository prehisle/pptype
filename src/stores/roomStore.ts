import { create } from 'zustand';
import { Room, User, TypingProgress } from '../types';

interface RoomStore {
  currentRoom: Room | null;
  currentUser: User | null;
  playersProgress: Record<string, TypingProgress>;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCurrentRoom: (room: Room | null) => void;
  setCurrentUser: (user: User | null) => void;
  updatePlayerProgress: (userId: string, progress: TypingProgress) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addPlayer: (player: User) => void;
  removePlayer: (userId: string) => void;
  updatePlayerReadyStatus: (userId: string, isReady: boolean) => void;
  updateRoomStatus: (status: Room['status']) => void;
  resetRoom: () => void;
}

export const useRoomStore = create<RoomStore>((set, get) => ({
  currentRoom: null,
  currentUser: null,
  playersProgress: {},
  isLoading: false,
  error: null,

  setCurrentRoom: (room) => set({ currentRoom: room }),
  
  setCurrentUser: (user) => set({ currentUser: user }),
  
  updatePlayerProgress: (userId, progress) => set((state) => {
    const prev = state.playersProgress[userId];
    const same = prev && prev.position === progress.position && prev.wpm === progress.wpm && prev.accuracy === progress.accuracy && prev.errors === progress.errors && !!prev.isCompleted === !!progress.isCompleted;
    if (same) return state;
    return {
      playersProgress: {
        ...state.playersProgress,
        [userId]: progress
      }
    };
  }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  addPlayer: (player) => set((state) => {
    if (!state.currentRoom) return state;
    
    const updatedPlayers = [...state.currentRoom.players, player];
    return {
      currentRoom: {
        ...state.currentRoom,
        players: updatedPlayers
      }
    };
  }),
  
  removePlayer: (userId) => set((state) => {
    if (!state.currentRoom) return state;
    
    const updatedPlayers = state.currentRoom.players.filter(p => p.id !== userId);
    const updatedProgress = { ...state.playersProgress };
    delete updatedProgress[userId];
    
    return {
      currentRoom: {
        ...state.currentRoom,
        players: updatedPlayers
      },
      playersProgress: updatedProgress
    };
  }),
  
  updatePlayerReadyStatus: (userId, isReady) => set((state) => {
    if (!state.currentRoom) return state;
    
    const updatedPlayers = state.currentRoom.players.map(player =>
      player.id === userId ? { ...player, isReady } : player
    );
    
    return {
      currentRoom: {
        ...state.currentRoom,
        players: updatedPlayers
      }
    };
  }),
  
  updateRoomStatus: (status) => set((state) => {
    if (!state.currentRoom) return state;
    
    return {
      currentRoom: {
        ...state.currentRoom,
        status
      }
    };
  }),
  
  resetRoom: () => set({
    currentRoom: null,
    playersProgress: {},
    isLoading: false,
    error: null
  })
}));