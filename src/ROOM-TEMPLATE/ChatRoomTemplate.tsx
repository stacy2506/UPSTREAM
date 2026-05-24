/**
 * Chat Room Template Component
 * 
 * Use this template to create new STEM subject chatrooms.
 * Just copy this file and customize the roomId and metadata.
 * 
 * Example: Chemistry Room
 * 1. Copy this file to /components/rooms/chemistry-room-chat.tsx
 * 2. Update ROOM_ID to 'chemistry'
 * 3. Update ROOM_CONFIG with chemistry metadata
 * 4. Add route in App.tsx
 * 5. Done! 🎉
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Users, Wifi, WifiOff, Loader2, ArrowLeft, Settings } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useWebSocket } from '../../hooks/useWebSocket';
import ChatMessageList from '../chat/ChatMessageList';
import ChatInput from '../chat/ChatInput';
import { toast } from 'sonner@2.0.3';
import type { GlobalRoomMessage } from '../../types/global-room';

// ============================================================================
// CONFIGURATION - CUSTOMIZE THIS FOR EACH ROOM
// ============================================================================

const ROOM_CONFIG = {
  // Change this to match your room ID (e.g., 'chemistry', 'physics', etc.)
  id: 'computer-science',
  
  // Room metadata
  name: 'Computer Science',
  description: 'Discuss algorithms, data structures, programming, and CS theory',
  subject: 'CS',
  emoji: '💻',
  color: 'from-blue-500 to-cyan-500', // Tailwind gradient classes
  
  // Features
  features: {
    typing: true,
    presence: true,
    gifs: true,
    fileUpload: true,
  }
};

// ============================================================================
// COMPONENT
// ============================================================================

export default function ChatRoomTemplate() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useApp();
  const { theme } = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputMessage, setInputMessage] = useState('');

  // WebSocket connection
  const {
    messages,
    sendMessage,
    isConnected,
    isConnecting,
    onlineUsers,
    typingUsers,
    sendTyping,
    error: wsError,
  } = useWebSocket(ROOM_CONFIG.id);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Show connection errors
  useEffect(() => {
    if (wsError) {
      toast.error(`Connection Error: ${wsError}`);
    }
  }, [wsError]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
    }
  }, [isAuthenticated, navigate]);

  // Handle send message
  const handleSend = useCallback(async (content: string, replyTo?: string, gifUrl?: string) => {
    if (!content.trim() && !gifUrl) return;
    
    try {
      await sendMessage({
        content: content.trim(),
        replyTo,
        gifUrl,
      });
      
      setInputMessage('');
    } catch (error: any) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    }
  }, [sendMessage]);

  // Handle typing indicator
  const handleTyping = useCallback(() => {
    if (!user) return;
    sendTyping();
  }, [user, sendTyping]);

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Back Button & Title */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/room/${ROOM_CONFIG.id}`)}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ROOM_CONFIG.color} flex items-center justify-center text-xl`}>
                  {ROOM_CONFIG.emoji}
                </div>
                <div>
                  <h1 className="font-semibold text-lg">{ROOM_CONFIG.name}</h1>
                  <p className="text-sm text-muted-foreground">
                    {ROOM_CONFIG.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Connection Status & Users */}
            <div className="flex items-center gap-4">
              {/* Online Users */}
              {ROOM_CONFIG.features.presence && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{onlineUsers.length}</span>
                </div>
              )}

              {/* Connection Status */}
              <div className="flex items-center gap-2">
                {isConnecting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-yellow-500" />
                ) : isConnected ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
                <span className="text-sm text-muted-foreground">
                  {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-20">
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${ROOM_CONFIG.color} flex items-center justify-center text-4xl mb-4`}>
                {ROOM_CONFIG.emoji}
              </div>
              <h2 className="text-xl font-semibold mb-2">Welcome to {ROOM_CONFIG.name}!</h2>
              <p className="text-muted-foreground text-center max-w-md">
                {ROOM_CONFIG.description}. Start a conversation below!
              </p>
            </div>
          ) : (
            <ChatMessageList
              messages={messages}
              currentUserId={user.id}
              onReply={(messageId) => {
                // Handle reply - you can customize this
                console.log('Reply to:', messageId);
              }}
            />
          )}

          {/* Typing Indicators */}
          {ROOM_CONFIG.features.typing && typingUsers.length > 0 && (
            <div className="py-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse delay-75" />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse delay-150" />
                </div>
                <span>
                  {typingUsers.length === 1
                    ? `${typingUsers[0].username} is typing...`
                    : `${typingUsers.length} people are typing...`}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <ChatInput
            value={inputMessage}
            onChange={(value) => {
              setInputMessage(value);
              if (ROOM_CONFIG.features.typing) {
                handleTyping();
              }
            }}
            onSend={handleSend}
            placeholder={`Message ${ROOM_CONFIG.name}...`}
            disabled={!isConnected}
            enableGif={ROOM_CONFIG.features.gifs}
            enableFileUpload={ROOM_CONFIG.features.fileUpload}
          />
        </div>
      </div>

      {/* Disconnection Notice */}
      {!isConnected && !isConnecting && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-destructive text-destructive-foreground px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <WifiOff className="w-5 h-5" />
          <span className="font-medium">Disconnected from chat</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// USAGE INSTRUCTIONS
// ============================================================================

/**
 * HOW TO CREATE A NEW ROOM (e.g., Chemistry):
 * 
 * 1. Copy this file:
 *    cp ROOM-TEMPLATE/ChatRoomTemplate.tsx components/rooms/chemistry-room-chat.tsx
 * 
 * 2. Update ROOM_CONFIG:
 *    const ROOM_CONFIG = {
 *      id: 'chemistry',
 *      name: 'Chemistry',
 *      description: 'Discuss organic chemistry, reactions, and lab techniques',
 *      subject: 'CHEM',
 *      emoji: '🧪',
 *      color: 'from-green-500 to-emerald-500',
 *      features: { ... }
 *    };
 * 
 * 3. Rename the component:
 *    export default function ChemistryRoomChat() { ... }
 * 
 * 4. Add to App.tsx routes:
 *    <Route path="/room/chemistry/chat" element={<ChemistryRoomChat />} />
 * 
 * 5. Add to room navigation (room-view-new.tsx):
 *    <button onClick={() => navigate('/room/chemistry/chat')}>
 *      Join Chat
 *    </button>
 * 
 * 6. That's it! Your new chatroom is ready! 🎉
 * 
 * SUGGESTED ROOM CONFIGURATIONS:
 * 
 * Chemistry:
 * - emoji: 🧪
 * - color: 'from-green-500 to-emerald-500'
 * 
 * Physics:
 * - emoji: ⚛️
 * - color: 'from-purple-500 to-pink-500'
 * 
 * Mathematics:
 * - emoji: 📐
 * - color: 'from-orange-500 to-red-500'
 * 
 * Biology:
 * - emoji: 🧬
 * - color: 'from-teal-500 to-cyan-500'
 * 
 * Engineering:
 * - emoji: ⚙️
 * - color: 'from-gray-500 to-slate-500'
 */
