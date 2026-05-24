/**
 * Discussion API Service
 * All API calls for discussions, posts, suggestions, and permissions
 */

import { API_CONFIG } from '../config/app.config';
import { toast } from 'sonner@2.0.3';

export interface UserPermissions {
  canCreateDiscussions: boolean;
  requirements: {
    accountAgeDays: number;
    currentAgeDays: number;
    activityScore: number;
    currentScore: number;
  };
  blockedUntil?: string;
}

export interface DiscussionFilters {
  roomId: string;
  status: 'active' | 'archived';
  page?: number;
  limit?: number;
}

/**
 * Get user's permission to create discussions
 * Frontend displays requirements if not met
 */
export async function checkDiscussionPermissions(): Promise<UserPermissions> {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_PERMISSIONS}`, {
      method: 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) throw new Error('Failed to check permissions');
    return await response.json();
  } catch (error) {
    console.error('Permission check failed:', error);
    // Return mock permissions for development
    return {
      canCreateDiscussions: true, // Set to false to test permission modal
      requirements: {
        accountAgeDays: 7,
        currentAgeDays: 3,
        activityScore: 50,
        currentScore: 25,
      },
    };
  }
}

/**
 * Get discussions by room with filters
 */
export async function getDiscussions(filters: DiscussionFilters) {
  try {
    const params = new URLSearchParams({
      roomId: filters.roomId,
      status: filters.status,
      page: String(filters.page || 1),
      limit: String(filters.limit || 20),
    });

    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_LIST}?${params}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to load discussions');
    return await response.json();
  } catch (error) {
    console.error('Failed to get discussions:', error);
    toast.error('Failed to load discussions');
    throw error;
  }
}

/**
 * Get a single discussion by ID
 */
export async function getDiscussion(discussionId: string) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_DETAIL.replace(':id', discussionId)}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to load discussion');
    return await response.json();
  } catch (error) {
    console.error('Failed to get discussion:', error);
    toast.error('Failed to load discussion');
    throw error;
  }
}

/**
 * Create a new discussion
 * Backend must validate user permissions!
 */
export async function createDiscussion(data: {
  title: string;
  description?: string;
  roomId: string;
  tags: string[];
  duration: number; // minutes
}) {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_CREATE}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      if (result.error === 'INSUFFICIENT_ACCOUNT_AGE' || result.error === 'INSUFFICIENT_ACTIVITY') {
        // Return error with requirements for frontend to display
        throw { code: result.error, requirements: result.required };
      }
      throw new Error(result.message || 'Failed to create discussion');
    }

    return result;
  } catch (error) {
    console.error('Failed to create discussion:', error);
    throw error;
  }
}

/**
 * Get posts for a discussion (paginated)
 */
export async function getDiscussionPosts(discussionId: string, page: number = 1, limit: number = 15) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_POSTS.replace(':id', discussionId)}?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to load posts');
    return await response.json();
  } catch (error) {
    console.error('Failed to get discussion posts:', error);
    toast.error('Failed to load posts');
    throw error;
  }
}

/**
 * Create a post in a discussion
 */
export async function createDiscussionPost(discussionId: string, data: {
  content: string;
  replyTo?: string | null;
  imageUrl?: string | null;
}) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_POST_CREATE.replace(':id', discussionId)}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create post');
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to create post:', error);
    toast.error('Failed to send post');
    throw error;
  }
}

/**
 * Archive a discussion (manual or automatic)
 */
export async function archiveDiscussion(discussionId: string) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_ARCHIVE.replace(':id', discussionId)}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to archive discussion');
    return await response.json();
  } catch (error) {
    console.error('Failed to archive discussion:', error);
    toast.error('Failed to archive discussion');
    throw error;
  }
}

/**
 * Get suggestions for a room
 */
export async function getSuggestions(roomId: string) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_SUGGESTIONS}?roomId=${roomId}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to load suggestions');
    return await response.json();
  } catch (error) {
    console.error('Failed to get suggestions:', error);
    toast.error('Failed to load suggestions');
    throw error;
  }
}

/**
 * Create a new suggestion
 */
export async function createSuggestion(data: {
  title: string;
  description?: string;
  roomId: string;
  tags: string[];
}) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_SUGGESTION_CREATE}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) throw new Error('Failed to create suggestion');
    return await response.json();
  } catch (error) {
    console.error('Failed to create suggestion:', error);
    toast.error('Failed to create suggestion');
    throw error;
  }
}

/**
 * Vote on a suggestion
 */
export async function voteSuggestion(suggestionId: string) {
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DISCUSSIONS_SUGGESTION_VOTE.replace(':id', suggestionId)}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) throw new Error('Failed to vote');
    return await response.json();
  } catch (error) {
    console.error('Failed to vote:', error);
    toast.error('Failed to vote');
    throw error;
  }
}
