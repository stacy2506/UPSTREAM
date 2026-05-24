export interface Message {
  id: number;
  username: string;
  text: string;
  timestamp: string;
  replyTo?: {
    id: number;
    username: string;
    text: string;
  };
  gifUrl?: string;
  imageUrl?: string;
}
