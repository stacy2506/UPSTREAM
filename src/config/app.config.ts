/**
 * UPSTREAM Application Configuration
 * Central configuration for all app settings, cooldowns, limits, and API endpoints
 */

// ===================================
// API Configuration
// ===================================
export const API_CONFIG = {
  // Base URLs
  BASE_URL: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || 'http://localhost:8080',
  WS_URL: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WS_URL) || 'ws://localhost:8080',
  
  // API Endpoints
  ENDPOINTS: {
    // Auth
    AUTH_SIGNUP: '/api/auth/signup',
    AUTH_LOGIN: '/api/auth/login',
    AUTH_LOGOUT: '/api/auth/logout',
    AUTH_VERIFY: '/api/auth/verify',
    
    // Discussions
    DISCUSSIONS_LIST: '/api/discussions',
    DISCUSSIONS_CREATE: '/api/discussions',
    DISCUSSIONS_DETAIL: '/api/discussions/:id',
    DISCUSSIONS_ARCHIVE: '/api/discussions/:id/archive',
    DISCUSSIONS_POSTS: '/api/discussions/:id/posts',
    DISCUSSIONS_POST_CREATE: '/api/discussions/:id/posts',
    DISCUSSIONS_POST_VOTE: '/api/discussions/posts/:id/vote',
    DISCUSSIONS_SUGGESTIONS: '/api/discussions/suggestions',
    DISCUSSIONS_SUGGESTION_CREATE: '/api/discussions/suggestions',
    DISCUSSIONS_SUGGESTION_VOTE: '/api/discussions/suggestions/:id/vote',
    DISCUSSIONS_PERMISSIONS: '/api/users/permissions/discussions',
    
    // Global Chat
    CHAT_MESSAGES: '/api/chat/messages',
    CHAT_SEND: '/api/chat/send',
    CHAT_JOIN: '/api/chat/join',
    CHAT_LEAVE: '/api/chat/leave',
    CHAT_HISTORY: '/api/chat/history',
    
    // Mindboard (Pastes)
    PASTES_LIST: '/api/pastes',
    PASTES_CREATE: '/api/pastes',
    PASTES_GET: '/api/pastes/:id',
    PASTES_ANSWER: '/api/pastes/:id/answers',
    PASTES_VOTE: '/api/pastes/:id/vote',
    PASTES_DELETE: '/api/pastes/:id',
    
    // Memes
    MEMES_LIST: '/api/memes',
    MEMES_UPLOAD: '/api/memes',
    MEMES_VOTE: '/api/memes/:id/vote',
    MEMES_DELETE: '/api/memes/:id',
    
    // User
    USER_PROFILE: '/api/user/profile',
    USER_UPDATE: '/api/user/update',
    USER_STATS: '/api/user/stats',
  },
  
  // Request Timeouts (ms)
  TIMEOUT: {
    DEFAULT: 30000,      // 30 seconds
    UPLOAD: 120000,      // 2 minutes for uploads
    WEBSOCKET: 5000,     // 5 seconds for WebSocket connection
  },
};

// ===================================
// WebSocket Configuration
// ===================================
export const WEBSOCKET_CONFIG = {
  // Reconnection
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_INTERVAL: 3000,        // 3 seconds
  RECONNECT_BACKOFF_MULTIPLIER: 1.5,
  
  // Heartbeat
  HEARTBEAT_INTERVAL: 30000,       // 30 seconds
  HEARTBEAT_TIMEOUT: 5000,         // 5 seconds
  
  // Events
  EVENTS: {
    // Connection
    CONNECT: 'connect',
    DISCONNECT: 'disconnect',
    ERROR: 'error',
    RECONNECT: 'reconnect',
    
    // Chat
    CHAT_JOIN: 'chat:join',
    CHAT_LEAVE: 'chat:leave',
    CHAT_MESSAGE: 'chat:message',
    CHAT_HISTORY: 'chat:history',
    CHAT_USER_JOINED: 'chat:user_joined',
    CHAT_USER_LEFT: 'chat:user_left',
    CHAT_TYPING: 'chat:typing',
    
    // Discussions
    DISCUSSION_NEW: 'discussion:new',
    DISCUSSION_REPLY: 'discussion:reply',
    DISCUSSION_UPDATE: 'discussion:update',
    DISCUSSION_DELETE: 'discussion:delete',
    DISCUSSION_VOTE: 'discussion:vote',
    
    // Mindboard
    PASTE_NEW: 'paste:new',
    PASTE_ANSWER: 'paste:answer',
    PASTE_UPDATE: 'paste:update',
    PASTE_DELETE: 'paste:delete',
    PASTE_VOTE: 'paste:vote',
    
    // Memes
    MEME_NEW: 'meme:new',
    MEME_VOTE: 'meme:vote',
    MEME_DELETE: 'meme:delete',
    
    // System
    USER_ONLINE: 'user:online',
    USER_OFFLINE: 'user:offline',
    ROOM_STATS: 'room:stats',
  },
};

