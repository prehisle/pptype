import React, { useState } from 'react';
import { X, Users, Lock, Clock, Brain } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateRoomCode } from '../utils/typingUtils';

interface RoomCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRoom: (settings: {
    difficulty: 'easy' | 'medium' | 'hard';
    maxPlayers: number;
    isPrivate: boolean;
    textLength: number;
  }) => void;
}

export const RoomCreationModal: React.FC<RoomCreationModalProps> = ({
  isOpen,
  onClose,
  onCreateRoom
}) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);
  const [textLength, setTextLength] = useState(100);

  const difficulties = [
    { value: 'easy', label: 'Easy', icon: Brain, color: 'text-green-600', bgColor: 'bg-green-50' },
    { value: 'medium', label: 'Medium', icon: Brain, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    { value: 'hard', label: 'Hard', icon: Brain, color: 'text-red-600', bgColor: 'bg-red-50' }
  ];

  const playerOptions = [2, 3, 4, 5, 6, 7, 8];
  const textLengthOptions = [
    { value: 50, label: 'Short (50 words)' },
    { value: 100, label: 'Medium (100 words)' },
    { value: 200, label: 'Long (200 words)' },
    { value: 300, label: 'Very Long (300 words)' }
  ];

  const handleCreateRoom = () => {
    onCreateRoom({
      difficulty,
      maxPlayers,
      isPrivate,
      textLength
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Create New Room</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Difficulty Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {difficulties.map((diff) => {
                const Icon = diff.icon;
                return (
                  <button
                    key={diff.value}
                    onClick={() => setDifficulty(diff.value as 'easy' | 'medium' | 'hard')}
                    className={cn(
                      'p-3 rounded-lg border-2 transition-all duration-200',
                      difficulty === diff.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <Icon className={cn('w-5 h-5 mx-auto mb-1', diff.color)} />
                    <div className={cn('text-sm font-medium', diff.color)}>
                      {diff.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Max Players */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Users className="w-4 h-4 inline mr-2" />
              Maximum Players
            </label>
            <div className="flex flex-wrap gap-2">
              {playerOptions.map((players) => (
                <button
                  key={players}
                  onClick={() => setMaxPlayers(players)}
                  className={cn(
                    'px-3 py-2 rounded-lg border transition-all duration-200',
                    maxPlayers === players
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  {players} {players === 1 ? 'Player' : 'Players'}
                </button>
              ))}
            </div>
          </div>

          {/* Text Length */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Clock className="w-4 h-4 inline mr-2" />
              Text Length
            </label>
            <select
              value={textLength}
              onChange={(e) => setTextLength(Number(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {textLengthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Private Room Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Lock className="w-4 h-4 text-gray-600 mr-2" />
              <div>
                <div className="font-medium text-gray-900">Private Room</div>
                <div className="text-sm text-gray-500">Only people with the room code can join</div>
              </div>
            </div>
            <button
              onClick={() => setIsPrivate(!isPrivate)}
              className={cn(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                isPrivate ? 'bg-blue-600' : 'bg-gray-200'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  isPrivate ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 rounded-b-xl">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateRoom}
              className="flex-1 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};