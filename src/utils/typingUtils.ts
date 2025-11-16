import { TypingError, TypingProgress } from '../types';

export const calculateWPM = (typedChars: number, timeMs: number): number => {
  const words = typedChars / 5; // Standard: 5 characters = 1 word
  const minutes = timeMs / 60000; // Convert milliseconds to minutes
  return Math.round(words / minutes);
};

export const calculateAccuracy = (correctChars: number, totalChars: number): number => {
  if (totalChars === 0) return 100;
  return Math.round((correctChars / totalChars) * 100);
};

export const analyzeTypingErrors = (expected: string, actual: string): TypingError[] => {
  const errors: TypingError[] = [];
  const minLength = Math.min(expected.length, actual.length);
  
  for (let i = 0; i < minLength; i++) {
    if (expected[i] !== actual[i]) {
      errors.push({
        position: i,
        expected: expected[i],
        actual: actual[i]
      });
    }
  }
  
  // Handle extra characters in actual
  if (actual.length > expected.length) {
    for (let i = expected.length; i < actual.length; i++) {
      errors.push({
        position: i,
        expected: '',
        actual: actual[i]
      });
    }
  }
  
  return errors;
};

export const generateRoomCode = (): string => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const formatTime = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${seconds}s`;
};

export const getTypingTextByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): string[] => {
  const texts = {
    easy: [
      "The cat sat on the mat. It was a warm day and the sun was shining bright.",
      "I like to read books. Reading helps me learn new things and explore different worlds.",
      "My favorite food is pizza. I enjoy eating it with my friends and family."
    ],
    medium: [
      "Technology has revolutionized the way we communicate and interact with each other in modern society.",
      "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.",
      "Learning to type efficiently can significantly improve your productivity and reduce fatigue."
    ],
    hard: [
      "The proliferation of artificial intelligence and machine learning algorithms has fundamentally transformed contemporary digital ecosystems.",
      "Quantum computing represents a paradigm shift in computational methodology, leveraging quantum mechanical phenomena to process information exponentially faster.",
      "Cryptocurrency blockchain technology utilizes cryptographic hash functions and decentralized consensus mechanisms to ensure transaction immutability."
    ]
  };
  
  return texts[difficulty];
};

export const getRandomTypingText = (difficulty: 'easy' | 'medium' | 'hard'): string => {
  const texts = getTypingTextByDifficulty(difficulty);
  return texts[Math.floor(Math.random() * texts.length)];
};

const hashString = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

export const getDeterministicTextByDifficulty = (
  roomCode: string,
  difficulty: 'easy' | 'medium' | 'hard'
): string => {
  const texts = getTypingTextByDifficulty(difficulty);
  const h = hashString(roomCode);
  const idx = h % texts.length;
  return texts[idx];
};

export const getDeterministicTextByDifficultyWithSeed = (
  roomCode: string,
  difficulty: 'easy' | 'medium' | 'hard',
  seed: number
): string => {
  const texts = getTypingTextByDifficulty(difficulty);
  const h = hashString(`${roomCode}:${seed}`);
  const idx = h % texts.length;
  return texts[idx];
};

export const validateRoomCode = (code: string): boolean => {
  return /^[A-Z0-9]{6}$/.test(code);
};

export const sanitizeUsername = (username: string): string => {
  return username
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .substring(0, 20);
};

export const createTypingProgress = (userId: string): TypingProgress => ({
  userId,
  position: 0,
  wpm: 0,
  accuracy: 100,
  errors: 0,
  isCompleted: false
});
