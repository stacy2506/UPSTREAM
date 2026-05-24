/**
 * UPSTREAM API Service - MVP Ready
 * Centralized API service with cooldown management and WebSocket integration
 */

import APP_CONFIG from '../config/app.config';
import { Discussion, DiscussionReply } from '../types/discussion';
import { Message } from '../types/message';
import { Paste, ImageAttachment } from '../types/paste';

// ============================================================================
// COOLDOWN MANAGEMENT
// ============================================================================

interface CooldownTracker {
  [key: string]: number; // timestamp of last action
}

const cooldowns: CooldownTracker = {};

function checkCooldown(action: string, cooldownMs: number): boolean {
  const key = `${APP_CONFIG.STORAGE_KEYS.COOLDOWN_PREFIX}${action}`;
  const lastAction = cooldowns[key] || 0;
  const now = Date.now();
  
  if (now - lastAction < cooldownMs) {
    const remainingMs = cooldownMs - (now - lastAction);
    const remainingSec = Math.ceil(remainingMs / 1000);
    throw new Error(`Please wait ${remainingSec} seconds before ${action} again.`);
  }
  
  cooldowns[key] = now;
  return true;
}

// ============================================================================
// HTTP CLIENT
// ============================================================================

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const url = `${APP_CONFIG.API.BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Clear auth and redirect to login
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.USER_DATA);
        window.location.href = '/';
        throw new Error(APP_CONFIG.ERROR_MESSAGES.UNAUTHORIZED);
      }
      
      if (response.status === 403) {
        throw new Error(APP_CONFIG.ERROR_MESSAGES.FORBIDDEN);
      }
      
      if (response.status === 404) {
        throw new Error(APP_CONFIG.ERROR_MESSAGES.NOT_FOUND);
      }
      
      if (response.status === 429) {
        throw new Error(APP_CONFIG.ERROR_MESSAGES.RATE_LIMIT);
      }
      
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || APP_CONFIG.ERROR_MESSAGES.SERVER_ERROR);
    }

    return await response.json();
  } catch (error: any) {
    if (!navigator.onLine) {
      throw new Error(APP_CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
    throw error;
  }
}

// ============================================================================
// DISCUSSIONS API
// ============================================================================

export const discussionsAPI = {
  /**
   * Fetch all discussions for a room
   */
  async list(roomId: string): Promise<Discussion[]> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_LIST.replace(':roomId', roomId);
    return apiRequest<Discussion[]>(endpoint);
  },

  /**
   * Create a new discussion
   */
  async create(
    roomId: string,
    data: {
      title: string;
      content: string;
      tags?: string[];
      images?: ImageAttachment[];
    }
  ): Promise<Discussion> {
    checkCooldown('creating a discussion', APP_CONFIG.RATE_LIMITS.DISCUSSION_CREATE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_CREATE.replace(':roomId', roomId);
    return apiRequest<Discussion>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get a specific discussion
   */
  async get(discussionId: string): Promise<Discussion> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_GET.replace(':id', discussionId);
    return apiRequest<Discussion>(endpoint);
  },

  /**
   * Reply to a discussion
   */
  async reply(
    discussionId: string,
    content: string
  ): Promise<DiscussionReply> {
    checkCooldown(`replying_${discussionId}`, APP_CONFIG.RATE_LIMITS.DISCUSSION_REPLY_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_REPLY.replace(':id', discussionId);
    return apiRequest<DiscussionReply>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Vote on a discussion
   */
  async vote(discussionId: string, value: number): Promise<void> {
    checkCooldown(`vote_${discussionId}`, APP_CONFIG.RATE_LIMITS.DISCUSSION_VOTE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_VOTE.replace(':id', discussionId);
    return apiRequest<void>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ value }),
    });
  },

  /**
   * Delete a discussion
   */
  async delete(discussionId: string): Promise<void> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.DISCUSSIONS_DELETE.replace(':id', discussionId);
    return apiRequest<void>(endpoint, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// GLOBAL CHAT API
// ============================================================================

export const chatAPI = {
  /**
   * Join a chat room
   */
  async join(roomId: string): Promise<{ state: string }> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.CHAT_JOIN;
    const result = await apiRequest<{ state: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ roomId }),
    });
    
    // Store chat state
    localStorage.setItem(
      `${APP_CONFIG.STORAGE_KEYS.CHAT_STATE}${roomId}`,
      result.state
    );
    
    return result;
  },

  /**
   * Leave a chat room
   */
  async leave(roomId: string): Promise<void> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.CHAT_LEAVE;
    await apiRequest<void>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ roomId }),
    });
    
    // Clear chat state
    localStorage.removeItem(`${APP_CONFIG.STORAGE_KEYS.CHAT_STATE}${roomId}`);
  },

  /**
   * Get chat message history
   */
  async history(roomId: string, limit: number = 100, before?: string): Promise<Message[]> {
    const params = new URLSearchParams({
      roomId,
      limit: limit.toString(),
      ...(before && { before }),
    });
    
    const endpoint = `${APP_CONFIG.API.ENDPOINTS.CHAT_HISTORY}?${params}`;
    return apiRequest<Message[]>(endpoint);
  },

  /**
   * Send a chat message (REST fallback - use WebSocket when available)
   */
  async send(roomId: string, data: {
    content: string;
    replyTo?: string;
    gifUrl?: string;
  }): Promise<Message> {
    checkCooldown(`chat_${roomId}`, APP_CONFIG.RATE_LIMITS.CHAT_MESSAGE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.CHAT_SEND;
    return apiRequest<Message>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ roomId, ...data }),
    });
  },

  /**
   * Get current chat state (spectator vs active)
   */
  getChatState(roomId: string): string {
    return localStorage.getItem(`${APP_CONFIG.STORAGE_KEYS.CHAT_STATE}${roomId}`) || APP_CONFIG.CHAT_STATES.SPECTATOR;
  },

  /**
   * Check if user can send messages
   */
  canSendMessage(roomId: string): boolean {
    const state = this.getChatState(roomId);
    return state === APP_CONFIG.CHAT_STATES.ACTIVE;
  },
};

// ============================================================================
// PASTES/MINDBOARD API
// ============================================================================

export const pastesAPI = {
  /**
   * Fetch all pastes for a room
   */
  async list(roomId: string): Promise<Paste[]> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_LIST.replace(':roomId', roomId);
    return apiRequest<Paste[]>(endpoint);
  },

  /**
   * Create a new paste
   */
  async create(
    roomId: string,
    data: {
      title: string;
      content: string;
      tags: string[];
      images?: ImageAttachment[];
    }
  ): Promise<Paste> {
    checkCooldown('creating a paste', APP_CONFIG.RATE_LIMITS.PASTE_CREATE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_CREATE.replace(':roomId', roomId);
    return apiRequest<Paste>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get a specific paste
   */
  async get(pasteId: string): Promise<Paste> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_GET.replace(':id', pasteId);
    return apiRequest<Paste>(endpoint);
  },

  /**
   * Answer a paste
   */
  async answer(pasteId: string, content: string, images?: ImageAttachment[]): Promise<void> {
    checkCooldown(`answer_${pasteId}`, APP_CONFIG.RATE_LIMITS.PASTE_ANSWER_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_ANSWER.replace(':id', pasteId);
    return apiRequest<void>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ content, images }),
    });
  },

  /**
   * Vote on a paste
   */
  async vote(pasteId: string, value: number): Promise<void> {
    checkCooldown(`vote_paste_${pasteId}`, APP_CONFIG.RATE_LIMITS.PASTE_VOTE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_VOTE.replace(':id', pasteId);
    return apiRequest<void>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ value }),
    });
  },

  /**
   * Delete a paste
   */
  async delete(pasteId: string): Promise<void> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.PASTES_DELETE.replace(':id', pasteId);
    return apiRequest<void>(endpoint, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// MEMES API
// ============================================================================

export const memesAPI = {
  /**
   * List memes for a room
   */
  async list(roomId: string): Promise<any[]> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.MEMES_LIST.replace(':roomId', roomId);
    return apiRequest<any[]>(endpoint);
  },

  /**
   * Upload a meme
   */
  async upload(roomId: string, file: File, title?: string): Promise<any> {
    checkCooldown('uploading a meme', APP_CONFIG.RATE_LIMITS.MEME_UPLOAD_COOLDOWN);
    
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    formData.append('roomId', roomId);

    const token = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    const url = `${APP_CONFIG.API.BASE_URL}${APP_CONFIG.API.ENDPOINTS.MEMES_UPLOAD}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload meme');
    }

    return await response.json();
  },

  /**
   * Vote on a meme
   */
  async vote(memeId: string, value: number): Promise<void> {
    checkCooldown(`vote_meme_${memeId}`, APP_CONFIG.RATE_LIMITS.MEME_VOTE_COOLDOWN);
    
    const endpoint = APP_CONFIG.API.ENDPOINTS.MEMES_VOTE.replace(':id', memeId);
    return apiRequest<void>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ value }),
    });
  },

  /**
   * Delete a meme
   */
  async delete(memeId: string): Promise<void> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.MEMES_DELETE.replace(':id', memeId);
    return apiRequest<void>(endpoint, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// AUTH API
// ============================================================================

export const authAPI = {
  /**
   * Sign up
   */
  async signup(username: string, email?: string, password?: string): Promise<any> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.AUTH_SIGNUP;
    const result = await apiRequest<any>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
    
    if (result.token) {
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, result.token);
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(result.user));
    }
    
    return result;
  },

  /**
   * Login
   */
  async login(username: string, password: string): Promise<any> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.AUTH_LOGIN;
    const result = await apiRequest<any>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    if (result.token) {
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, result.token);
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(result.user));
    }
    
    return result;
  },

  /**
   * Logout
   */
  async logout(): Promise<void> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.AUTH_LOGOUT;
    await apiRequest<void>(endpoint, { method: 'POST' });
    
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.USER_DATA);
  },

  /**
   * Verify token
   */
  async verify(): Promise<any> {
    const endpoint = APP_CONFIG.API.ENDPOINTS.AUTH_VERIFY;
    return apiRequest<any>(endpoint);
  },
};

// Export combined API
export default {
  discussions: discussionsAPI,
  chat: chatAPI,
  pastes: pastesAPI,
  memes: memesAPI,
  auth: authAPI,
  config: APP_CONFIG,
};
