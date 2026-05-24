/**
 * REST API Service - Consolidated & Optimized
 * All REST API calls grouped by resource type
 * 
 * Features:
 * - Automatic retry logic
 * - Request timeouts
 * - Comprehensive error handling
 * - Network status detection
 * - Request caching (where applicable)
 */

import { API_ENDPOINTS, getAuthHeaders, getAuthHeadersMultipart, APIResponse, APIError } from '../config/api';
import { Paste, PasteReply } from '../types/paste';
import { Discussion, DiscussionReply } from '../types/discussion';
import { GlobalRoom, GlobalRoomMessage } from '../types/global-room';

// ============================================================================
// CONFIGURATION
// ============================================================================

const REQUEST_TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if user is online
 */
function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * Sleep utility for retries
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number = REQUEST_TIMEOUT
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - please try again');
    }
    throw error;
  }
}

/**
 * Fetch with automatic retry logic
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number = MAX_RETRIES
): Promise<Response> {
  // Check network status
  if (!isOnline()) {
    throw new Error('No internet connection - please check your network');
  }

  let lastError: Error | null = null;

  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetchWithTimeout(url, options);
      
      // Only retry on server errors (5xx) or network errors
      if (response.ok || response.status < 500) {
        return response;
      }

      lastError = new Error(`Server error: ${response.status}`);
      
      // Don't retry on last attempt
      if (i < retries - 1) {
        await sleep(RETRY_DELAY * (i + 1)); // Exponential backoff
        console.log(`🔄 Retrying request (${i + 1}/${retries})...`);
      }
    } catch (error: any) {
      lastError = error;
      
      // Don't retry on client errors
      if (error.message?.includes('400') || error.message?.includes('401')) {
        throw error;
      }

      // Don't retry on last attempt
      if (i < retries - 1) {
        await sleep(RETRY_DELAY * (i + 1));
        console.log(`🔄 Retrying request (${i + 1}/${retries})...`);
      }
    }
  }

  throw lastError || new Error('Request failed after multiple retries');
}

/**
 * Handle API errors consistently
 */
function handleAPIError(error: any, context: string): never {
  console.error(`❌ API Error [${context}]:`, error);

  // Network errors
  if (!isOnline()) {
    throw new Error('No internet connection');
  }

  // Timeout errors
  if (error.message?.includes('timeout')) {
    throw new Error('Request timed out - please try again');
  }

  // Parse error message
  const message = error.message || 'An unexpected error occurred';
  throw new Error(message);
}

// ============================================================================
// TYPES
// ============================================================================

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  createdAt: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
  refreshToken?: string;
}

export interface FeedbackData {
  type: 'feedback' | 'support' | 'appreciation';
  message: string;
  email?: string;
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export const authAPI = {
  /**
   * Sign up new user
   */
  async signUp(username: string, email?: string, password?: string): Promise<LoginResponse> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.SIGNUP, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to sign up');
      }

      const data: APIResponse<LoginResponse> = await response.json();
      
      // Store token
      if (data.data.token) {
        localStorage.setItem('authToken', data.data.token);
      }
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }

      return data.data;
    } catch (error) {
      handleAPIError(error, 'signUp');
    }
  },

  /**
   * Login user
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to login');
      }

      const data: APIResponse<LoginResponse> = await response.json();
      
      // Store token
      if (data.data.token) {
        localStorage.setItem('authToken', data.data.token);
      }
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }

      return data.data;
    } catch (error) {
      handleAPIError(error, 'login');
    }
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await fetchWithRetry(API_ENDPOINTS.AUTH.LOGOUT, {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      // Clear tokens
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
    } catch (error) {
      handleAPIError(error, 'logout');
    }
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(refreshToken: string): Promise<string> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.REFRESH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to refresh token');
      }

      const data: APIResponse<{ token: string; refreshToken?: string }> = await response.json();
      
      // Store new token
      if (data.data.token) {
        localStorage.setItem('authToken', data.data.token);
      }
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }

      return data.data.token;
    } catch (error) {
      handleAPIError(error, 'refreshToken');
    }
  },

  /**
   * Verify if current token is valid
   */
  async verifyToken(): Promise<AuthUser> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.VERIFY, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Token verification failed');
      }

      const data: APIResponse<AuthUser> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'verifyToken');
    }
  },

  /**
   * Get GitHub OAuth authorization URL
   */
  async getGitHubOAuthURL(): Promise<{ authUrl: string }> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.GITHUB_URL, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to get GitHub auth URL');
      }

      const data: APIResponse<{ authUrl: string }> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'getGitHubOAuthURL');
    }
  },

  /**
   * Login with GitHub OAuth
   */
  async loginWithGitHub(code: string): Promise<LoginResponse> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.AUTH.GITHUB_CALLBACK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to login with GitHub');
      }

      const data: APIResponse<LoginResponse> = await response.json();
      
      // Store token
      if (data.data.token) {
        localStorage.setItem('authToken', data.data.token);
      }
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }

      return data.data;
    } catch (error) {
      handleAPIError(error, 'loginWithGitHub');
    }
  },
};

