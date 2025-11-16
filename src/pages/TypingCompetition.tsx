import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Keyboard, RotateCcw, Play, Square, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { TypingDisplay } from '../components/TypingDisplay';
import { UserList } from '../components/UserList';
import { useTypingGame } from '../hooks/useTypingGame';
import { useWebSocket } from '../hooks/useWebSocket';
import { useRoomStore } from '../stores/roomStore';
import { formatTime } from '../utils/typingUtils';
import { getDeterministicTextByDifficultyWithSeed } from '../utils/typingUtils';
import { toast } from 'sonner';

const TypingCompetition: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [isCompetitionActive, setIsCompetitionActive] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [preCountdown, setPreCountdown] = useState(3);
  const [firstFinishAt, setFirstFinishAt] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  
  const {
    currentRoom,
    currentUser,
    playersProgress,
    setCurrentRoom,
    updatePlayerProgress
  } = useRoomStore();

  const { socket, isConnected, joinRoom, updateTypingProgress, on, off } = useWebSocket();

  const {
    typedText,
    currentPosition,
    wpm,
    accuracy,
    errors,
    isCompleted,
    elapsedTime,
    errorPositions,
    handleKeyPress,
    resetGame,
    isGameActive
  } = useTypingGame({
    text: currentRoom?.textContent || '',
    userId: currentUser?.id || '',
    onProgressUpdate: (progress) => {
      if (socket && roomId && currentUser) {
        updateTypingProgress(roomId, progress);
      }
    },
    onComplete: (progress) => {
      updatePlayerProgress(progress.userId, {
        userId: progress.userId,
        position: progress.position,
        wpm: progress.wpm,
        accuracy: progress.accuracy,
        errors: progress.errors,
        isCompleted: true,
        completionTime: progress.completionTime
      });
      if (!firstFinishAt) {
        const now = Date.now();
        setFirstFinishAt(now);
        setTimeout(() => {
          if (!showResults) {
            setShowResults(true);
            setIsCompetitionActive(false);
          }
        }, 30000);
      }
    }
  });

  useEffect(() => {
    if (roomId && currentUser) {
      joinRoom(roomId, currentUser.username);
    }
  }, [roomId, currentUser, joinRoom]);

  useEffect(() => {
    if (!currentRoom) return;
    setPreCountdown(3);
    const timer = setInterval(() => {
      setPreCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          setIsCompetitionActive(true);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentRoom]);

  useEffect(() => {
    if (isCompetitionActive && !showResults) {
      inputRef.current?.focus();
    }
  }, [isCompetitionActive, showResults]);

  const handlersRef = useRef<{ tu?: (data: any) => void; ce?: (payload: { reason?: string; nextRound?: number }) => void }>({});
  useEffect(() => {
    if (!socket || !roomId) return;

    const handleTypingUpdate = (data: any) => {
      if (data.userId !== currentUser?.id) {
        const { playersProgress: progress, currentRoom: room } = useRoomStore.getState();
        const prev = progress[data.userId];
        const same = prev && prev.position === data.progress.position && prev.wpm === data.progress.wpm && prev.accuracy === data.progress.accuracy && prev.errors === data.progress.errors && !!prev.isCompleted === !!data.progress.isCompleted;
        if (!same) {
          updatePlayerProgress(data.userId, data.progress);
        }
        if (room && room.players.length > 0) {
          const allDone = room.players.every(p => {
            const pg = progress[p.id];
            return pg && pg.isCompleted;
          });
          if (allDone) {
            setShowResults(true);
            setIsCompetitionActive(false);
          }
        }
      }
    };

    const handleCompetitionEnd = (payload: { reason?: string; nextRound?: number }) => {
      setShowResults(true);
      setIsCompetitionActive(false);
      const nextSeed = payload?.nextRound || 1;
      const nextText = getDeterministicTextByDifficultyWithSeed(currentRoom.code, currentRoom.difficulty, nextSeed);
      setCurrentRoom({ ...currentRoom, textContent: nextText });
    };

    handlersRef.current = { tu: handleTypingUpdate, ce: handleCompetitionEnd };

    socket.off('typing_update');
    socket.off('competition_end');
    socket.on('typing_update', handleTypingUpdate);
    socket.on('competition_end', handleCompetitionEnd);

    return () => {
      if (handlersRef.current.tu) socket.off('typing_update', handlersRef.current.tu);
      if (handlersRef.current.ce) socket.off('competition_end', handlersRef.current.ce);
    };
  }, [socket, roomId]);

  useEffect(() => {
    if (!showResults || !currentRoom) return;
    let remaining = 5;
    const t = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(t);
        navigate(`/room/${currentRoom.code}`);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [showResults, currentRoom, navigate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isCompetitionActive && !isCompleted) {
      e.preventDefault();
      handleKeyPress(e.key);
    }
  };

  useEffect(() => {
    if (!isCompetitionActive || showResults) return;
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (!isCompetitionActive || showResults) return;
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') {
        if (e.key !== 'Tab') e.preventDefault();
        e.stopPropagation();
        handleKeyPress(e.key === 'Enter' ? '\n' : e.key);
      }
    };
    window.addEventListener('keydown', onWindowKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onWindowKeyDown, { capture: true } as any);
  }, [isCompetitionActive, showResults, handleKeyPress]);

  const getCurrentUserProgress = () => {
    return playersProgress[currentUser?.id || ''] || {
      position: currentPosition,
      wpm,
      accuracy,
      errors,
      isCompleted
    };
  };

  if (!currentRoom || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading competition...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Room {currentRoom.code}
              </h1>
              <p className="text-gray-600 mt-1">
                Difficulty: <span className="font-medium capitalize">{currentRoom.difficulty}</span> • 
                Players: <span className="font-medium">{currentRoom.players.length}/{currentRoom.maxPlayers}</span>
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Connection Status */}
              <div className="flex items-center space-x-2">
                <div className={cn(
                  'w-3 h-3 rounded-full',
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                )}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {/* Timer */}
              {isGameActive && (
                <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">
                    {formatTime(elapsedTime)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Typing Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{wpm}</div>
                  <div className="text-sm text-blue-700">WPM</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                  <div className="text-sm text-green-700">Accuracy</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{errors}</div>
                  <div className="text-sm text-red-700">Errors</div>
                </div>
              </div>

              {/* Competition Status */}
              {!isCompetitionActive && !showResults && (
                <div className="text-center py-12">
                  <div className="mb-4">
                    <Keyboard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">比赛倒计时</h3>
                    <div className="text-4xl font-bold text-blue-600">{preCountdown}</div>
                  </div>
                </div>
              )}

              {/* Typing Display */}
              {isCompetitionActive && !showResults && (
                <div>
                  <div className="mb-4">
                    <TypingDisplay
                      text={currentRoom.textContent || ''}
                      typedText={typedText}
                      currentPosition={currentPosition}
                      errorPositions={errorPositions}
                      className="mb-4"
                    />
                  </div>

                  <div className="text-center" onMouseDown={() => inputRef.current?.focus()}>
                    <p className="text-sm text-gray-600 mb-4">
                      Start typing to begin. Press Backspace to correct mistakes.
                    </p>
                    
                    <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                      <span>Position: {currentPosition}/{currentRoom.textContent?.length || 0}</span>
                      <span>•</span>
                      <span>Time: {formatTime(elapsedTime)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Results */}
              {showResults && (
                <div className="text-center py-8">
                  <div className="mb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🎉</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      Competition Complete!
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Great job! Check out your results and see how you ranked.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{wpm}</div>
                      <div className="text-sm text-blue-700">Final WPM</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                      <div className="text-sm text-green-700">Final Accuracy</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{formatTime(elapsedTime)}</div>
                      <div className="text-sm text-purple-700">Time Taken</div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/')}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Back to Home
                  </button>
                  <div className="mt-3 text-sm text-gray-500">所有玩家完成或超时结束，5秒后自动开启下一局</div>
                </div>
              )}
            </div>
          </div>

          {/* Player List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <UserList
                users={currentRoom.players}
                currentUserId={currentUser.id}
                playersProgress={playersProgress}
              />
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default TypingCompetition;
