export interface Meme {
  id: number;
  username: string;
  imageUrl: string;
  caption?: string;
  timestamp: string;
  reactions: {
    [emoji: string]: string[]; // emoji -> array of usernames who reacted
  };
}

export const popularEmojis = ['😂', '💀', '🔥', '👍', '❤️', '😭', '🤣', '👀', '💯', '🙌'];
