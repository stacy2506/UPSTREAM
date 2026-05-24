export interface ImageAttachment {
  id: string;
  label: string; // e.g., "diagram1", "formula", "screenshot"
  url: string;
  fileName: string;
}

export interface PasteReply {
  id: number;
  username: string;
  content: string;
  timestamp: string;
  imageAttachments?: ImageAttachment[]; // NEW: Images in answers
  replies?: PasteReply[]; // NEW: Nested replies for threaded discussions
}

export interface Paste {
  id: number;
  roomId: string;
  username: string;
  title: string;
  content: string;
  tags: string[];
  imageUrl?: string; // Deprecated - use imageAttachments instead
  imageAttachments?: ImageAttachment[]; // NEW: Multiple labeled images
  timestamp: string;
  replies: PasteReply[];
  upvotes: number;
  views: number;
}