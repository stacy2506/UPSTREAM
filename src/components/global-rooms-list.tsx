/**
 * Global Chat List
 * Shows available global chatrooms that users can join (filtered by current room tags)
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Users, Clock, Tag, AlertCircle, Eye, Plus } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { GlobalRoom } from '../types/global-room';
import { DUMMY_GLOBAL_ROOMS, createNewGlobalRoom } from '../data/dummy-global-rooms';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

export default function GlobalRoomsList() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { roomId } = useParams(); // Current subject room (compsci, mathematics, etc.)
  const [rooms, setRooms] = useState<GlobalRoom[]>([]);
  const [filter, setFilter] = useState<'all' | 'available'>('all');

  useEffect(() => {
    // Load global rooms that have matching tags with current room
    const currentRoomId = roomId || 'compsci';
    // Filter by rooms that contain the current roomId in their tags
    const roomsForSubject = DUMMY_GLOBAL_ROOMS.filter(r => 
      r.isActive && r.tags.includes(currentRoomId)
    );
    setRooms(roomsForSubject);
  }, [roomId]);

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date().getTime();
    const expires = new Date(expiresAt).getTime();
    const diff = expires - now;

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (60 * 60 * 1000));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h left`;
    return `${hours}h left`;
  };

  const getOccupancyColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'text-red-500';
    if (percentage >= 70) return 'text-yellow-500';
    return isDark ? 'text-slate-400' : 'text-slate-600';
  };

  const handleJoinRoom = (room: GlobalRoom) => {
    // Allow joining even if full (will be view-only)
    navigate(`/global-room/${room.id}`);
  };

  const handleCreateNewRoom = () => {
    const currentRoomId = roomId || 'compsci';
    const roomsInSubject = rooms.length;
    const newRoom = createNewGlobalRoom(currentRoomId, roomsInSubject + 1);
    
    setRooms([...rooms, newRoom]);
    toast.success(`Created new room: ${newRoom.name}`);
    navigate(`/global-room/${newRoom.id}`);
  };

  const filteredRooms = filter === 'available'
    ? rooms.filter(r => r.participantCount < r.maxParticipants)
    : rooms;

  // Check if all rooms are full
  const allRoomsFull = rooms.every(r => r.participantCount >= r.maxParticipants);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className={`p-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-lg">Global Chat</h2>
            <p className={`text-[12px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Room-specific global chats. Join or spectate!
            </p>
          </div>
          {allRoomsFull && (
            <button
              onClick={handleCreateNewRoom}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-1.5 transition-all ${
                isDark 
                  ? 'bg-white text-black hover:bg-slate-100' 
                  : 'bg-black text-white hover:bg-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              New Room
            </button>
          )}
        </div>
        
        {/* Filter buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-[12px] rounded-lg transition-all ${
              filter === 'all'
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
                : isDark
                  ? 'text-slate-400 hover:bg-slate-900'
                  : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Rooms
          </button>
          <button
            onClick={() => setFilter('available')}
            className={`px-3 py-1.5 text-[12px] rounded-lg transition-all ${
              filter === 'available'
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
                : isDark
                  ? 'text-slate-400 hover:bg-slate-900'
                  : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Available Only
          </button>
        </div>
      </div>

      {/* Rooms list */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-3">
          {filteredRooms.length === 0 ? (
            <div className={`p-6 text-center rounded-lg ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-slate-50 border border-slate-200'}`}>
              <AlertCircle className="w-10 h-10 mx-auto opacity-30 mb-2" />
              <p className="text-sm opacity-60 mb-3">No rooms available</p>
              <button
                onClick={handleCreateNewRoom}
                className={`px-3 py-2 rounded-lg text-[12px] inline-flex items-center gap-1.5 ${
                  isDark 
                    ? 'bg-white text-black hover:bg-slate-100' 
                    : 'bg-black text-white hover:bg-slate-800'
                }`}
              >
                <Plus className="w-4 h-4" />
                Create First Room
              </button>
            </div>
          ) : (
            filteredRooms.map(room => {
              const isFull = room.participantCount >= room.maxParticipants;
              const timeLeft = getTimeRemaining(room.expiresAt);
              const isExpiringSoon = timeLeft.includes('h left') && !timeLeft.includes('d');

              return (
                <button
                  key={room.id}
                  onClick={() => handleJoinRoom(room)}
                  className={`p-3 rounded-lg border text-left transition-all hover:shadow-md ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Room name and status */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h3 className="text-[13px] font-medium">{room.name}</h3>
                        {isFull && (
                          <Eye className={`w-3 h-3 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`} title="View Only Mode" />
                        )}
                      </div>
                      <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {room.description}
                        {isFull && ' (View only)'}
                      </p>
                    </div>
                    {isFull && (
                      <Badge variant="secondary" className="text-[9px] h-4 px-1.5 ml-2 bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                        Full
                      </Badge>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {room.tags.map(tag => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-[9px] h-4 px-1.5"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 text-[10px]">
                    <div className={`flex items-center gap-1 ${getOccupancyColor(room.participantCount, room.maxParticipants)}`}>
                      <Users className="w-3 h-3" />
                      <span>{room.participantCount}/{room.maxParticipants}</span>
                    </div>
                    <div className={`flex items-center gap-1 ${
                      isExpiringSoon ? 'text-yellow-500' : isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      <Clock className="w-3 h-3" />
                      <span>{timeLeft}</span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}