// ===================================
// Rate Limiting & Cooldowns
// ===================================
export const RATE_LIMITS = {
  // Discussions
  DISCUSSION_CREATE_COOLDOWN: 4 * 60 * 1000,      // 4 minutes
  DISCUSSION_REPLY_COOLDOWN: 2 * 60 * 1000,       // 2 minutes
  DISCUSSION_VOTE_COOLDOWN: 1000,                 // 1 second
  
  // Chat
  CHAT_MESSAGE_COOLDOWN: 2000,                    // 2 seconds
  CHAT_GIF_COOLDOWN: 5000,                        // 5 seconds
  CHAT_MAX_MESSAGE_LENGTH: 2000,                  // characters
  CHAT_MAX_MESSAGES_PER_MINUTE: 20,
  
  // Mindboard
  PASTE_CREATE_COOLDOWN: 3 * 60 * 1000,           // 3 minutes
  PASTE_ANSWER_COOLDOWN: 30 * 1000,               // 30 seconds
  PASTE_VOTE_COOLDOWN: 1000,                      // 1 second
  
  // Memes
  MEME_UPLOAD_COOLDOWN: 5 * 60 * 1000,            // 5 minutes
  MEME_VOTE_COOLDOWN: 1000,                       // 1 second
  
  // General
  MAX_REQUESTS_PER_MINUTE: 60,
};

// ===================================
// Content Limits
// ===================================
export const CONTENT_LIMITS = {
  // Discussions
  DISCUSSION_TITLE_MIN: 10,
  DISCUSSION_TITLE_MAX: 200,
  DISCUSSION_CONTENT_MIN: 20,
  DISCUSSION_CONTENT_MAX: 50000,
  DISCUSSION_TAGS_MAX: 5,
  DISCUSSION_IMAGES_MAX: 10,
  
  // Chat
  CHAT_MESSAGE_MIN: 1,
  CHAT_MESSAGE_MAX: 2000,
  CHAT_HISTORY_LIMIT: 100,
  
  // Mindboard
  PASTE_TITLE_MIN: 5,
  PASTE_TITLE_MAX: 150,
  PASTE_CONTENT_MIN: 10,
  PASTE_CONTENT_MAX: 100000,
  PASTE_TAGS_MIN: 1,
  PASTE_TAGS_MAX: 5,
  PASTE_IMAGES_MAX: 15,
  
  // Memes
  MEME_TITLE_MAX: 100,
  MEME_FILE_SIZE_MAX: 10 * 1024 * 1024,           // 10 MB
  MEME_ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  
  // General
  USERNAME_MIN: 3,
  USERNAME_MAX: 20,
  BIO_MAX: 500,
  IMAGE_SIZE_MAX: 10 * 1024 * 1024,               // 10 MB
};

// ===================================
// Chat States
// ===================================
export const CHAT_STATES = {
  SPECTATOR: 'spectator',       // Read-only mode
  ACTIVE: 'active',             // Full participation mode
  BANNED: 'banned',             // Cannot participate
  MUTED: 'muted',               // Can read but not send
};