// ============================================================================
// PASTES / QUESTIONS BOARD
// ============================================================================

export const pastesAPI = {
  /**
   * Fetch all pastes for a room
   */
  async fetchPastes(roomId: string): Promise<Paste[]> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.LIST(roomId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch pastes: ${response.statusText}`);
      }

      const data: APIResponse<Paste[]> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchPastes');
    }
  },

  /**
   * Create a new paste/question
   */
  async createPaste(
    roomId: string,
    pasteData: {
      title: string;
      content: string;
      category: string;
      imageUrl?: string;
    }
  ): Promise<Paste> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.CREATE(roomId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(pasteData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to create paste');
      }

      const data: APIResponse<Paste> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'createPaste');
    }
  },

  /**
   * Get a specific paste
   */
  async fetchPaste(roomId: string, pasteId: string): Promise<Paste> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.GET(roomId, pasteId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch paste: ${response.statusText}`);
      }

      const data: APIResponse<Paste> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchPaste');
    }
  },

  /**
   * Update a paste
   */
  async updatePaste(
    roomId: string,
    pasteId: string,
    updateData: Partial<Paste>
  ): Promise<Paste> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.UPDATE(roomId, pasteId), {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to update paste');
      }

      const data: APIResponse<Paste> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'updatePaste');
    }
  },

  /**
   * Delete a paste
   */
  async deletePaste(roomId: string, pasteId: string): Promise<void> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.DELETE(roomId, pasteId), {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to delete paste');
      }
    } catch (error) {
      handleAPIError(error, 'deletePaste');
    }
  },

  /**
   * Upvote a paste
   */
  async upvotePaste(roomId: string, pasteId: string): Promise<Paste> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.UPVOTE(roomId, pasteId), {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to upvote paste');
      }

      const data: APIResponse<Paste> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'upvotePaste');
    }
  },

  /**
   * Reply to a paste
   */
  async replyToPaste(
    roomId: string,
    pasteId: string,
    replyData: {
      content: string;
    }
  ): Promise<PasteReply> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.REPLY(roomId, pasteId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(replyData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to reply to paste');
      }

      const data: APIResponse<PasteReply> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'replyToPaste');
    }
  },

  /**
   * Upload image for paste
   */
  async uploadImage(roomId: string, file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetchWithRetry(API_ENDPOINTS.PASTES.UPLOAD_IMAGE(roomId), {
        method: 'POST',
        headers: getAuthHeadersMultipart(),
        body: formData,
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to upload image');
      }

      const data: APIResponse<{ url: string }> = await response.json();
      return data.data.url;
    } catch (error) {
      handleAPIError(error, 'uploadImage');
    }
  },
};

// ============================================================================
// DISCUSSIONS
// ============================================================================

