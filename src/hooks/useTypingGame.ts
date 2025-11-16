import { useState, useEffect, useCallback, useRef } from 'react';
import { TypingProgress, TypingError } from '../types';
import { calculateWPM, calculateAccuracy, analyzeTypingErrors } from '../utils/typingUtils';
import { throttle } from '../lib/utils';

interface UseTypingGameProps {
  text: string;
  userId: string;
  onProgressUpdate?: (progress: TypingProgress) => void;
  onComplete?: (progress: TypingProgress) => void;
}

interface UseTypingGameReturn {
  typedText: string;
  currentPosition: number;
  wpm: number;
  accuracy: number;
  errors: number;
  isCompleted: boolean;
  startTime: number | null;
  elapsedTime: number;
  errorPositions: number[];
  handleKeyPress: (key: string) => void;
  resetGame: () => void;
  isGameActive: boolean;
}

export const useTypingGame = ({
  text,
  userId,
  onProgressUpdate,
  onComplete
}: UseTypingGameProps): UseTypingGameReturn => {
  const [typedText, setTypedText] = useState('');
  const [currentPosition, setCurrentPosition] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [errorPositions, setErrorPositions] = useState<number[]>([]);
  const [isGameActive, setIsGameActive] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSentRef = useRef<{ t: number; pos: number }>({ t: 0, pos: 0 });
  const sendProgressThrottled = useRef<(p: TypingProgress) => void>();

  useEffect(() => {
    if (!onProgressUpdate) return;
    sendProgressThrottled.current = throttle((p: TypingProgress) => onProgressUpdate?.(p), 50);
  }, [onProgressUpdate]);

  // Start timer when typing begins
  useEffect(() => {
    if (typedText.length === 1 && !startTime) {
      const now = Date.now();
      setStartTime(now);
      setIsGameActive(true);
      
      // Start elapsed time tracking
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - now);
      }, 100);
    }
  }, [typedText, startTime]);

  // Calculate WPM and accuracy
  useEffect(() => {
    if (startTime && typedText.length > 0) {
      const timeMs = Date.now() - startTime;
      const calculatedWpm = calculateWPM(typedText.length, timeMs);
      const correctChars = text.split('').filter((char, index) => 
        index < typedText.length && char === typedText[index]
      ).length;
      const calculatedAccuracy = calculateAccuracy(correctChars, typedText.length);
      
      if (wpm !== calculatedWpm) setWpm(calculatedWpm);
      if (accuracy !== calculatedAccuracy) setAccuracy(calculatedAccuracy);
      
      // Calculate error positions
      const positions: number[] = [];
      for (let i = 0; i < Math.min(text.length, typedText.length); i++) {
        if (text[i] !== typedText[i]) {
          positions.push(i);
        }
      }
      // Avoid unnecessary updates
      if (positions.length !== errorPositions.length || positions.some((v, i) => v !== errorPositions[i])) {
        setErrorPositions(positions);
      }
      
      // Send progress update
      if (sendProgressThrottled.current) {
        const now = Date.now();
        const progress: TypingProgress = {
          userId,
          position: currentPosition,
          wpm: calculatedWpm,
          accuracy: calculatedAccuracy,
          errors,
          isCompleted: currentPosition >= text.length
        };
        if (currentPosition !== lastSentRef.current.pos || now - lastSentRef.current.t >= 50) {
          lastSentRef.current = { t: now, pos: currentPosition };
          sendProgressThrottled.current(progress);
        }
      }
  }
  }, [typedText, text, startTime, currentPosition, errors, userId, wpm, accuracy, errorPositions]);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleKeyPress = useCallback((key: string) => {
    if (isCompleted || !text) return;

    if (key === 'Backspace') {
      if (typedText.length > 0) {
        const newTypedText = typedText.slice(0, -1);
        setTypedText(newTypedText);
        setCurrentPosition(newTypedText.length);
        
        // Recalculate errors
        const newErrors = analyzeTypingErrors(text, newTypedText).length;
        setErrors(newErrors);
      }
    } else if (key.length === 1 && !key.match(/[\x00-\x1F\x7F-\x9F]/)) {
      // Only process printable characters
      const newTypedText = typedText + key;
      setTypedText(newTypedText);
      setCurrentPosition(newTypedText.length);
      
      // Check if character is correct
      const expectedChar = text[typedText.length];
      if (expectedChar !== key) {
        setErrors(prev => prev + 1);
      }
      
      // Check if text is completed
      if (newTypedText.length >= text.length) {
        setIsCompleted(true);
        setIsGameActive(false);
        
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        
        if (onComplete && startTime) {
          const finalProgress: TypingProgress = {
            userId,
            position: text.length,
            wpm,
            accuracy,
            errors,
            isCompleted: true,
            completionTime: Date.now() - startTime
          };
          onComplete(finalProgress);
        }
      }
    }
  }, [typedText, text, isCompleted, wpm, accuracy, errors, userId, onComplete, startTime]);

  const resetGame = useCallback(() => {
    setTypedText('');
    setCurrentPosition(0);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    setIsCompleted(false);
    setStartTime(null);
    setElapsedTime(0);
    setErrorPositions([]);
    setIsGameActive(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  return {
    typedText,
    currentPosition,
    wpm,
    accuracy,
    errors,
    isCompleted,
    startTime,
    elapsedTime,
    errorPositions,
    handleKeyPress,
    resetGame,
    isGameActive
  };
};
