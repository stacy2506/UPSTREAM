export interface ValidationResult {
  valid: boolean;
  message: string;
}

export const validateEmail = (email: string): ValidationResult => {
  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }
  
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  
  // Check for common typos
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
  const domain = email.split('@')[1]?.toLowerCase();
  
  if (domain && domain.includes('..')) {
    return { valid: false, message: 'Invalid email format (double dots)' };
  }
  
  return { valid: true, message: 'Valid email' };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }

  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }

  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }

  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }

  if (!/[^a-zA-Z0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character' };
  }

  return { valid: true, message: 'Password is strong' };
};

// Password strength visual feedback
export const getPasswordStrengthInfo = (password: string): {
  score: number;
  message: string;
  color: string;
} => {
  if (!password) {
    return { score: 0, message: '', color: '' };
  }

  let score = 0;
  
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const messages = [
    { message: 'Very Weak', color: 'text-red-500' },
    { message: 'Weak', color: 'text-orange-500' },
    { message: 'Fair', color: 'text-yellow-500' },
    { message: 'Good', color: 'text-lime-500' },
    { message: 'Strong', color: 'text-green-500' },
  ];

  return { score, ...messages[Math.min(score, 4)] };
};

export const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Mock email sending (in production, this would be a backend API call)
export const sendVerificationEmail = async (email: string, code: string): Promise<boolean> => {
  console.log(`📧 Sending verification code ${code} to ${email}`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // In production, this would call your backend API
  // which would then send the email via SendGrid, AWS SES, etc.
  
  return true;
};

// Sanitize user input to prevent XSS
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Rate limiting helper (client-side)
export class RateLimiter {
  private timestamps: number[] = [];
  private limit: number;
  private window: number; // in milliseconds
  
  constructor(limit: number, windowSeconds: number) {
    this.limit = limit;
    this.window = windowSeconds * 1000;
  }
  
  canProceed(): boolean {
    const now = Date.now();
    this.timestamps = this.timestamps.filter(ts => now - ts < this.window);
    
    if (this.timestamps.length < this.limit) {
      this.timestamps.push(now);
      return true;
    }
    
    return false;
  }
  
  getRemainingTime(): number {
    if (this.timestamps.length === 0) return 0;
    const oldestTimestamp = this.timestamps[0];
    const remainingTime = this.window - (Date.now() - oldestTimestamp);
    return Math.max(0, Math.ceil(remainingTime / 1000));
  }
}