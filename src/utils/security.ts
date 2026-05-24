/**
 * Security Utilities
 * Comprehensive security measures for the application
 */

// XSS Prevention: HTML Sanitization
export const sanitizeHTML = (str: string): string => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

// Input Validation
export const validateInput = {
  // Username validation
  username: (username: string): { valid: boolean; error?: string } => {
    if (!username || username.trim().length === 0) {
      return { valid: false, error: 'Username cannot be empty' };
    }
    if (username.length < 3) {
      return { valid: false, error: 'Username must be at least 3 characters' };
    }
    if (username.length > 20) {
      return { valid: false, error: 'Username must be less than 20 characters' };
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return { valid: false, error: 'Username can only contain letters, numbers, hyphens, and underscores' };
    }
    return { valid: true };
  },

  // Email validation
  email: (email: string): { valid: boolean; error?: string } => {
    if (!email || email.trim().length === 0) {
      return { valid: false, error: 'Email cannot be empty' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { valid: false, error: 'Invalid email format' };
    }
    return { valid: true };
  },

  // Content validation (posts, comments, etc.)
  content: (content: string, maxLength: number = 10000): { valid: boolean; error?: string } => {
    if (!content || content.trim().length === 0) {
      return { valid: false, error: 'Content cannot be empty' };
    }
    if (content.length > maxLength) {
      return { valid: false, error: `Content must be less than ${maxLength} characters` };
    }
    return { valid: true };
  },

  // Title validation
  title: (title: string, maxLength: number = 200): { valid: boolean; error?: string } => {
    if (!title || title.trim().length === 0) {
      return { valid: false, error: 'Title cannot be empty' };
    }
    if (title.length > maxLength) {
      return { valid: false, error: `Title must be less than ${maxLength} characters` };
    }
    return { valid: true };
  },

  // Tag validation
  tag: (tag: string): { valid: boolean; error?: string } => {
    if (!tag || tag.trim().length === 0) {
      return { valid: false, error: 'Tag cannot be empty' };
    }
    if (tag.length > 30) {
      return { valid: false, error: 'Tag must be less than 30 characters' };
    }
    if (!/^[a-zA-Z0-9-]+$/.test(tag)) {
      return { valid: false, error: 'Tag can only contain letters, numbers, and hyphens' };
    }
    return { valid: true };
  },

  // Image file validation
  imageFile: (file: File): { valid: boolean; error?: string } => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Only JPEG, PNG, GIF, and WebP images are allowed' };
    }
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { valid: false, error: 'Image must be less than 10MB' };
    }
    return { valid: true };
  },
};

// Rate Limiting (simple client-side implementation)
class RateLimiter {
  private attempts: Map<string, number[]> = new Map();

  check(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const userAttempts = this.attempts.get(key) || [];
    
    // Filter out old attempts outside the window
    const recentAttempts = userAttempts.filter(timestamp => now - timestamp < windowMs);
    
    if (recentAttempts.length >= maxAttempts) {
      return false; // Rate limit exceeded
    }
    
    // Add current attempt
    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);
    
    return true; // Within rate limit
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }
}

export const rateLimiter = new RateLimiter();

// URL Validation (for links in markdown)
export const validateURL = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    // Only allow http and https protocols
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

// Secure Storage Helpers
export const secureStorage = {
  set: (key: string, value: any): void => {
    try {
      const encrypted = btoa(JSON.stringify(value)); // Basic encoding (not encryption)
      localStorage.setItem(key, encrypted);
    } catch (e) {
      console.error('Failed to save to storage:', e);
    }
  },

  get: (key: string): any => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      return JSON.parse(atob(item));
    } catch (e) {
      console.error('Failed to read from storage:', e);
      return null;
    }
  },

  remove: (key: string): void => {
    localStorage.removeItem(key);
  },
};

// Content Security Policy helpers
export const CSP = {
  // Validate that content doesn't contain potentially dangerous scripts
  checkContent: (content: string): { safe: boolean; issues: string[] } => {
    const issues: string[] = [];
    
    // Check for script tags
    if (/<script/i.test(content)) {
      issues.push('Content contains script tags');
    }
    
    // Check for event handlers
    if (/on\w+\s*=/i.test(content)) {
      issues.push('Content contains event handlers');
    }
    
    // Check for javascript: protocol
    if (/javascript:/i.test(content)) {
      issues.push('Content contains javascript: protocol');
    }
    
    // Check for data: protocol (can be used for XSS)
    if (/data:text\/html/i.test(content)) {
      issues.push('Content contains potentially dangerous data URIs');
    }
    
    return {
      safe: issues.length === 0,
      issues,
    };
  },
};

// CSRF Token Generation (for when you connect to real APIs)
export const generateCSRFToken = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Session Management
export const sessionManager = {
  // Check if session is still valid
  isSessionValid: (): boolean => {
    const sessionExpiry = localStorage.getItem('sessionExpiry');
    if (!sessionExpiry) return false;
    return Date.now() < parseInt(sessionExpiry);
  },

  // Extend session
  extendSession: (durationMs: number = 3600000): void => { // Default 1 hour
    const expiry = Date.now() + durationMs;
    localStorage.setItem('sessionExpiry', expiry.toString());
  },

  // End session
  endSession: (): void => {
    localStorage.removeItem('sessionExpiry');
  },
};

// Security Audit Log
export interface SecurityEvent {
  type: 'login' | 'logout' | 'failed_validation' | 'rate_limit' | 'suspicious_content';
  timestamp: number;
  details: string;
}

class SecurityLogger {
  private events: SecurityEvent[] = [];
  private maxEvents: number = 100;

  log(type: SecurityEvent['type'], details: string): void {
    const event: SecurityEvent = {
      type,
      timestamp: Date.now(),
      details,
    };

    this.events.push(event);

    // Keep only the most recent events
    if (this.events.length > this.maxEvents) {
      this.events.shift();
    }

    // In production, send to server
    console.log('[Security Event]', event);
  }

  getEvents(): SecurityEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }
}

export const securityLogger = new SecurityLogger();

// Password strength checker
export const checkPasswordStrength = (password: string): {
  score: number; // 0-4
  feedback: string[];
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else feedback.push('Use at least 8 characters');

  if (password.length >= 12) score++;

  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else feedback.push('Use both uppercase and lowercase letters');

  if (/[0-9]/.test(password)) score++;
  else feedback.push('Include numbers');

  if (/[^a-zA-Z0-9]/.test(password)) score++;
  else feedback.push('Include special characters');

  // Adjust score to 0-4 range
  score = Math.min(4, score);

  return { score, feedback };
};
