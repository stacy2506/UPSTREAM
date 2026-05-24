/**
 * API Configuration
 * REST API endpoints and WebSocket configuration for Gorilla WebSocket (Go)
 */

// ============================================================================
// BASE URLs
// ============================================================================

export const API_BASE_URL = 'http://localhost:8080/api';
export const WS_BASE_URL = 'ws://localhost:8080/ws';

// ============================================================================
// TYPES
// ============================================================================

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface APIError {
  success: false;
  message: string;
  code?: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get authentication headers for REST API requests
 */
export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
}

/**
 * Get authentication headers for multipart/form-data requests
 * Note: Don't set Content-Type - browser will set it with boundary
 */
export function getAuthHeadersMultipart(): Record<string, string> {
  const token = localStorage.getItem('authToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// ============================================================================
// REST API ENDPOINTS
// ============================================================================

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    REFRESH: `${API_BASE_URL}/auth/refresh`,
    VERIFY: `${API_BASE_URL}/auth/verify`,
    GITHUB_URL: `${API_BASE_URL}/auth/github/url`,
    GITHUB_CALLBACK: `${API_BASE_URL}/auth/github/callback`,
  },

  // Pastes / Questions Board
  PASTES: {
    LIST: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes`,
    CREATE: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes`,
    GET: (roomId: string, pasteId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes/${pasteId}`,
    UPDATE: (roomId: string, pasteId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes/${pasteId}`,
    DELETE: (roomId: string, pasteId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes/${pasteId}`,
    UPVOTE: (roomId: string, pasteId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes/${pasteId}/upvote`,
    REPLY: (roomId: string, pasteId: string) => `${API_BASE_URL}/rooms/${roomId}/pastes/${pasteId}/replies`,
    UPLOAD_IMAGE: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/upload`,
  },

  // Discussions
  DISCUSSIONS: {
    LIST: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions`,
    CREATE: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions`,
    GET: (roomId: string, discussionId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions/${discussionId}`,
    UPDATE: (roomId: string, discussionId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions/${discussionId}`,
    DELETE: (roomId: string, discussionId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions/${discussionId}`,
    UPVOTE: (roomId: string, discussionId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions/${discussionId}/upvote`,
    REPLY: (roomId: string, discussionId: string) => `${API_BASE_URL}/rooms/${roomId}/discussions/${discussionId}/replies`,
  },

  // Global Rooms (Chat Rooms)
  GLOBAL_ROOMS: {
    LIST: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/global-rooms`,
    CREATE: (roomId: string) => `${API_BASE_URL}/rooms/${roomId}/global-rooms`,
    GET: (globalRoomId: string) => `${API_BASE_URL}/global-rooms/${globalRoomId}`,
    JOIN: (globalRoomId: string) => `${API_BASE_URL}/global-rooms/${globalRoomId}/join`,
    LEAVE: (globalRoomId: string) => `${API_BASE_URL}/global-rooms/${globalRoomId}/leave`,
  },

  // Global Room Messages
  GLOBAL_MESSAGES: {
    HISTORY: (globalRoomId: string, limit?: number, before?: string) => {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());
      if (before) params.append('before', before);
      return `${API_BASE_URL}/global-rooms/${globalRoomId}/messages?${params.toString()}`;
    },
    SEND: (globalRoomId: string) => `${API_BASE_URL}/global-rooms/${globalRoomId}/messages`,
  },

  // Feedback
  FEEDBACK: {
    SUBMIT: `${API_BASE_URL}/feedback`,
  },
};

// ============================================================================
// WEBSOCKET EVENTS
// ============================================================================

/**
 * WebSocket Events
 * Event types for Gorilla WebSocket (Go) real-time communication
 * These match the message.type field in WebSocket JSON messages
 */
export const WS_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',

  // Global Room Events
  GLOBAL_ROOM: {
    JOIN: 'global-room:join',
    LEAVE: 'global-room:leave',
    MESSAGE: 'global-room:message',
    MESSAGE_RECEIVED: 'global-room:message-received',
    USER_JOINED: 'global-room:user-joined',
    USER_LEFT: 'global-room:user-left',
    TYPING: 'global-room:typing',
    TYPING_STATUS: 'global-room:typing-status',
  },

  // Discussion Events (real-time updates)
  DISCUSSION: {
    NEW: 'discussion:new',
    UPDATE: 'discussion:update',
    DELETE: 'discussion:delete',
    REPLY: 'discussion:reply',
  },

  // Paste/Question Events
  PASTE: {
    NEW: 'paste:new',
    UPDATE: 'paste:update',
    DELETE: 'paste:delete',
    UPVOTE: 'paste:upvote',
    REPLY: 'paste:reply',
  },

  // FUTURE: Direct Messages (DM System)
  DM: {
    MESSAGE: 'dm:message',
    MESSAGE_RECEIVED: 'dm:message-received',
    TYPING: 'dm:typing',
    READ: 'dm:read',
  },
};