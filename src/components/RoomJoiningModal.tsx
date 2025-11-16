import React, { useState } from 'react';
import { X, Users, Hash } from 'lucide-react';
import { cn } from '../lib/utils';
import { validateRoomCode } from '../utils/typingUtils';

interface RoomJoiningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinRoom: (roomCode: string, username: string) => void;
  publicRooms?: Array<{
    code: string;
    players: number;
    maxPlayers: number;
    difficulty: string;
  }>;
}

export const RoomJoiningModal: React.FC<RoomJoiningModalProps> = ({
  isOpen,
  onClose,
  onJoinRoom,
  publicRooms = []
}) => {
  const [roomCode, setRoomCode] = useState('');
  const [username, setUsername] = useState('');
  const [activeTab, setActiveTab] = useState<'join' | 'browse'>('join');
  const [errors, setErrors] = useState<{ roomCode?: string; username?: string }>({});

  const validateForm = () => {
    const newErrors: { roomCode?: string; username?: string } = {};
    
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (username.trim().length < 2) {
      newErrors.username = 'Username must be at least 2 characters';
    } else if (username.trim().length > 20) {
      newErrors.username = 'Username must be less than 20 characters';
    }

    if (activeTab === 'join') {
      if (!roomCode.trim()) {
        newErrors.roomCode = 'Room code is required';
      } else if (!validateRoomCode(roomCode.trim().toUpperCase())) {
        newErrors.roomCode = 'Invalid room code format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJoinRoom = () => {
    if (validateForm()) {
      onJoinRoom(roomCode.trim().toUpperCase(), username.trim());
    }
  };

  const handleJoinPublicRoom = (code: string) => {
    if (username.trim()) {
      onJoinRoom(code, username.trim());
    } else {
      setErrors({ username: 'Username is required' });
    }
  };

  const handleRoomCodeChange = (value: string) => {
    const formatted = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setRoomCode(formatted);
    if (errors.roomCode) {
      setErrors({ ...errors, roomCode: undefined });
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (errors.username) {
      setErrors({ ...errors, username: undefined });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Join Room</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('join')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'join'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-800'
            )}
          >
            <Hash className="w-4 h-4 inline mr-2" />
            Join with Code
          </button>
          <button
            onClick={() => setActiveTab('browse')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'browse'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-800'
            )}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Browse Public
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Username Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              placeholder="Enter your username"
              className={cn(
                'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                errors.username ? 'border-red-500' : 'border-gray-300'
              )}
              maxLength={20}
            />
            {errors.username && (
              <p className="mt-1 text-sm text-red-600">{errors.username}</p>
            )}
          </div>

          {activeTab === 'join' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Code
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => handleRoomCodeChange(e.target.value)}
                placeholder="Enter 6-digit room code"
                className={cn(
                  'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase',
                  errors.roomCode ? 'border-red-500' : 'border-gray-300'
                )}
                maxLength={6}
              />
              {errors.roomCode && (
                <p className="mt-1 text-sm text-red-600">{errors.roomCode}</p>
              )}
            </div>
          )}

          {activeTab === 'browse' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Public Rooms
              </label>
              {publicRooms.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {publicRooms.map((room) => (
                    <div
                      key={room.code}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">
                            Room {room.code}
                          </div>
                          <div className="text-sm text-gray-500">
                            {room.players}/{room.maxPlayers} players • {room.difficulty}
                          </div>
                        </div>
                        <button
                          onClick={() => handleJoinPublicRoom(room.code)}
                          className="px-3 py-1 text-sm text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          Join
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No public rooms available</p>
                  <p className="text-sm mt-1">Create a room or try again later</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'join' && (
          <div className="p-6 border-t bg-gray-50 rounded-b-xl">
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleJoinRoom}
                disabled={!roomCode || !username}
                className="flex-1 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Join Room
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};