/**
 * WebSocket Context for Gorilla WebSocket
 * Provides a single WebSocket connection for the entire app lifetime
 * with persistent reconnection and comprehensive error handling
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { storage } from '../utils/storage';
import { toast } from 'sonner@2.0.3';
import { ReconnectDialog } from '../components/websocket/ReconnectDialog';
import { ConnectionErrorDialog } from '../components/websocket/ConnectionErrorDialog';
import { WS_BASE_URL } from '../config/api';

// ======================
// TYPES
// ======================

export interface ChatMessage {
  id: string; // Changed from number to string to match backend
  roomId: string;
  authorId: string; // Changed from userId: number
  author?: {
    id: string;
    username: string;
    avatar?: string;
  };
  content: string;
  createdAt: string; // Changed from timestamp
  imageUrl?: string;
  gifUrl?: string;
  replyTo?: string; // Changed from number to string
  type?: string;
}

export interface WebSocketContextType {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  currentRoom: string | null;
  isSyncing: boolean;
  error: string | null;
  reconnectAttempts: number;
  showReconnectDialog: boolean;

  // Messages
  messages: ChatMessage[];
  
  // Actions
  connect: (roomId: string) => Promise<void>;
  disconnect: () => void;
  sendMessage: (content: string, options?: {
    imageUrl?: string;
    gifUrl?: string;
    replyTo?: number;
  }) => boolean;
  joinRoom: (roomId: string) => void;
  clearError: () => void;
  dismissReconnectDialog: () => void;
  forceReconnect: () => void;
}

// ======================
// CONTEXT
// ======================

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

// ======================
// PROVIDER
// ======================

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [showReconnectDialog, setShowReconnectDialog] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pendingMessagesRef = useRef<ChatMessage[]>([]);
  const shouldReconnectRef = useRef(true); // Always try to reconnect
  const targetRoomRef = useRef<string | null>(null);
  const lastErrorShownRef = useRef<string | null>(null);
  const reconnectDelayBase = 1000;
  const maxReconnectDelay = 30000; // Max 30 seconds between reconnects

  // ======================
  // CONNECTION MANAGEMENT
  // ======================

  const disconnect = useCallback(() => {
    console.log('[WebSocket] 🔌 Manual disconnect requested');
    
    // Disable auto-reconnect for manual disconnect
    shouldReconnectRef.current = false;
    
    // Clear reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    // Stop heartbeat
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }

    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setIsConnected(false);
    setIsConnecting(false);
    setCurrentRoom(null);
    setMessages([]);
    setIsSyncing(false);
    setReconnectAttempts(0);
    reconnectAttemptsRef.current = 0;
    targetRoomRef.current = null;
  }, []);

  const connect = useCallback(async (roomId: string): Promise<void> => {
    if (isConnecting) {
      console.log('[WebSocket] ⏳ Already connecting...');
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        setIsConnecting(true);
        setError(null);
        
        // Store target room for reconnection
        targetRoomRef.current = roomId;
        shouldReconnectRef.current = true;

        const token = storage.getAccessToken();
        if (!token) {
          const errorMsg = 'No authentication token found';
          console.error('[WebSocket] ❌', errorMsg);
          setError(errorMsg);
          setIsConnecting(false);
          toast.error('Authentication required. Please log in again.');
          reject(new Error(errorMsg));
          return;
        }

        // Clear any existing reconnect timeout
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }

        // Connect with token and room
        const wsUrl = `${WS_BASE_URL}?token=${encodeURIComponent(token)}&room=${encodeURIComponent(roomId)}`;
        console.log('[WebSocket] 🔌 Connecting to:', wsUrl);

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        // Connection opened
        ws.onopen = () => {
          console.log('[WebSocket] ✅ Connected to room:', roomId);
          setIsConnected(true);
          setIsConnecting(false);
          setCurrentRoom(roomId);
          reconnectAttemptsRef.current = 0;
          setReconnectAttempts(0);
          setShowReconnectDialog(false);

          // Show success toast only after reconnection
          if (reconnectAttemptsRef.current > 0) {
            toast.success('Reconnected successfully!');
          }

          // Start heartbeat
          startHeartbeat();

          // Join room and sync messages
          sendWS({ type: 'join', roomId });
          syncMessages(roomId);

          resolve();
        };

        // Message received
        ws.onmessage = (event) => {
          handleMessage(event.data);
        };

        // Connection error
        ws.onerror = (event) => {
          console.error('[WebSocket] ❌ Connection error:', event);
          const errorMsg = 'WebSocket connection error';
          setError(errorMsg);
          setIsConnecting(false);
          
          // Only show error toast if not already reconnecting
          if (reconnectAttemptsRef.current === 0 && lastErrorShownRef.current !== errorMsg) {
            toast.error(errorMsg);
            lastErrorShownRef.current = errorMsg;
          }
          
          reject(new Error(errorMsg));
        };

        // Connection closed
        ws.onclose = (event) => {
          console.log('[WebSocket] 🔌 Connection closed:', event.code, event.reason);
          setIsConnected(false);
          setIsConnecting(false);
          
          if (heartbeatIntervalRef.current) {
            clearInterval(heartbeatIntervalRef.current);
            heartbeatIntervalRef.current = null;
          }

          // Only attempt reconnect if not manually closed and should reconnect
          if (event.code !== 1000 && shouldReconnectRef.current) {
            attemptReconnect(roomId);
          }
        };

      } catch (err: any) {
        console.error('[WebSocket] ❌ Connection failed:', err);
        const errorMsg = err.message || 'Failed to connect';
        setError(errorMsg);
        setIsConnecting(false);
        
        if (lastErrorShownRef.current !== errorMsg) {
          toast.error(errorMsg);
          lastErrorShownRef.current = errorMsg;
        }
        
        reject(err);
      }
    });
  }, [isConnecting]);

  // ======================
  // MESSAGING
  // ======================

  const sendWS = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      console.log('[WebSocket] Sent:', data.type);
    } else {
      console.warn('[WebSocket] Cannot send, not connected');
    }
  }, []);

  const sendMessage = useCallback((content: string, options?: {
    imageUrl?: string;
    gifUrl?: string;
    replyTo?: number;
  }): boolean => {
    if (!currentRoom) {
      console.warn('[WebSocket] No room joined');
      setError('Not connected to a room');
      return false;
    }

    if (isSyncing) {
      console.warn('[WebSocket] Cannot send message while syncing');
      setError('Syncing messages, please wait');
      return false;
    }

    if (!isConnected) {
      console.warn('[WebSocket] Not connected');
      setError('Not connected to server');
      return false;
    }

    // Match backend format: { type: 'chat', payload: { message: {...} } }
    sendWS({
      type: 'chat',
      payload: {
        message: {
          content,
          replyTo: options?.replyTo?.toString() || '',
          gifUrl: options?.gifUrl || ''
        }
      }
    });

    return true;
  }, [currentRoom, isSyncing, isConnected, sendWS]);

  const joinRoom = useCallback((roomId: string) => {
    if (currentRoom !== roomId) {
      console.log('[WebSocket] Switching to room:', roomId);
      setCurrentRoom(roomId);
      setMessages([]);
      sendWS({ type: 'join', roomId });
      syncMessages(roomId);
    }
  }, [currentRoom, sendWS]);

  const syncMessages = useCallback((roomId: string) => {
    setIsSyncing(true);
    setMessages([]);
    pendingMessagesRef.current = [];
    sendWS({ type: 'sync', roomId });
    console.log('[WebSocket] Syncing messages for room:', roomId);
  }, [sendWS]);

  // ======================
  // MESSAGE HANDLING
  // ======================

  const handleMessage = useCallback((data: string) => {
    try {
      const parsed = JSON.parse(data);
      console.log('[WebSocket] Received:', parsed.type);

      switch (parsed.type) {
        case 'chat':
          // Backend sends: { type: 'chat', payload: { message: {...} } }
          const chatMsg = parsed.payload?.message || parsed.message || parsed;
          handleChatMessage(chatMsg);
          break;

        case 'history':
          // Backend sends message history on join
          console.log('[WebSocket] Received history:', parsed.payload?.messages?.length || 0);
          const historyMessages = parsed.payload?.messages || [];
          setMessages(sortMessages(historyMessages));
          setIsSyncing(false);
          break;

        case 'user_joined':
          console.log('[WebSocket] User joined:', parsed.payload?.user?.username);
          break;

        case 'message':
          handleChatMessage(parsed.message || parsed);
          break;

        case 'sync_start':
          console.log('[WebSocket] Sync started');
          setIsSyncing(true);
          setMessages([]);
          pendingMessagesRef.current = [];
          break;

        case 'sync_messages':
          console.log('[WebSocket] Received sync messages:', parsed.messages?.length || 0);
          const syncedMessages = parsed.messages || [];
          setMessages(sortMessages(syncedMessages));
          break;

        case 'sync_complete':
          console.log('[WebSocket] Sync complete');
          // Add any pending messages that arrived during sync
          if (pendingMessagesRef.current.length > 0) {
            setMessages(prev => sortMessages([...prev, ...pendingMessagesRef.current]));
            pendingMessagesRef.current = [];
          }
          setIsSyncing(false);
          break;

        case 'error':
          console.error('[WebSocket] ❌ Server error:', parsed.error);
          const serverError = parsed.error || 'Server error';
          setError(serverError);
          toast.error(`Server error: ${serverError}`);
          break;

        case 'pong':
          // Heartbeat response
          break;

        case 'joined':
          console.log('[WebSocket] Successfully joined room:', parsed.roomId);
          break;

        default:
          console.warn('[WebSocket] Unknown message type:', parsed.type);
      }
    } catch (err) {
      console.error('[WebSocket] Failed to parse message:', err);
    }
  }, []);

  const handleChatMessage = useCallback((message: ChatMessage) => {
    if (!message || !message.id) {
      console.warn('[WebSocket] Invalid message:', message);
      return;
    }

    // If syncing, queue the message
    if (isSyncing) {
      console.log('[WebSocket] Queuing message during sync:', message.id);
      pendingMessagesRef.current.push(message);
      return;
    }

    // Add to messages and sort
    setMessages(prev => {
      // Check if message already exists
      if (prev.some(m => m.id === message.id)) {
        return prev;
      }
      return sortMessages([...prev, message]);
    });
  }, [isSyncing]);

  // ======================
  // UTILITIES
  // ======================

  const sortMessages = (msgs: ChatMessage[]): ChatMessage[] => {
    return [...msgs].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      
      // Sort by timestamp first
      if (timeA !== timeB) {
        return timeA - timeB;
      }
      
      // If timestamps are equal, sort by ID
      return a.id.localeCompare(b.id);
    });
  };

  const startHeartbeat = () => {
    heartbeatIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        sendWS({ type: 'ping' });
      }
    }, 30000); // 30 seconds
  };

  const attemptReconnect = (roomId: string) => {
    // PERSISTENT RECONNECTION - Never gives up!
    reconnectAttemptsRef.current++;
    setReconnectAttempts(reconnectAttemptsRef.current);
    
    // Calculate delay with exponential backoff, capped at maxReconnectDelay
    const delay = Math.min(
      reconnectDelayBase * Math.pow(2, Math.min(reconnectAttemptsRef.current - 1, 5)),
      maxReconnectDelay
    );

    console.log(`[WebSocket] 🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current})`);

    // Show toast notification based on attempt count
    if (reconnectAttemptsRef.current === 1) {
      toast.warning('Connection lost. Reconnecting...');
    } else if (reconnectAttemptsRef.current === 5) {
      toast.error('Having trouble reconnecting. Still trying...');
    } else if (reconnectAttemptsRef.current === 10) {
      // Show dialog after 10 attempts
      setShowReconnectDialog(true);
      toast.error('Connection issues persist. Consider refreshing the page.');
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      if (!shouldReconnectRef.current) {
        console.log('[WebSocket] 🛑 Reconnection cancelled');
        return;
      }

      console.log('[WebSocket] 🔄 Attempting reconnection...');
      
      connect(roomId).catch(err => {
        console.error('[WebSocket] ❌ Reconnect failed:', err);
        
        // Continue trying - NEVER GIVE UP!
        if (shouldReconnectRef.current) {
          attemptReconnect(roomId);
        }
      });
    }, delay);
  };

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const dismissReconnectDialog = useCallback(() => {
    setShowReconnectDialog(false);
  }, []);

  const forceReconnect = useCallback(() => {
    if (targetRoomRef.current) {
      connect(targetRoomRef.current).catch(err => {
        console.error('[WebSocket] Reconnect failed:', err);
        setError('Connection lost. Please refresh the page.');
        setShowReconnectDialog(true);
      });
    }
  }, [connect]);

  // ======================
  // CLEANUP
  // ======================

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  // ======================
  // CONTEXT VALUE
  // ======================

  const value: WebSocketContextType = {
    isConnected,
    isConnecting,
    currentRoom,
    isSyncing,
    error,
    messages,
    reconnectAttempts,
    showReconnectDialog,
    connect,
    disconnect,
    sendMessage,
    joinRoom,
    clearError,
    dismissReconnectDialog,
    forceReconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
      
      {/* Reconnection Dialog */}
      <ReconnectDialog
        open={showReconnectDialog}
        reconnectAttempts={reconnectAttempts}
        onDismiss={dismissReconnectDialog}
        onRetry={forceReconnect}
      />
    </WebSocketContext.Provider>
  );
}

// ======================
// HOOK
// ======================

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}

// ======================
// UTILITY HOOKS
// ======================

/**
 * Hook to automatically connect to a room
 */
export function useWebSocketRoom(roomId: string) {
  const ws = useWebSocket();

  useEffect(() => {
    if (roomId && !ws.isConnected && !ws.isConnecting) {
      ws.connect(roomId);
    } else if (roomId && ws.isConnected && ws.currentRoom !== roomId) {
      ws.joinRoom(roomId);
    }
  }, [roomId, ws]);

  return ws;
}

/**
 * Hook to get messages for current room
 */
export function useWebSocketMessages(): ChatMessage[] {
  const { messages } = useWebSocket();
  return messages;
}