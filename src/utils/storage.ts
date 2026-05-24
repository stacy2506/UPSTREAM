import { UserProfile } from '../types/user';
import { Paste } from '../types/paste';

export const storage = {
  setUser: (user: UserProfile) => {
    localStorage.setItem('forumUser', JSON.stringify(user));
  },

  getUser: (): UserProfile | null => {
    const user = localStorage.getItem('forumUser');
    if (!user) return null;
    
    try {
      // Try to parse as JSON (new format)
      const parsed = JSON.parse(user);
      // Check if it's a valid UserProfile object
      if (typeof parsed === 'object' && parsed.username) {
        return parsed;
      }
      // If it's not a valid object, clear and return null
      localStorage.removeItem('forumUser');
      return null;
    } catch (e) {
      // If parsing fails, it's old format (plain string), clear it
      localStorage.removeItem('forumUser');
      return null;
    }
  },

  removeUser: () => {
    localStorage.removeItem('forumUser');
  },

  isAuthenticated: (): boolean => {
    return !!storage.getUser();
  },

  // Token management
  setAccessToken: (token: string) => {
    localStorage.setItem('forumAccessToken', token);
  },

  getAccessToken: (): string | null => {
    return localStorage.getItem('forumAccessToken');
  },

  setRefreshToken: (token: string) => {
    localStorage.setItem('forumRefreshToken', token);
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem('forumRefreshToken');
  },

  clearAuth: () => {
    localStorage.removeItem('forumUser');
    localStorage.removeItem('forumAccessToken');
    localStorage.removeItem('forumRefreshToken');
    localStorage.removeItem('needsOnboarding');
  },

  setPastes: (pastes: Paste[]) => {
    localStorage.setItem('forumPastes', JSON.stringify(pastes));
  },

  getPastes: (): Paste[] | null => {
    const pastes = localStorage.getItem('forumPastes');
    if (!pastes) return null;
    try {
      return JSON.parse(pastes);
    } catch (e) {
      return null;
    }
  },

  setSavedFilters: (filters: any[]) => {
    localStorage.setItem('forumSavedFilters', JSON.stringify(filters));
  },

  getSavedFilters: (): any[] | null => {
    const filters = localStorage.getItem('forumSavedFilters');
    if (!filters) return null;
    try {
      return JSON.parse(filters);
    } catch (e) {
      return null;
    }
  },
};