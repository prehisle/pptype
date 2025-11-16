import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Trophy, Clock, Brain, Zap, Target, ArrowRight } from 'lucide-react';
import { RoomCreationModal } from '../components/RoomCreationModal';
import { RoomJoiningModal } from '../components/RoomJoiningModal';
import { useRoomStore } from '../stores/roomStore';
import { generateRoomCode, getDeterministicTextByDifficulty } from '../utils/typingUtils';
import { Room, User } from '../types';
import { toast } from 'sonner';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { setCurrentRoom, setCurrentUser } = useRoomStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Mock public rooms data
  const publicRooms = [
    {
      code: 'ABC123',
      players: 3,
      maxPlayers: 4,
      difficulty: 'medium'
    },
    {
      code: 'XYZ789',
      players: 2,
      maxPlayers: 6,
      difficulty: 'easy'
    },
    {
      code: 'DEF456',
      players: 5,
      maxPlayers: 8,
      difficulty: 'hard'
    }
  ];

  const handleCreateRoom = (settings: {
    difficulty: 'easy' | 'medium' | 'hard';
    maxPlayers: number;
    isPrivate: boolean;
    textLength: number;
  }) => {
    const roomCode = generateRoomCode();
    const userId = `user_${Date.now()}`;
    const username = `Player_${Math.floor(Math.random() * 1000)}`;
    
    const newUser: User = {
      id: userId,
      username,
      isReady: true
    };

    const newRoom: Room = {
      id: `room_${Date.now()}`,
      code: roomCode,
      hostId: userId,
      difficulty: settings.difficulty,
      maxPlayers: settings.maxPlayers,
      isPrivate: settings.isPrivate,
      status: 'waiting',
      players: [newUser],
      textContent: getDeterministicTextByDifficulty(roomCode, settings.difficulty),
      textLength: settings.textLength,
      createdAt: new Date()
    };

    setCurrentUser(newUser);
    setCurrentRoom(newRoom);
    setShowCreateModal(false);
    
    toast.success(`Room ${roomCode} created successfully!`);
    navigate(`/room/${roomCode}`);
  };

  const handleJoinRoom = (roomCode: string, username: string) => {
    const userId = `user_${Date.now()}`;
    
    const newUser: User = {
      id: userId,
      username,
      isReady: false
    };

    // Mock room data for demo
    const mockRoom: Room = {
      id: `room_${Date.now()}`,
      code: roomCode,
      hostId: 'host_123',
      difficulty: 'medium',
      maxPlayers: 4,
      isPrivate: false,
      status: 'waiting',
      players: [
        { id: 'host_123', username: 'HostPlayer', isReady: true },
        newUser
      ],
      textContent: getDeterministicTextByDifficulty(roomCode, 'medium'),
      textLength: 100,
      createdAt: new Date()
    };

    setCurrentUser(newUser);
    setCurrentRoom(mockRoom);
    setShowJoinModal(false);
    
    toast.success(`Joined room ${roomCode}!`);
    navigate(`/room/${roomCode}`);
  };

  const features = [
    {
      icon: Users,
      title: 'Multiplayer Rooms',
      description: 'Create or join rooms with up to 8 players for competitive typing'
    },
    {
      icon: Target,
      title: 'Real-time Progress',
      description: 'See live typing progress of all players with accurate WPM tracking'
    },
    {
      icon: Brain,
      title: 'Multiple Difficulties',
      description: 'Choose from easy, medium, and hard text passages'
    },
    {
      icon: Trophy,
      title: 'Competitive Leaderboards',
      description: 'Track your performance and compete for top positions'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Type Faster,
              <span className="text-blue-600"> Together</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Join the ultimate typing competition platform. Create rooms, invite friends, 
              and see who types the fastest with real-time progress tracking.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Room
              </button>
              <button
                onClick={() => setShowJoinModal(true)}
                className="inline-flex items-center px-6 py-3 bg-white text-blue-600 font-medium rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Users className="w-5 h-5 mr-2" />
                Join Room
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the most engaging way to improve your typing skills through competitive multiplayer challenges.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Quick Actions
            </h2>
            <p className="text-lg text-gray-600">
              Get started in seconds with these quick options
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <Zap className="w-8 h-8 text-yellow-500" />
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Match</h3>
              <p className="text-gray-600 mb-4">Join a random public room instantly</p>
              <button 
                onClick={() => handleJoinRoom(publicRooms[0].code, `Player_${Math.floor(Math.random() * 1000)}`)}
                className="w-full py-2 px-4 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Quick Match
              </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <Clock className="w-8 h-8 text-blue-500" />
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Practice Solo</h3>
              <p className="text-gray-600 mb-4">Improve your typing skills alone</p>
              <button 
                onClick={() => navigate('/practice')}
                className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Practice Now
              </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <Trophy className="w-8 h-8 text-purple-500" />
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Leaderboard</h3>
              <p className="text-gray-600 mb-4">See top performers and rankings</p>
              <button className="w-full py-2 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
                View Rankings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Public Rooms */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Available Public Rooms
            </h2>
            <p className="text-lg text-gray-600">
              Join one of these active rooms right now
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicRooms.map((room, index) => (
              <div key={index} className="bg-gray-50 p-6 rounded-lg border hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Room {room.code}</h3>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    room.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                    room.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {room.difficulty}
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Players:</span>
                    <span className="font-medium">{room.players}/{room.maxPlayers}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(room.players / room.maxPlayers) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <button 
                  onClick={() => handleJoinRoom(room.code, `Player_${Math.floor(Math.random() * 1000)}`)}
                  className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Join Room
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <RoomCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRoom={handleCreateRoom}
      />
      
      <RoomJoiningModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoinRoom={handleJoinRoom}
        publicRooms={publicRooms}
      />
    </div>
  );
};

export default Home;