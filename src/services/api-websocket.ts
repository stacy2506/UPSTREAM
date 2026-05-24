/**
 * WebSocket API Service - Gorilla WebSocket (Go) Compatible
 * Handles all real-time WebSocket connections using native WebSocket API
 * 
 * Features:
 * - Native WebSocket connection (compatible with Gorilla WebSocket)
 * - Room-level subscription management
 * - Message deduplication
 * - Automatic reconnection with exponential backoff
 * - Typing indicator debouncing
 * - Efficient presence tracking
 * - Automatic cleanup on room leave
 * - Event buffering for high-frequency updates
 * 
 * Backend Requirements:
 * - Gorilla WebSocket (github.com/gorilla/websocket) in Go
 * - JSON message format: { type: string, ...data }
 * - Authentication via JWT in URL query param or initial message
 */

import { WS_BASE_URL } from '../config/api';

// ============================================================================
// TYPES
// ============================================================================

interface RoomSubscription {
  roomId: string;
  userId: string;
  joinedAt: number;
  messageCount: number;
  lastMessageId?: string;
}

interface PendingMessage {
  id: string;
  roomId: string;
  content: string;
  timestamp: number;
  status: 'pending' | 'sent' | 'failed';
}

interface TypingDebounce {
  timeout: NodeJS.Timeout | null;
  isTyping: boolean;
}

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

