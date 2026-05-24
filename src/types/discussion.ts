/**
 * Discussion Room Types
 * Short-lived, time-boxed discussion rooms that combine chat and mindboard features
 */

export interface DiscussionRoom {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  roomId: string; // Parent STEM room (e.g., 'compsci', 'physics')
  creatorUsername: string;
  createdAt: string;
  expiresAt: string; // Time-boxed - auto-close after duration
  activeParticipants: number;
  maxParticipants?: number;
  status: 'active' | 'closed';
}

export interface DiscussionSuggestion {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  roomId: string; // Parent STEM room
  suggestedBy: string;
  createdAt: string;
  votes: number;
  votedBy: string[]; // Usernames who voted
}

export interface DiscussionPost {
  id: string;
  discussionId: string;
  username: string;
  content: string;
  timestamp: string;
  imageUrl?: string;
  replyTo?: string; // Parent post ID for nested replies
  level: number; // 0 = top-level, 1+ = nested reply
  upvotes: number;
  downvotes: number;
}

export interface DiscussionParticipant {
  username: string;
  role: 'contributor' | 'spectator';
  joinedAt: string;
}
