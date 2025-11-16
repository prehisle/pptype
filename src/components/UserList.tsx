import React from 'react';
import { User, TypingProgress } from '../types';
import { cn } from '../lib/utils';

interface UserListProps {
  users: User[];
  currentUserId: string;
  playersProgress: Record<string, TypingProgress>;
  className?: string;
}

export const UserList: React.FC<UserListProps> = ({
  users,
  currentUserId,
  playersProgress,
  className = ''
}) => {
  const getUserProgress = (userId: string): TypingProgress => {
    return playersProgress[userId] || {
      userId,
      position: 0,
      wpm: 0,
      accuracy: 100,
      errors: 0,
      isCompleted: false
    };
  };

  const getProgressPercentage = (userId: string): number => {
    const progress = getUserProgress(userId);
    // This will be calculated based on total text length in the parent component
    return Math.min(100, (progress.position / 200) * 100); // Assuming 200 chars for now
  };

  const getUserStatus = (user: User): string => {
    if (user.id === currentUserId) {
      return 'You';
    }
    return user.isReady ? 'Ready' : 'Waiting';
  };

  const getStatusColor = (user: User): string => {
    if (user.id === currentUserId) {
      return 'text-blue-600';
    }
    return user.isReady ? 'text-green-600' : 'text-gray-500';
  };

  return (
    <div className={cn('space-y-3', className)}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Players ({users.length})</h3>
      
      {users.map((user) => {
        const progress = getUserProgress(user.id);
        const progressPercentage = getProgressPercentage(user.id);
        const isCurrentUser = user.id === currentUserId;

        return (
          <div
            key={user.id}
            className={cn(
              'p-3 rounded-lg border transition-all duration-200',
              isCurrentUser 
                ? 'border-blue-300 bg-blue-50' 
                : 'border-gray-200 bg-white hover:bg-gray-50'
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  {progress.isCompleted && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <div className="font-medium text-gray-900">
                    {user.username}
                    {isCurrentUser && <span className="ml-2 text-xs text-blue-600">(You)</span>}
                  </div>
                  <div className={cn('text-sm', getStatusColor(user))}>
                    {getUserStatus(user)}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {progress.wpm} WPM
                </div>
                <div className="text-xs text-gray-500">
                  {progress.accuracy}% accuracy
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    progress.isCompleted 
                      ? 'bg-green-500' 
                      : 'bg-blue-500'
                  )}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="mt-2 flex justify-between text-xs text-gray-500">
              <span>Position: {progress.position}</span>
              <span>Errors: {progress.errors}</span>
            </div>
          </div>
        );
      })}

      {users.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No players in this room yet.</p>
          <p className="text-sm mt-1">Share the room code to invite friends!</p>
        </div>
      )}
    </div>
  );
};