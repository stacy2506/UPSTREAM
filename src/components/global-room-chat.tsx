/**
 * Global Room Chat View
 * Displays a global chatroom with the same UI as the regular chat
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Send, ChevronDown, Users, Clock, X, Reply, ImageIcon as ImageIconLucide, ChevronLeft, ChevronRight, Loader2, Wifi, WifiOff } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useWebSocket } from '../contexts/WebSocketContext';
import { storage } from '../utils/storage';
import { GlobalRoom } from '../types/global-room';
import { DUMMY_GLOBAL_ROOMS } from '../data/dummy-global-rooms';
import ChatMessageList from './chat/ChatMessageList';
import GifPicker from './gif-picker';
import UserProfileModal from './user-profile-modal';
import { toast } from 'sonner@2.0.3';

export default function GlobalRoomChat() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const user = storage.getUser();
  const username = user?.username || 'User';
  const { isDark } = useTheme();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // WebSocket connection
  const { 
    isConnected, 
    isConnecting, 
    messages: wsMessages, 
    sendMessage: wsSendMessage, 
    connect,
    error: wsError,
    isSyncing 
  } = useWebSocket();
  
  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [isResizing, setIsResizing] = useState(false);
  const resizeStartX = useRef(0);
  const resizeStartWidth = useRef(0);

  const [room, setRoom] = useState<GlobalRoom | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [rateLimitWarning, setRateLimitWarning] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState(0);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [selectedUserProfile, setSelectedUserProfile] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);
  
  // Connect to WebSocket when room loads
  useEffect(() => {
    if (roomId && !isConnected && !isConnecting) {
      console.log('[GlobalRoomChat] Connecting to room:', roomId);
      connect(roomId).catch(err => {
        console.error('[GlobalRoomChat] Connection failed:', err);
        toast.error('Failed to connect to chat. Please check your connection.', {
          duration: 5000,
          action: {
            label: 'Retry',
            onClick: () => connect(roomId),
          },
        });
      });
    }
  }, [roomId, isConnected, isConnecting, connect]);

  // Show error toast when WebSocket error occurs
  useEffect(() => {
    if (wsError) {
      toast.error(`Connection error: ${wsError}`, {
        duration: 5000,
      });
    }
  }, [wsError]);

  // Load room data
  useEffect(() => {
    const globalRoom = DUMMY_GLOBAL_ROOMS.find(r => r.id === roomId);
    if (!globalRoom) {
      toast.error('Room not found');
      navigate('/rooms');
      return;
    }
    setRoom(globalRoom);
  }, [roomId, navigate]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [chatMessage]);

  // Auto-scroll to bottom only for initial load and new messages
  useEffect(() => {
    if (isInitialLoad.current && wsMessages.length > 0) {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'auto' });
        isInitialLoad.current = false;
      }, 100);
    }
  }, [wsMessages]);

  // Track scroll position
  useEffect(() => {
    const chatContainer = scrollContainerRef.current;
    if (!chatContainer) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      setShowScrollBottom(!isNearBottom);
    };

    chatContainer.addEventListener('scroll', handleScroll);
    return () => chatContainer.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle sidebar resizing
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - resizeStartX.current;
      const newWidth = Math.max(180, Math.min(400, resizeStartWidth.current + delta));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    resizeStartX.current = e.clientX;
    resizeStartWidth.current = sidebarWidth;
    setIsResizing(true);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if connected
    if (!isConnected) {
      toast.error('Not connected to chat. Please wait...');
      return;
    }
    
    // Check if room is full (view-only mode)
    if (room && room.participantCount >= room.maxParticipants) {
      toast.error('This room is full. You are in view-only mode.');
      return;
    }
    
    const currentTime = Date.now();
    if (currentTime - lastMessageTime < 3000) {
      setRateLimitWarning(true);
      setTimeout(() => setRateLimitWarning(false), 2000);
      return;
    }

    if (chatMessage.trim()) {
      // Use WebSocket sendMessage
      const success = wsSendMessage(chatMessage.trim(), {
        replyTo: replyingTo?.id,
      });

      if (success) {
        setChatMessage('');
        setReplyingTo(null);
        setLastMessageTime(currentTime);
        scrollToBottom();
      } else {
        toast.error('Failed to send message. Please try again.');
      }
    }
  };

  const handleGifSelect = (gifUrl: string) => {
    // Check if connected
    if (!isConnected) {
      toast.error('Not connected to chat. Please wait...');
      setShowGifPicker(false);
      return;
    }
    
    // Check if room is full (view-only mode)
    if (room && room.participantCount >= room.maxParticipants) {
      toast.error('This room is full. You are in view-only mode.');
      setShowGifPicker(false);
      return;
    }
    
    // Use WebSocket sendMessage with GIF
    const success = wsSendMessage(gifUrl, {
      gifUrl,
      replyTo: replyingTo?.id,
    });

    if (success) {
      setShowGifPicker(false);
      setReplyingTo(null);
      scrollToBottom();
    } else {
      toast.error('Failed to send GIF. Please try again.');
    }
  };

  const handleReply = (message: any) => {
    if (room && room.participantCount >= room.maxParticipants) {
      toast.error('This room is full. You are in view-only mode.');
      return;
    }
    setReplyingTo(message);
    textareaRef.current?.focus();
  };

  const handleMention = (mentionUsername: string) => {
    setChatMessage((prev) => `${prev}@${mentionUsername} `);
    textareaRef.current?.focus();
  };

  const isGifUrl = (text: string) => {
    return text.includes('giphy.com') || text.includes('tenor.com') || text.match(/\.(gif|webp)\?/i) !== null;
  };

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

  // Convert WebSocket messages to display format
  const displayMessages = wsMessages.map(msg => ({
    id: msg.id,
    roomId: msg.roomId,
    username: msg.author?.username || 'Unknown',
    text: msg.content,
    timestamp: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    gifUrl: msg.gifUrl,
    imageUrl: msg.imageUrl,
    replyTo: msg.replyTo ? {
      id: msg.replyTo,
      username: wsMessages.find(m => m.id === msg.replyTo)?.author?.username || 'Unknown',
      text: wsMessages.find(m => m.id === msg.replyTo)?.content || '',
      gifUrl: wsMessages.find(m => m.id === msg.replyTo)?.gifUrl,
      imageUrl: wsMessages.find(m => m.id === msg.replyTo)?.imageUrl,
    } : undefined,
  }));

  if (!room) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className={`flex flex-col h-screen overflow-hidden ${isDark ? 'bg-black text-white' : 'bg-white text-slate-900'}`}>
      {/* Fixed Header - Below Main Navbar */}
      <header className={`fixed top-14 left-0 right-0 z-20 border-b ${isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)} // Go to previous route
              className={`p-1.5 rounded-lg transition-colors ${
                isDark 
                  ? 'hover:bg-slate-800 text-slate-300' 
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-1.5">
                {/* Connection Status Indicator */}
                {isConnected ? (
                  <div className="w-2 h-2 rounded-full bg-green-500" title="Connected" />
                ) : isConnecting ? (
                  <Loader2 className="w-3 h-3 animate-spin text-yellow-500" title="Connecting..." />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-red-500" title="Disconnected" />
                )}
                <span className="text-sm">{room.name}</span>
              </div>
              <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {isConnected ? room.description : isConnecting ? 'Connecting...' : 'Disconnected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className={`flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <Users className="w-3.5 h-3.5" />
              <span>{room.participantCount}/{room.maxParticipants}</span>
            </div>
            <div className={`flex items-center gap-1.5 ${
              getTimeRemaining(room.expiresAt).includes('h left') && !getTimeRemaining(room.expiresAt).includes('d')
                ? 'text-yellow-500'
                : isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{getTimeRemaining(room.expiresAt)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area - Account for top navbar (56px) + header (52px) = 108px */}
      <div className="flex flex-1 overflow-hidden pt-[108px]">
        {/* Left Sidebar - Available Rooms List (Collapsible & Resizable) */}
        {!sidebarCollapsed && (
          <aside 
            style={{ width: `${sidebarWidth}px` }}
            className={`hidden md:flex flex-col border-r flex-shrink-0 overflow-y-auto relative ${
              isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
            }`}
          >
            <div className="p-3 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between mb-2 px-2">
                <h3 className={`text-[11px] uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Available Rooms
                </h3>
                <button
                  onClick={() => setSidebarCollapsed(true)}
                  className={`p-1 rounded transition-colors ${
                    isDark 
                      ? 'hover:bg-neutral-800 text-neutral-400' 
                      : 'hover:bg-neutral-200 text-neutral-600'
                  }`}
                  title="Collapse sidebar"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5">
                {DUMMY_GLOBAL_ROOMS.filter(r => r.isActive).map(r => {
                  const isCurrentRoom = r.id === roomId;
                  const isFull = r.participantCount >= r.maxParticipants;
                  
                  return (
                    <button
                      key={r.id}
                      onClick={() => !isFull && navigate(`/global-room/${r.id}`)}
                      disabled={isFull}
                      className={`w-full p-2 rounded-lg text-left transition-all text-[11px] ${
                        isCurrentRoom
                          ? isDark
                            ? 'bg-neutral-800 border border-neutral-700'
                            : 'bg-white border border-neutral-300'
                          : isDark
                            ? 'hover:bg-neutral-800 border border-transparent'
                            : 'hover:bg-white border border-transparent'
                      } ${isFull ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <span className="font-medium line-clamp-1">{r.name}</span>
                        {isFull && (
                          <span className="text-[8px] text-red-500 shrink-0">FULL</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[9px]">
                        <div className={`flex items-center gap-0.5 ${
                          isDark ? 'text-neutral-500' : 'text-neutral-400'
                        }`}>
                          <Users className="w-2.5 h-2.5" />
                          <span>{r.participantCount}/{r.maxParticipants}</span>
                        </div>
                        <div className={`flex items-center gap-0.5 ${
                          getTimeRemaining(r.expiresAt).includes('h left') && !getTimeRemaining(r.expiresAt).includes('d')
                            ? 'text-yellow-500'
                            : isDark ? 'text-neutral-500' : 'text-neutral-400'
                        }`}>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{getTimeRemaining(r.expiresAt)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* Resize Handle */}
            <div
              onMouseDown={startResize}
              className={`absolute top-0 right-0 w-1 h-full cursor-col-resize group ${
                isDark ? 'hover:bg-neutral-700' : 'hover:bg-neutral-300'
              }`}
              style={{ cursor: 'col-resize' }}
            >
              <div className={`absolute inset-y-0 right-0 w-1 transition-colors ${
                isResizing 
                  ? isDark ? 'bg-neutral-600' : 'bg-neutral-400'
                  : isDark ? 'group-hover:bg-neutral-700' : 'group-hover:bg-neutral-300'
              }`} />
            </div>
          </aside>
        )}

        {/* Collapsed Sidebar Toggle */}
        {sidebarCollapsed && (
          <button
            onClick={() => setSidebarCollapsed(false)}
            className={`hidden md:flex items-center justify-center w-8 flex-shrink-0 border-r ${
              isDark 
                ? 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800 text-neutral-400' 
                : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-600'
            } transition-colors`}
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Chat Area - Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Chat Messages */}
          <div 
            id="global-chat-messages"
            className={`flex-1 overflow-y-auto px-4 md:px-8 lg:px-12 py-3 ${
              isDark ? 'bg-black' : 'bg-slate-50'
            }`}
            ref={scrollContainerRef}
          >
            {/* Syncing Indicator */}
            {isSyncing && (
              <div className={`flex items-center justify-center py-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                <span className="text-xs">Loading chat history...</span>
              </div>
            )}
            
            {displayMessages.length === 0 && !isSyncing ? (
              <div className={`text-center py-20 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                <div className="relative inline-block">
                  <MessageSquare className="w-20 h-20 mx-auto mb-4 opacity-20" />
                  <div className={`absolute inset-0 w-20 h-20 mx-auto rounded-full blur-xl ${
                    isDark ? 'bg-slate-700' : 'bg-slate-300'
                  } opacity-20`} />
                </div>
                <p className="text-sm">No messages yet. Start the conversation!</p>
                <p className="text-xs mt-2 opacity-60">Be the first to say hi 👋</p>
              </div>
            ) : displayMessages.length > 0 ? (
              <div className="space-y-1">
                <ChatMessageList
                  messages={displayMessages}
                  username={username}
                  onReply={handleReply}
                  onMention={handleMention}
                  onUserClick={(username) => setSelectedUserProfile(username)}
                  onImageClick={setLightboxImage}
                  isGifUrl={isGifUrl}
                />
                <div ref={chatEndRef} />
              </div>
            ) : null}
          </div>

          {/* Scroll to bottom button */}
          {showScrollBottom && (
            <button
              onClick={scrollToBottom}
              className={`fixed bottom-24 right-8 p-3 rounded-full shadow-lg transition-all hover:scale-110 ${
                isDark ? 'bg-white text-black' : 'bg-black text-white'
              }`}
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          )}

          {/* Chat Input - Fixed at bottom */}
          <div className={`flex-shrink-0 border-t ${
            isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
          }`}>
            {rateLimitWarning && (
              <div className={`px-4 md:px-8 lg:px-12 py-2 text-xs flex items-center gap-2 ${
                isDark ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'
              }`}>
                <span>⚠️</span>
                <span>Please wait a few seconds between messages</span>
              </div>
            )}
            
            {replyingTo && (
              <div className={`px-4 md:px-8 lg:px-12 py-3 border-b ${
                isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-start gap-3">
                  {/* Vertical accent line like WhatsApp */}
                  <div className={`w-1 rounded-full self-stretch ${
                    isDark ? 'bg-slate-600' : 'bg-slate-400'
                  }`} />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Reply className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className={`text-xs font-medium ${
                        isDark ? 'text-white' : 'text-black'
                      }`}>
                        {replyingTo.username}
                      </span>
                    </div>
                    
                    {/* Show GIF preview if replying to a GIF */}
                    {(replyingTo.gifUrl || isGifUrl(replyingTo.text)) ? (
                      <img 
                        src={replyingTo.gifUrl || replyingTo.text} 
                        alt="GIF"
                        className={`max-w-[80px] max-h-[60px] h-auto rounded border object-cover ${
                          isDark ? 'border-slate-700' : 'border-slate-300'
                        }`}
                      />
                    ) : replyingTo.imageUrl ? (
                      <img 
                        src={replyingTo.imageUrl} 
                        alt="Image"
                        className={`max-w-[80px] max-h-[60px] h-auto rounded border object-cover ${
                          isDark ? 'border-slate-700' : 'border-slate-300'
                        }`}
                      />
                    ) : (
                      <p className={`text-xs line-clamp-2 ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}>
                        {replyingTo.text}
                      </p>
                    )}
                  </div>
                  
                  <button
                    onClick={() => setReplyingTo(null)}
                    className={`p-1 rounded-full transition-colors flex-shrink-0 ${
                      isDark 
                        ? 'hover:bg-slate-800 text-slate-400 hover:text-white' 
                        : 'hover:bg-slate-200 text-slate-500 hover:text-black'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="px-4 md:px-8 lg:px-12 py-3 relative">
              {showGifPicker && (
                <div className="absolute bottom-full left-4 md:left-8 lg:left-12 mb-2 z-10">
                  <GifPicker
                    onSelect={handleGifSelect}
                    onClose={() => setShowGifPicker(false)}
                  />
                </div>
              )}
              
              <form onSubmit={handleSendMessage}>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGifPicker(!showGifPicker)}
                    className={`p-2.5 rounded-lg transition-all flex-shrink-0 ${
                      showGifPicker
                        ? isDark
                          ? 'bg-white text-black'
                          : 'bg-black text-white'
                        : isDark 
                          ? 'hover:bg-slate-900 text-slate-400 hover:text-white' 
                          : 'hover:bg-slate-100 text-slate-600 hover:text-black'
                    }`}
                    title="Add GIF"
                  >
                    <ImageIconLucide className="w-5 h-5" />
                  </button>

                  <div className="flex-1 relative">
                    <textarea
                      ref={textareaRef}
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      placeholder="Type a message..."
                      rows={1}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm resize-none transition-all max-h-[120px] ${
                        isDark 
                          ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus:border-slate-600' 
                          : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-slate-400'
                      } focus:outline-none focus:ring-0`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e as any);
                        }
                      }}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={!chatMessage.trim()}
                    className={`p-2.5 rounded-lg transition-all flex-shrink-0 ${
                      chatMessage.trim()
                        ? isDark
                          ? 'bg-white text-black hover:bg-slate-100'
                          : 'bg-black text-white hover:bg-slate-800'
                        : isDark
                          ? 'bg-slate-900 text-slate-700 cursor-not-allowed'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    title="Send message"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* User Profile Modal */}
      {selectedUserProfile && (
        <UserProfileModal
          username={selectedUserProfile}
          onClose={() => setSelectedUserProfile(null)}
        />
      )}

      {/* Image Lightbox */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <img 
            src={lightboxImage} 
            alt="Full size" 
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}