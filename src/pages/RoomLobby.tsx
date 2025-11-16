import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Settings, Play, Copy, Check } from 'lucide-react';
import { UserList } from '../components/UserList';
import { useRoomStore } from '../stores/roomStore';
import { useWebSocket } from '../hooks/useWebSocket';
import { toast } from 'sonner';

const RoomLobby: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  
  const { currentRoom, currentUser, addPlayer, removePlayer, setCurrentRoom, setCurrentUser } = useRoomStore();

  const { socket, isConnected } = useWebSocket();

  useEffect(() => {
    if (!currentRoom) return;
    const playerCount = currentRoom.players.length;
    if (playerCount < 2) return;
    setTimeout(() => navigate(`/competition/${currentRoom.code}`), 0);
  }, [currentRoom?.code, currentRoom?.players.length, navigate]);

  useEffect(() => {
    if (!socket || !currentRoom || !currentUser) return;
    socket.emit('join_room', { roomId: currentRoom.code, username: currentUser.username });

    const handleJoined = ({ userId, username }: { userId: string; username: string }) => {
      if (socket && userId === socket.id) return;
      const exists = currentRoom.players.some(p => p.username === username);
      if (!exists) addPlayer({ id: userId, username });
    };
    const handleLeft = ({ userId }: { userId: string }) => {
      removePlayer(userId);
    };

    socket.on('player_joined', handleJoined);
    socket.on('player_left', handleLeft);

    return () => {
      socket.off('player_joined', handleJoined);
      socket.off('player_left', handleLeft);
    };
  }, [socket, currentRoom?.code, currentUser?.id, addPlayer, removePlayer]);

  useEffect(() => {
    if (!socket || !currentUser || !currentRoom) return;
    const onConnect = () => {
      const sid = socket.id;
      if (sid && currentUser.id !== sid) {
        setCurrentUser({ ...currentUser, id: sid });
        const players = currentRoom.players;
        let updated = players.slice();
        const idx = updated.findIndex(p => p.username === currentUser.username);
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], id: sid };
        }
        updated = updated.filter((p, i, arr) => arr.findIndex(q => q.username === p.username) === i);
        setCurrentRoom({ ...currentRoom, players: updated });
      }
    };
    socket.on('connect', onConnect);
    return () => {
      socket.off('connect', onConnect);
    };
  }, [socket, currentUser, currentRoom, setCurrentRoom, setCurrentUser]);

  const handleCopyRoomCode = async () => {
    if (!currentRoom) return;
    
    try {
      await navigator.clipboard.writeText(currentRoom.code);
      setCopied(true);
      toast.success('Room code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy room code');
    }
  };

  const handleLeaveRoom = () => {
    if (socket && roomId) {
      socket.emit('leave_room', { roomId });
    }
    navigate('/');
  };

  if (!currentRoom || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading room...</p>
        </div>
      </div>
    );
  }

  const isHost = currentRoom.hostId === currentUser.id;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Room {currentRoom.code}
              </h1>
              <p className="text-gray-600 mt-1">
                {currentRoom.players.length < 2 ? '等待其他玩家加入…' : '正在进入比赛…'}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Connection Status */}
              <div className="flex items-center space-x-2">
                <div className={`
                  w-3 h-3 rounded-full
                  ${isConnected ? 'bg-green-500' : 'bg-red-500'}
                `}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {/* Copy Room Code */}
              <button
                onClick={handleCopyRoomCode}
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span className="text-sm">{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Room Settings */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center mb-4">
                <Settings className="w-5 h-5 text-gray-600 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">Room Settings</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Difficulty:</span>
                  <span className="font-medium capitalize">{currentRoom.difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Max Players:</span>
                  <span className="font-medium">{currentRoom.maxPlayers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Text Length:</span>
                  <span className="font-medium">{currentRoom.textLength} words</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Visibility:</span>
                  <span className="font-medium">{currentRoom.isPrivate ? 'Private' : 'Public'}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center bg-blue-100 text-blue-600">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  比赛即将开始
                </h3>
                <p className="text-gray-600">
                  {currentRoom.players.length < 2 ? '等待其他玩家加入…' : '正在进入比赛…'}
                </p>
              </div>
            </div>

            
          </div>

          {/* Player List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Players ({currentRoom.players.length}/{currentRoom.maxPlayers})
                </h2>
                <div className="text-sm text-gray-600">
                  玩家人数 {currentRoom.players.length}
                </div>
              </div>
              
              <UserList
                users={currentRoom.players}
                currentUserId={currentUser.id}
                playersProgress={{}}
              />
            </div>
          </div>
        </div>

        {/* Leave Room Button */}
        <div className="mt-6 text-center">
          <button
            onClick={handleLeaveRoom}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomLobby;