// ===================================
// UI Configuration
// ===================================
export const UI_CONFIG = {
  // Pagination
  ITEMS_PER_PAGE: 20,
  DISCUSSIONS_PER_PAGE: 15,
  PASTES_PER_PAGE: 10,
  MEMES_PER_PAGE: 20,
  
  // Auto-refresh intervals (ms)
  DISCUSSION_REFRESH_INTERVAL: 30000,             // 30 seconds
  CHAT_REFRESH_INTERVAL: 5000,                    // 5 seconds (when not using WebSocket)
  PASTE_REFRESH_INTERVAL: 60000,                  // 1 minute
  
  // Animations
  TRANSITION_DURATION: 500,                        // ms
  TOAST_DURATION: 3000,                           // ms
  
  // Markdown
  MARKDOWN_PREVIEW_DELAY: 300,                    // ms (debounce)
  LATEX_RENDER_DELAY: 100,                        // ms
  
  // Scroll
  SMOOTH_SCROLL_DURATION: 300,                    // ms
  AUTO_SCROLL_THRESHOLD: 100,                     // px from bottom
};

// ===================================
// Feature Flags
// ===================================
export const FEATURES = {
  ENABLE_DISCUSSIONS: true,
  ENABLE_GLOBAL_CHAT: true,
  ENABLE_MINDBOARD: true,
  ENABLE_MEMES: true,
  ENABLE_WEBSOCKETS: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_LATEX: true,
  ENABLE_GIF_PICKER: true,
  ENABLE_IMAGE_UPLOAD: true,
  ENABLE_DARK_MODE: true,
  ENABLE_ANALYTICS: false,
  GITHUB_AUTH: false, // GitHub OAuth
};

// ===================================
// App Metadata
// ===================================
export const APP_METADATA = {
  NAME: 'UPSTREAM',
  TAGLINE: 'Lightweight. Superfast. Beautiful.',
  DESCRIPTION: 'A lightweight, superfast forum platform for STEM collaboration',
  ICON: '∫', // GitMerge integration icon
  URLS: {
    LEGAL: 'legal@upstream.dev',
    SUPPORT: 'support@upstream.dev',
    CONTACT: 'contact@upstream.dev',
  },
  LEGAL: {
    LAST_UPDATED: 'January 14, 2026',
  },
};

// ===================================
// Storage Keys
// ===================================
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'upstream_auth_token',
  USER_DATA: 'upstream_user_data',
  THEME: 'upstream_theme',
  LAST_ROOM: 'upstream_last_room',
  DRAFT_PREFIX: 'upstream_draft_',
  CHAT_STATE: 'upstream_chat_state_',
  COOLDOWN_PREFIX: 'upstream_cooldown_',
};

// ===================================
// Error Messages
// ===================================
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Please log in to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  RATE_LIMIT: 'Please slow down. You are sending requests too quickly.',
  COOLDOWN_ACTIVE: 'Please wait before performing this action again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  WEBSOCKET_ERROR: 'Connection error. Attempting to reconnect...',
};

// ===================================
// Success Messages
// ===================================
export const SUCCESS_MESSAGES = {
  DISCUSSION_CREATED: 'Discussion posted successfully!',
  DISCUSSION_REPLIED: 'Reply posted successfully!',
  CHAT_JOINED: 'You joined the chat!',
  CHAT_MESSAGE_SENT: 'Message sent!',
  PASTE_CREATED: 'Question posted successfully!',
  PASTE_ANSWERED: 'Answer posted successfully!',
  MEME_UPLOADED: 'Meme uploaded successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
};

// ===================================
// Development Mode
// ===================================
export const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env?.DEV;
export const IS_PROD = typeof import.meta !== 'undefined' && import.meta.env?.PROD;

// Export all as default config object
export default {
  API: API_CONFIG,
  WEBSOCKET: WEBSOCKET_CONFIG,
  RATE_LIMITS,
  CONTENT_LIMITS,
  CHAT_STATES,
  UI: UI_CONFIG,
  FEATURES,
  APP_METADATA,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  IS_DEV,
  IS_PROD,
};