export const discussionsAPI = {
  /**
   * Fetch all discussions for a room
   */
  async fetchDiscussions(roomId: string): Promise<Discussion[]> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.LIST(roomId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch discussions: ${response.statusText}`);
      }

      const data: APIResponse<Discussion[]> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchDiscussions');
    }
  },

  /**
   * Create a new discussion
   */
  async createDiscussion(
    roomId: string,
    discussionData: {
      title: string;
      content: string;
      tags?: string[];
    }
  ): Promise<Discussion> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.CREATE(roomId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(discussionData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to create discussion');
      }

      const data: APIResponse<Discussion> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'createDiscussion');
    }
  },

  /**
   * Get a specific discussion
   */
  async fetchDiscussion(roomId: string, discussionId: string): Promise<Discussion> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.GET(roomId, discussionId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch discussion: ${response.statusText}`);
      }

      const data: APIResponse<Discussion> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchDiscussion');
    }
  },

  /**
   * Update a discussion
   */
  async updateDiscussion(
    roomId: string,
    discussionId: string,
    updateData: Partial<Discussion>
  ): Promise<Discussion> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.UPDATE(roomId, discussionId), {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to update discussion');
      }

      const data: APIResponse<Discussion> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'updateDiscussion');
    }
  },

  /**
   * Delete a discussion
   */
  async deleteDiscussion(roomId: string, discussionId: string): Promise<void> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.DELETE(roomId, discussionId), {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to delete discussion');
      }
    } catch (error) {
      handleAPIError(error, 'deleteDiscussion');
    }
  },

  /**
   * Upvote a discussion
   */
  async upvoteDiscussion(roomId: string, discussionId: string): Promise<Discussion> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.UPVOTE(roomId, discussionId), {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to upvote discussion');
      }

      const data: APIResponse<Discussion> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'upvoteDiscussion');
    }
  },

  /**
   * Reply to a discussion
   */
  async replyToDiscussion(
    roomId: string,
    discussionId: string,
    replyData: {
      content: string;
    }
  ): Promise<DiscussionReply> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.DISCUSSIONS.REPLY(roomId, discussionId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(replyData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to reply to discussion');
      }

      const data: APIResponse<DiscussionReply> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'replyToDiscussion');
    }
  },
};

// ============================================================================
// GLOBAL ROOMS / CHAT
// ============================================================================

