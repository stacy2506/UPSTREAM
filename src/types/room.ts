export interface Room {
  id: string;
  name: string;
  subject: string;
  description: string;
  members: number;
  activeUsers: number;
  color: string;
  imageUrl: string;
}

export interface Message {
  id: number;
  username: string;
  text: string;
  timestamp: string;
  isPM?: boolean; // Private message flag
  replyTo?: {
    id: number;
    username: string;
    text: string;
  };
}