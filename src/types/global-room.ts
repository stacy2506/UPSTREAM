// Global Room types for public chatrooms

export interface GlobalRoom {
  id: string;
  name: string;
  description: string;
  participantCount: number;
  maxParticipants: number;
  createdAt: string;
  expiresAt: string; // Rooms expire after X days
  isActive: boolean;
  tags: string[];
  createdBy: string;
  roomId: string; // Subject room (compsci, mathematics, etc.)
  isSpectatorOnly?: boolean; // If true, users can only view, not send messages
}

export interface GlobalRoomMessage {
  id: string;
  roomId: string;
  username: string;
  content: string;
  timestamp: string;
  replyTo?: string;
  imageUrl?: string;
}