/**
 * UPSTREAM WebSocket Service - MVP Ready
 * Real-time communication using go-socket.io
 */

import APP_CONFIG from '../config/app.config';
import { io, Socket } from 'socket.io-client';

// ============================================================================
// WEBSOCKET CLIENT
// ============================================================================

class WebSocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private isConnecting = false;

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<Socket> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve(this.socket);
        return;
      }

      if (this.isConnecting) {
        // Wait for existing connection attempt
        const checkInterval = setInterval(() => {
          if (this.socket?.connected) {
            clearInterval(checkInterval);
            resolve(this.socket);
          } else if (!this.isConnecting) {
            clearInterval(checkInterval);
            reject(new Error('Connection failed'));
          }
        }, 100);
        return;
      }

      this.isConnecting = true;
      const token = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);

      this.socket = io(APP_CONFIG.API.WS_URL, {
        auth: {
          token,
        },
        reconnection: false, // Handle reconnection manually
        timeout: APP_CONFIG.API.TIMEOUT.WEBSOCKET,
      });

      // Connection successful
      this.socket.on(APP_CONFIG.WEBSOCKET.EVENTS.CONNECT, () => {
        console.log('✅ WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.emit('connected');
        resolve(this.socket!);
      });

      // Connection error
      this.socket.on(APP_CONFIG.WEBSOCKET.EVENTS.ERROR, (error) => {
        console.error('❌ WebSocket error:', error);
        this.isConnecting = false;
        this.emit('error', error);
        reject(error);
      });

      // Disconnection
      this.socket.on(APP_CONFIG.WEBSOCKET.EVENTS.DISCONNECT, (reason) => {
        console.log('🔌 WebSocket disconnected:', reason);
        this.stopHeartbeat();
        this.emit('disconnected', reason);
        
        // Auto-reconnect on unexpected disconnect
        if (reason !== 'io client disconnect') {
          this.scheduleReconnect();
        }
      });

      // Setup event listeners
      this.setupEventListeners();
    });
  }

  /**
   * Setup all WebSocket event listeners
   */
  private setupEventListeners() {
    if (!this.socket) return;

    const events = APP_CONFIG.WEBSOCKET.EVENTS;

    // Chat events
    this.socket.on(events.CHAT_MESSAGE, (data) => this.emit('chat:message', data));
    this.socket.on(events.CHAT_USER_JOINED, (data) => this.emit('chat:user_joined', data));
    this.socket.on(events.CHAT_USER_LEFT, (data) => this.emit('chat:user_left', data));
    this.socket.on(events.CHAT_TYPING, (data) => this.emit('chat:typing', data));
    this.socket.on(events.CHAT_HISTORY, (data) => this.emit('chat:history', data));

    // Discussion events
    this.socket.on(events.DISCUSSION_NEW, (data) => this.emit('discussion:new', data));
    this.socket.on(events.DISCUSSION_REPLY, (data) => this.emit('discussion:reply', data));
    this.socket.on(events.DISCUSSION_UPDATE, (data) => this.emit('discussion:update', data));
    this.socket.on(events.DISCUSSION_DELETE, (data) => this.emit('discussion:delete', data));
    this.socket.on(events.DISCUSSION_VOTE, (data) => this.emit('discussion:vote', data));

    // Paste/Mindboard events
    this.socket.on(events.PASTE_NEW, (data) => this.emit('paste:new', data));
    this.socket.on(events.PASTE_ANSWER, (data) => this.emit('paste:answer', data));
    this.socket.on(events.PASTE_UPDATE, (data) => this.emit('paste:update', data));
    this.socket.on(events.PASTE_DELETE, (data) => this.emit('paste:delete', data));
    this.socket.on(events.PASTE_VOTE, (data) => this.emit('paste:vote', data));

    // Meme events
    this.socket.on(events.MEME_NEW, (data) => this.emit('meme:new', data));
    this.socket.on(events.MEME_VOTE, (data) => this.emit('meme:vote', data));
    this.socket.on(events.MEME_DELETE, (data) => this.emit('meme:delete', data));

    // System events
    this.socket.on(events.USER_ONLINE, (data) => this.emit('user:online', data));
    this.socket.on(events.USER_OFFLINE, (data) => this.emit('user:offline', data));
    this.socket.on(events.ROOM_STATS, (data) => this.emit('room:stats', data));
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    this.stopHeartbeat();
    
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    
    this.reconnectAttempts = 0;
    this.listeners.clear();
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect() {
    if (this.reconnectAttempts >= APP_CONFIG.WEBSOCKET.RECONNECT_ATTEMPTS) {
      console.error('❌ Max reconnection attempts reached');
      this.emit('reconnect_failed');
      return;
    }

    const delay = APP_CONFIG.WEBSOCKET.RECONNECT_INTERVAL * 
      Math.pow(APP_CONFIG.WEBSOCKET.RECONNECT_BACKOFF_MULTIPLIER, this.reconnectAttempts);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts++;
      console.log(`🔄 Reconnecting... (${this.reconnectAttempts}/${APP_CONFIG.WEBSOCKET.RECONNECT_ATTEMPTS})`);
      this.emit('reconnecting', this.reconnectAttempts);
      this.connect().catch(() => this.scheduleReconnect());
    }, delay);
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('ping');
      }
    }, APP_CONFIG.WEBSOCKET.HEARTBEAT_INTERVAL);
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Register event listener
   */
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  /**
   * Unregister event listener
   */
  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.delete(callback);
    }
  }

  /**
   * Emit event to registered listeners
   */
  private emit(event: string, ...args: any[]) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(...args));
    }
  }

  /**
   * Send event to server
   */
  send(event: string, data?: any): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('WebSocket not connected'));
        return;
      }

      this.socket.emit(event, data, (response: any) => {
        if (response?.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Get current socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }
}

// ============================================================================
// CHAT METHODS
// ============================================================================

export class ChatWebSocket {
  constructor(private client: WebSocketClient) {}

  /**
   * Join a chat room
   */
  async join(roomId: string): Promise<void> {
    await this.client.send(APP_CONFIG.WEBSOCKET.EVENTS.CHAT_JOIN, { roomId });
  }

  /**
   * Leave a chat room
   */
  async leave(roomId: string): Promise<void> {
    await this.client.send(APP_CONFIG.WEBSOCKET.EVENTS.CHAT_LEAVE, { roomId });
  }

  /**
   * Send a chat message
   */
  async sendMessage(roomId: string, data: {
    content: string;
    replyTo?: string;
    gifUrl?: string;
  }): Promise<void> {
    await this.client.send(APP_CONFIG.WEBSOCKET.EVENTS.CHAT_MESSAGE, {
      roomId,
      ...data,
    });
  }

  /**
   * Send typing indicator
   */
  async sendTyping(roomId: string, isTyping: boolean): Promise<void> {
    await this.client.send(APP_CONFIG.WEBSOCKET.EVENTS.CHAT_TYPING, {
      roomId,
      isTyping,
    });
  }

  /**
   * Request chat history
   */
  async requestHistory(roomId: string, limit: number = 100): Promise<void> {
    await this.client.send(APP_CONFIG.WEBSOCKET.EVENTS.CHAT_HISTORY, {
      roomId,
      limit,
    });
  }

  /**
   * Listen for chat messages
   */
  onMessage(callback: (data: any) => void) {
    this.client.on('chat:message', callback);
  }

  /**
   * Listen for user joined
   */
  onUserJoined(callback: (data: any) => void) {
    this.client.on('chat:user_joined', callback);
  }

  /**
   * Listen for user left
   */
  onUserLeft(callback: (data: any) => void) {
    this.client.on('chat:user_left', callback);
  }

  /**
   * Listen for typing indicators
   */
  onTyping(callback: (data: any) => void) {
    this.client.on('chat:typing', callback);
  }
}

// ============================================================================
// DISCUSSION METHODS
// ============================================================================

export class DiscussionWebSocket {
  constructor(private client: WebSocketClient) {}

  /**
   * Listen for new discussions
   */
  onNew(callback: (data: any) => void) {
    this.client.on('discussion:new', callback);
  }

  /**
   * Listen for new replies
   */
  onReply(callback: (data: any) => void) {
    this.client.on('discussion:reply', callback);
  }

  /**
   * Listen for updates
   */
  onUpdate(callback: (data: any) => void) {
    this.client.on('discussion:update', callback);
  }

  /**
   * Listen for deletions
   */
  onDelete(callback: (data: any) => void) {
    this.client.on('discussion:delete', callback);
  }

  /**
   * Listen for votes
   */
  onVote(callback: (data: any) => void) {
    this.client.on('discussion:vote', callback);
  }
}

// ============================================================================
// PASTE METHODS
// ============================================================================

export class PasteWebSocket {
  constructor(private client: WebSocketClient) {}

  /**
   * Listen for new pastes
   */
  onNew(callback: (data: any) => void) {
    this.client.on('paste:new', callback);
  }

  /**
   * Listen for new answers
   */
  onAnswer(callback: (data: any) => void) {
    this.client.on('paste:answer', callback);
  }

  /**
   * Listen for updates
   */
  onUpdate(callback: (data: any) => void) {
    this.client.on('paste:update', callback);
  }

  /**
   * Listen for deletions
   */
  onDelete(callback: (data: any) => void) {
    this.client.on('paste:delete', callback);
  }

  /**
   * Listen for votes
   */
  onVote(callback: (data: any) => void) {
    this.client.on('paste:vote', callback);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const wsClient = new WebSocketClient();

export const ws = {
  // Core methods
  connect: () => wsClient.connect(),
  disconnect: () => wsClient.disconnect(),
  isConnected: () => wsClient.isConnected(),
  on: (event: string, callback: Function) => wsClient.on(event, callback),
  off: (event: string, callback: Function) => wsClient.off(event, callback),
  send: (event: string, data?: any) => wsClient.send(event, data),
  
  // Specialized interfaces
  chat: new ChatWebSocket(wsClient),
  discussions: new DiscussionWebSocket(wsClient),
  pastes: new PasteWebSocket(wsClient),
};

export default ws;
