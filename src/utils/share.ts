/**
 * Share Utilities
 * Helper functions for sharing content and URLs
 */

import { toast } from 'sonner@2.0.3';

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    // Try modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    
    return successful;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Share a paste/question URL
 */
export async function sharePaste(roomId: string, pasteId: string): Promise<void> {
  const url = `${window.location.origin}/room/${roomId}/paste/${pasteId}`;
  const success = await copyToClipboard(url);
  
  if (success) {
    toast.success('Link copied to clipboard!');
  } else {
    toast.error('Failed to copy link');
  }
}

/**
 * Share a discussion URL
 */
export async function shareDiscussion(roomId: string, discussionId: string): Promise<void> {
  const url = `${window.location.origin}/room/${roomId}/discussion/${discussionId}`;
  const success = await copyToClipboard(url);
  
  if (success) {
    toast.success('Link copied to clipboard!');
  } else {
    toast.error('Failed to copy link');
  }
}

/**
 * Share a room URL
 */
export async function shareRoom(roomId: string): Promise<void> {
  const url = `${window.location.origin}/room/${roomId}`;
  const success = await copyToClipboard(url);
  
  if (success) {
    toast.success('Link copied to clipboard!');
  } else {
    toast.error('Failed to copy link');
  }
}

/**
 * Share text content
 */
export async function shareText(text: string, label: string = 'Content'): Promise<void> {
  const success = await copyToClipboard(text);
  
  if (success) {
    toast.success(`${label} copied to clipboard!`);
  } else {
    toast.error(`Failed to copy ${label.toLowerCase()}`);
  }
}

/**
 * Share via native share API (mobile-friendly)
 */
export async function nativeShare(data: { title?: string; text?: string; url?: string }): Promise<boolean> {
  try {
    if (navigator.share) {
      await navigator.share(data);
      return true;
    }
    
    // Fallback to copying URL or text
    const textToCopy = data.url || data.text || data.title || '';
    return await copyToClipboard(textToCopy);
  } catch (error: any) {
    // User cancelled or error occurred
    if (error.name !== 'AbortError') {
      console.error('Share failed:', error);
    }
    return false;
  }
}

/**
 * Get shareable URL for a paste with title
 */
export function getPasteShareData(roomId: string, pasteId: string, title: string): {
  title: string;
  text: string;
  url: string;
} {
  return {
    title: `Check out this question: ${title}`,
    text: `I found this interesting question on STEM Forum: ${title}`,
    url: `${window.location.origin}/room/${roomId}/paste/${pasteId}`,
  };
}

/**
 * Get shareable URL for a discussion with title
 */
export function getDiscussionShareData(roomId: string, discussionId: string, title: string): {
  title: string;
  text: string;
  url: string;
} {
  return {
    title: `Join this discussion: ${title}`,
    text: `Join me in discussing: ${title} on STEM Forum`,
    url: `${window.location.origin}/room/${roomId}/discussion/${discussionId}`,
  };
}