export const globalRoomsAPI = {
  /**
   * Fetch global rooms for a specific subject room
   */
  async fetchGlobalRooms(roomId: string): Promise<GlobalRoom[]> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_ROOMS.LIST(roomId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch global rooms: ${response.statusText}`);
      }

      const data: APIResponse<GlobalRoom[]> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchGlobalRooms');
    }
  },

  /**
   * Create a new global room
   */
  async createGlobalRoom(
    roomId: string,
    roomData: {
      name: string;
      description: string;
      maxParticipants?: number;
      tags?: string[];
    }
  ): Promise<GlobalRoom> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_ROOMS.CREATE(roomId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(roomData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to create global room');
      }

      const data: APIResponse<GlobalRoom> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'createGlobalRoom');
    }
  },

  /**
   * Get details of a specific global room
   */
  async fetchGlobalRoom(globalRoomId: string): Promise<GlobalRoom> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_ROOMS.GET(globalRoomId), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch global room: ${response.statusText}`);
      }

      const data: APIResponse<GlobalRoom> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchGlobalRoom');
    }
  },

  /**
   * Join a global room
   */
  async joinGlobalRoom(globalRoomId: string): Promise<void> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_ROOMS.JOIN(globalRoomId), {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to join global room');
      }
    } catch (error) {
      handleAPIError(error, 'joinGlobalRoom');
    }
  },

  /**
   * Leave a global room
   */
  async leaveGlobalRoom(globalRoomId: string): Promise<void> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_ROOMS.LEAVE(globalRoomId), {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to leave global room');
      }
    } catch (error) {
      handleAPIError(error, 'leaveGlobalRoom');
    }
  },

  /**
   * Fetch message history for a global room
   */
  async fetchMessages(
    globalRoomId: string,
    limit: number = 50,
    before?: string
  ): Promise<GlobalRoomMessage[]> {
    try {
      const response = await fetchWithRetry(
        API_ENDPOINTS.GLOBAL_MESSAGES.HISTORY(globalRoomId, limit, before),
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch messages: ${response.statusText}`);
      }

      const data: APIResponse<GlobalRoomMessage[]> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'fetchMessages');
    }
  },

  /**
   * Send a message to global room (REST fallback - primarily use WebSocket)
   */
  async sendMessage(
    globalRoomId: string,
    messageData: {
      content: string;
      replyTo?: string;
      gifUrl?: string;
      imageUrl?: string;
    }
  ): Promise<GlobalRoomMessage> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.GLOBAL_MESSAGES.SEND(globalRoomId), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to send message');
      }

      const data: APIResponse<GlobalRoomMessage> = await response.json();
      return data.data;
    } catch (error) {
      handleAPIError(error, 'sendMessage');
    }
  },
};

// ============================================================================
// FEEDBACK
// ============================================================================

export const feedbackAPI = {
  /**
   * Submit feedback
   */
  async submitFeedback(feedbackData: FeedbackData): Promise<void> {
    try {
      const response = await fetchWithRetry(API_ENDPOINTS.FEEDBACK.SUBMIT, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(feedbackData),
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw new Error(error.message || 'Failed to submit feedback');
      }
    } catch (error) {
      handleAPIError(error, 'submitFeedback');
    }
  },
};

// ============================================================================
// LEGACY API OBJECT (for backwards compatibility)
// ============================================================================

/**
 * Legacy API object for backwards compatibility
 * Use named exports (authAPI, pastesAPI, etc.) for new code
 */
export const api = {
  auth: {
    login: (username: string, password: string) => authAPI.login(username, password),
    signUp: (username: string, email?: string, password?: string) => authAPI.signUp(username, email, password),
    loginWithGitHub: (code: string) => authAPI.loginWithGitHub(code),
    logout: () => authAPI.logout(),
    verifyToken: () => authAPI.verifyToken(),
    refreshToken: (refreshToken: string) => authAPI.refreshToken(refreshToken),
    getGitHubOAuthURL: () => authAPI.getGitHubOAuthURL(),
  },
  
  pastes: {
    fetchPastes: (roomId: string) => pastesAPI.fetchPastes(roomId),
    createPaste: (roomId: string, data: any) => pastesAPI.createPaste(roomId, data),
    getPaste: (roomId: string, pasteId: string) => pastesAPI.fetchPaste(roomId, pasteId),
    updatePaste: (roomId: string, pasteId: string, data: any) => pastesAPI.updatePaste(roomId, pasteId, data),
    deletePaste: (roomId: string, pasteId: string) => pastesAPI.deletePaste(roomId, pasteId),
    upvotePaste: (roomId: string, pasteId: string) => pastesAPI.upvotePaste(roomId, pasteId),
    replyToPaste: (roomId: string, pasteId: string, data: any) => pastesAPI.replyToPaste(roomId, pasteId, data),
    uploadImage: (roomId: string, file: File) => pastesAPI.uploadImage(roomId, file),
  },
  
  discussions: {
    fetchDiscussions: (roomId: string) => discussionsAPI.fetchDiscussions(roomId),
    createDiscussion: (roomId: string, data: any) => discussionsAPI.createDiscussion(roomId, data),
    getDiscussion: (roomId: string, discussionId: string) => discussionsAPI.fetchDiscussion(roomId, discussionId),
    updateDiscussion: (roomId: string, discussionId: string, data: any) => discussionsAPI.updateDiscussion(roomId, discussionId, data),
    deleteDiscussion: (roomId: string, discussionId: string) => discussionsAPI.deleteDiscussion(roomId, discussionId),
    upvoteDiscussion: (roomId: string, discussionId: string) => discussionsAPI.upvoteDiscussion(roomId, discussionId),
    replyToDiscussion: (roomId: string, discussionId: string, data: any) => discussionsAPI.replyToDiscussion(roomId, discussionId, data),
  },
  
  globalRooms: {
    fetchGlobalRooms: (roomId: string) => globalRoomsAPI.fetchGlobalRooms(roomId),
    createGlobalRoom: (roomId: string, data: any) => globalRoomsAPI.createGlobalRoom(roomId, data),
    getGlobalRoom: (globalRoomId: string) => globalRoomsAPI.fetchGlobalRoom(globalRoomId),
    joinGlobalRoom: (globalRoomId: string) => globalRoomsAPI.joinGlobalRoom(globalRoomId),
    leaveGlobalRoom: (globalRoomId: string) => globalRoomsAPI.leaveGlobalRoom(globalRoomId),
    fetchMessages: (globalRoomId: string, limit?: number, before?: string) => 
      globalRoomsAPI.fetchMessages(globalRoomId, limit, before),
    sendMessage: (globalRoomId: string, data: any) => globalRoomsAPI.sendMessage(globalRoomId, data),
  },
  
  feedback: {
    submitFeedback: (data: FeedbackData) => feedbackAPI.submitFeedback(data),
  },
  
  users: {
    async getProfile(username: string) {
      // Mock implementation for now - replace with real API when ready
      return {
        user: {
          id: 'user-1',
          username,
          email: `${username}@example.com`,
          createdAt: new Date().toISOString(),
        },
      };
    },
  },
};