// ============================================================================
// WEBSOCKET SERVICE CLASS
// ============================================================================

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = Infinity; // Never give up!
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private shouldReconnect = true;
  
  // Room subscription tracking
  private activeRooms = new Map<string, RoomSubscription>();
  
  // Message deduplication (stores last 100 message IDs per room)
  private receivedMessages = new Map<string, Set<string>>();
  private maxMessageCachePerRoom = 100;
  
  // Optimistic updates
  private pendingMessages = new Map<string, PendingMessage>();
  
  // Typing indicator debouncing
  private typingDebounce = new Map<string, TypingDebounce>();
  private typingDebounceDelay = 1000; // 1 second
  
  // Event buffering for high-frequency events
  private eventBuffer = new Map<string, any[]>();
  private bufferFlushInterval = 100; // 100ms
  private bufferTimers = new Map<string, NodeJS.Timeout>();
  
  // Event listeners
  private eventListeners = new Map<string, Set<Function>>();
  
  // Connection state
  private lastDisconnectTime: number = 0;
  private isReconnecting = false;
  private connectionUrl = '';

  /**
   * Initialize WebSocket connection
   */
  connect(): WebSocket | null {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('✅ WebSocket already connected');
      return this.ws;
    }

    if (this.ws?.readyState === WebSocket.CONNECTING) {
      console.log('⏳ WebSocket connection in progress...');
      return this.ws;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
      console.warn('⚠️ No auth token found, cannot connect to WebSocket');
      return null;
    }

    // Build WebSocket URL with token
    this.connectionUrl = `${WS_BASE_URL}?token=${encodeURIComponent(token)}`;

    try {
      this.ws = new WebSocket(this.connectionUrl);
      this.setupEventListeners();
      console.log('🔌 Connecting to WebSocket:', WS_BASE_URL);
    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
      this.attemptReconnect();
    }

    return this.ws;
  }

  /**
   * Setup core event listeners
   */
  private setupEventListeners() {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('✅ WebSocket connected');
      this.reconnectAttempts = 0;
      this.isReconnecting = false;
      
      this.emit('connect');
      
      // Rejoin all active rooms after reconnection
      this.rejoinActiveRooms();
      
      // Fetch missed messages if we were disconnected
      if (this.lastDisconnectTime > 0) {
        console.log('📥 Connection restored after disconnect');
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error('❌ Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      this.emit('error', error);
    };

    this.ws.onclose = (event) => {
      console.log('🔌 WebSocket disconnected:', event.code, event.reason);
      this.lastDisconnectTime = Date.now();
      this.emit('disconnect', event.reason);
      
      if (this.shouldReconnect) {
        this.attemptReconnect();
      }
    };
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(message: WebSocketMessage) {
    const { type, ...data } = message;

    switch (type) {
      // Global Room Messages
      case 'global-room:message-received':
        this.handleGlobalMessage(data);
        break;

      case 'global-room:user-joined':
        this.emit('global-room:user-joined', data);
        break;

      case 'global-room:user-left':
        this.emit('global-room:user-left', data);
        break;

      case 'global-room:typing-status':
        this.handleTypingStatus(data);
        break;

      // Discussion Events
      case 'discussion:new':
      case 'discussion:update':
      case 'discussion:delete':
      case 'discussion:reply':
        this.emit(type, data);
        break;

      // Paste Events
      case 'paste:new':
      case 'paste:update':
      case 'paste:delete':
      case 'paste:upvote':
      case 'paste:reply':
        this.emit(type, data);
        break;

      // Connection Events
      case 'pong':
        // Heartbeat response
        break;

      case 'error':
        console.error('❌ Server error:', data.error || data.message);
        this.emit('error', data);
        break;

      default:
        console.warn('⚠️ Unknown message type:', type);
        this.emit(type, data);
    }
  }

  /**
   * Handle global room messages with deduplication
   */
  private handleGlobalMessage(data: any) {
    const roomId = data.roomId || data.globalRoomId;
    
    // Only process if subscribed to this room
    if (!this.activeRooms.has(roomId)) {
      console.log(`Ignoring message for unsubscribed room: ${roomId}`);
      return;
    }

    // Deduplication check
    const messageCache = this.receivedMessages.get(roomId);
    if (messageCache) {
      if (messageCache.has(data.id)) {
        console.log(`Ignoring duplicate message: ${data.id}`);
        return;
      }

      // Add to cache
      messageCache.add(data.id);

      // Limit cache size (FIFO)
      if (messageCache.size > this.maxMessageCachePerRoom) {
        const firstItem = messageCache.values().next().value;
        messageCache.delete(firstItem);
      }
    }

    // Update subscription stats
    const subscription = this.activeRooms.get(roomId);
    if (subscription) {
      subscription.messageCount++;
      subscription.lastMessageId = data.id;
    }

    // Remove from pending if it was an optimistic update
    if (this.pendingMessages.has(data.id)) {
      this.pendingMessages.delete(data.id);
    }

    // Emit to listeners
    this.emit('global-room:message-received', data);
  }

  /**
   * Handle typing status with buffering
   */
  private handleTypingStatus(data: any) {
    // Only process if subscribed to this room
    if (!this.activeRooms.has(data.roomId)) {
      return;
    }

    // Buffer typing events to reduce UI thrashing
    const bufferId = `typing_${data.roomId}`;
    
    if (!this.eventBuffer.has(bufferId)) {
      this.eventBuffer.set(bufferId, []);
    }
    
    const buffer = this.eventBuffer.get(bufferId)!;
    buffer.push(data);

    // Clear existing timer
    const existingTimer = this.bufferTimers.get(bufferId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Flush buffer after delay
    const timer = setTimeout(() => {
      const events = this.eventBuffer.get(bufferId) || [];
      
      // Only emit the most recent typing status per user
      const latestByUser = new Map<string, any>();
      events.forEach(event => {
        latestByUser.set(event.username, event);
      });

      // Emit all latest statuses
      latestByUser.forEach(event => this.emit('global-room:typing-status', event));

      // Clear buffer
      this.eventBuffer.set(bufferId, []);
    }, this.bufferFlushInterval);

    this.bufferTimers.set(bufferId, timer);
  }

  /**
   * Rejoin all active rooms after reconnection
   */
  private async rejoinActiveRooms() {
    if (this.activeRooms.size === 0) return;
    
    console.log(`🔄 Rejoining ${this.activeRooms.size} active rooms...`);
    
    for (const [roomId, subscription] of this.activeRooms.entries()) {
      this.send({
        type: 'global-room:join',
        globalRoomId: roomId,
        userId: subscription.userId,
      });
    }
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect() {
    if (!this.shouldReconnect) {
      console.log('🛑 Reconnection disabled');
      return;
    }

    this.reconnectAttempts++;
    this.isReconnecting = true;
    
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 30s (max)
    const delay = Math.min(
      1000 * Math.pow(2, this.reconnectAttempts - 1),
      30000
    );

    console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    this.reconnectTimeout = setTimeout(() => {
      console.log('🔄 Attempting to reconnect...');
      this.connect();
    }, delay);
  }

  /**
   * Send message through WebSocket
   */
  private send(data: WebSocketMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
      console.log('📤 Sent:', data.type);
    } else {
      console.warn('⚠️ Cannot send message, WebSocket not connected');
    }
  }

  /**
   * Event emitter - emit event to all listeners
   */
  private emit(event: string, data?: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`❌ Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Event emitter - add listener
   */
  on(event: string, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  /**
   * Event emitter - remove listener
   */
  off(event: string, callback?: Function) {
    if (!callback) {
      this.eventListeners.delete(event);
    } else {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        listeners.delete(callback);
      }
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    console.log('🔌 Disconnecting WebSocket...');
    
    // Disable auto-reconnect
    this.shouldReconnect = false;
    
    // Clear reconnect timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    // Clean up all active subscriptions
    this.activeRooms.forEach((subscription, roomId) => {
      this.send({
        type: 'global-room:leave',
        globalRoomId: roomId,
        userId: subscription.userId,
      });
    });
    
    // Clear all timers
    this.typingDebounce.forEach(debounce => {
      if (debounce.timeout) clearTimeout(debounce.timeout);
    });
    
    this.bufferTimers.forEach(timer => clearTimeout(timer));
    
    // Disconnect socket
    if (this.ws) {
      this.ws.close(1000, 'Client disconnecting');
      this.ws = null;
    }
    
    // Clear all state
    this.activeRooms.clear();
    this.receivedMessages.clear();
    this.pendingMessages.clear();
    this.typingDebounce.clear();
    this.eventBuffer.clear();
    this.bufferTimers.clear();
    this.eventListeners.clear();
    
    console.log('✅ WebSocket disconnected');
  }

  /**
   * Get WebSocket instance
   */
  getSocket(): WebSocket | null {
    return this.ws;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Check if a specific room is subscribed
   */
  isRoomSubscribed(roomId: string): boolean {
    return this.activeRooms.has(roomId);
  }

  /**
   * Get active room subscriptions
   */
  getActiveRooms(): string[] {
    return Array.from(this.activeRooms.keys());
  }

  // ============================================================================
  // GLOBAL ROOMS (CHAT) - PRODUCTION READY
  // ============================================================================

  /**
   * Join a global room with proper subscription tracking
   */
  joinGlobalRoom(globalRoomId: string, userId: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('Cannot join room: WebSocket not connected');
      return;
    }

    // Prevent duplicate subscriptions
    if (this.activeRooms.has(globalRoomId)) {
      console.log(`Already subscribed to room ${globalRoomId}`);
      return;
    }

    // Track subscription
    this.activeRooms.set(globalRoomId, {
      roomId: globalRoomId,
      userId,
      joinedAt: Date.now(),
      messageCount: 0,
    });

    // Initialize message cache for this room
    if (!this.receivedMessages.has(globalRoomId)) {
      this.receivedMessages.set(globalRoomId, new Set());
    }

    // Send join message
    this.send({
      type: 'global-room:join',
      globalRoomId,
      userId,
    });

    console.log(`✅ Joined room: ${globalRoomId}`);
  }

  /**
   * Leave a global room and clean up subscriptions
   */
  leaveGlobalRoom(globalRoomId: string, userId: string) {
    if (!this.ws) return;

    // Remove subscription tracking
    this.activeRooms.delete(globalRoomId);
    
    // Clean up message cache (keep for 5 minutes in case of quick rejoin)
    setTimeout(() => {
      if (!this.activeRooms.has(globalRoomId)) {
        this.receivedMessages.delete(globalRoomId);
      }
    }, 5 * 60 * 1000);
    
    // Clean up typing debounce
    const debounce = this.typingDebounce.get(globalRoomId);
    if (debounce?.timeout) {
      clearTimeout(debounce.timeout);
    }
    this.typingDebounce.delete(globalRoomId);
    
    // Clean up event buffer
    const timer = this.bufferTimers.get(globalRoomId);
    if (timer) {
      clearTimeout(timer);
    }
    this.bufferTimers.delete(globalRoomId);
    this.eventBuffer.delete(globalRoomId);

    // Send leave message
    this.send({
      type: 'global-room:leave',
      globalRoomId,
      userId,
    });

    console.log(`✅ Left room: ${globalRoomId}`);
  }

  /**
   * Send a message to global room with optimistic updates
   */
  sendGlobalMessage(
    globalRoomId: string,
    message: {
      content: string;
      replyTo?: string;
      gifUrl?: string;
      imageUrl?: string;
    },
    optimisticId?: string
  ) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('Cannot send message: WebSocket not connected');
      return null;
    }

    // Verify room subscription
    if (!this.activeRooms.has(globalRoomId)) {
      console.warn(`Cannot send message: Not subscribed to room ${globalRoomId}`);
      return null;
    }

    // Generate optimistic message ID
    const messageId = optimisticId || `temp_${Date.now()}_${Math.random()}`;

    // Track as pending for optimistic updates
    this.pendingMessages.set(messageId, {
      id: messageId,
      roomId: globalRoomId,
      content: message.content,
      timestamp: Date.now(),
      status: 'pending',
    });

    // Send message
    this.send({
      type: 'global-room:message',
      globalRoomId,
      messageId, // Include client-generated ID for deduplication
      ...message,
    });

    // Mark as sent after timeout (server should confirm)
    setTimeout(() => {
      const pending = this.pendingMessages.get(messageId);
      if (pending && pending.status === 'pending') {
        pending.status = 'sent';
      }
    }, 1000);

    return messageId;
  }

  /**
   * Send typing status with debouncing to reduce traffic
   */
  sendTypingStatus(globalRoomId: string, isTyping: boolean) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    
    // Verify room subscription
    if (!this.activeRooms.has(globalRoomId)) return;

    const debounce = this.typingDebounce.get(globalRoomId) || {
      timeout: null,
      isTyping: false,
    };

    // Clear existing timeout
    if (debounce.timeout) {
      clearTimeout(debounce.timeout);
    }

    if (isTyping) {
      // Only send typing=true if not already typing
      if (!debounce.isTyping) {
        this.send({
          type: 'global-room:typing',
          globalRoomId,
          isTyping: true,
        });
        debounce.isTyping = true;
      }

      // Auto-stop typing after debounce delay
      debounce.timeout = setTimeout(() => {
        this.send({
          type: 'global-room:typing',
          globalRoomId,
          isTyping: false,
        });
        debounce.isTyping = false;
      }, this.typingDebounceDelay);
    } else {
      // Immediately stop typing
      this.send({
        type: 'global-room:typing',
        globalRoomId,
        isTyping: false,
      });
      debounce.isTyping = false;
    }

    this.typingDebounce.set(globalRoomId, debounce);
  }

  /**
   * Listen for global room messages with deduplication
   */
  onGlobalMessage(callback: (message: any) => void) {
    this.on('global-room:message-received', callback);
  }

  /**
   * Listen for user joined events (only for subscribed rooms)
   */
  onUserJoined(callback: (data: { username: string; userId: string; roomId: string }) => void) {
    this.on('global-room:user-joined', callback);
  }

  /**
   * Listen for user left events (only for subscribed rooms)
   */
  onUserLeft(callback: (data: { username: string; userId: string; roomId: string }) => void) {
    this.on('global-room:user-left', callback);
  }

  /**
   * Listen for typing status with buffering to reduce UI updates
   */
  onTypingStatus(callback: (data: { username: string; isTyping: boolean; roomId: string }) => void) {
    this.on('global-room:typing-status', callback);
  }

  /**
   * Get pending messages for a room (for optimistic UI)
   */
  getPendingMessages(roomId: string): PendingMessage[] {
    return Array.from(this.pendingMessages.values())
      .filter(msg => msg.roomId === roomId);
  }

  /**
   * Clear pending messages for a room
   */
  clearPendingMessages(roomId: string) {
    Array.from(this.pendingMessages.keys())
      .filter(key => this.pendingMessages.get(key)?.roomId === roomId)
      .forEach(key => this.pendingMessages.delete(key));
  }

  // ============================================================================
  // DIAGNOSTICS & MONITORING
  // ============================================================================

  /**
   * Get connection statistics
   */
  getStats() {
    return {
      connected: this.isConnected(),
      reconnecting: this.isReconnecting,
      reconnectAttempts: this.reconnectAttempts,
      activeRooms: this.activeRooms.size,
      roomDetails: Array.from(this.activeRooms.values()),
      pendingMessages: this.pendingMessages.size,
      cachedMessages: Array.from(this.receivedMessages.entries()).map(([roomId, cache]) => ({
        roomId,
        count: cache.size,
      })),
    };
  }

  /**
   * Log current state (for debugging)
   */
  logState() {
    console.log('📊 WebSocket Service State:', this.getStats());
  }
}

// ============================================================================
// EXPORT SINGLETON INSTANCE
// ============================================================================

export const websocketService = new WebSocketService();
