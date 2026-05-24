import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { storage } from '../utils/storage';
import { api } from '../services/api-rest';
import { UserProfile } from '../types/user';
import APP_CONFIG from '../config/app.config';

// ==================== TYPES ====================

interface AppContextType {
  // Auth State
  isAuthenticated: boolean;
  user: UserProfile | null;
  needsOnboarding: boolean;
  showUserAgreement: boolean;
  
  // Room State
  currentRoomId: string | null;
  currentView: 'chat' | 'questions' | 'memes';
  
  // Loading & Error States
  isLoading: boolean;
  error: string | null;
  
  // Auth Actions
  login: (user: UserProfile) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  acceptUserAgreement: () => void;
  completeOnboarding: () => void;
  
  // Room Actions
  setCurrentRoom: (roomId: string) => void;
  setCurrentView: (view: 'chat' | 'questions' | 'memes') => void;
  
  // Utility Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Data refresh
  refreshUser: () => Promise<void>;
}

// ==================== CONTEXT ====================

const AppContext = createContext<AppContextType | undefined>(undefined);

// ==================== PROVIDER ====================

export function AppProvider({ children }: { children: ReactNode }) {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [showUserAgreement, setShowUserAgreement] = useState(false);
  
  // Room State
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'chat' | 'questions' | 'memes'>('questions');
  
  // Loading & Error States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==================== INITIALIZATION ====================
  
  useEffect(() => {
    // Initialize app state from storage
    const initializeApp = () => {
      const authenticated = storage.isAuthenticated();
      const storedUser = storage.getUser();
      const hasAcceptedAgreement = localStorage.getItem('userAgreementAccepted') === 'true';
      const needsOnboard = localStorage.getItem('needsOnboarding') === 'true';

      setIsAuthenticated(authenticated);
      setUser(storedUser);
      setNeedsOnboarding(needsOnboard);

      // Show user agreement if authenticated but not accepted yet
      if (authenticated && !hasAcceptedAgreement) {
        console.log('[AppContext] User needs to accept agreement');
        setShowUserAgreement(true);
      }

      // Restore last room and view from localStorage
      const lastRoom = localStorage.getItem('lastRoomId');
      const lastView = localStorage.getItem('lastView') as 'chat' | 'questions' | 'memes';
      
      if (lastRoom) {
        setCurrentRoomId(lastRoom);
      }
      
      if (lastView) {
        setCurrentView(lastView);
      }

      console.log('[AppContext] Initialized', {
        authenticated,
        user: storedUser?.username,
        needsOnboarding: needsOnboard,
      });
    };

    initializeApp();
  }, []);

  // ==================== AUTH ACTIONS ====================

  const login = useCallback((newUser: UserProfile) => {
    console.log('[AppContext] User logged in', { username: newUser.username });
    
    storage.setUser(newUser);
    setUser(newUser);
    setIsAuthenticated(true);

    // Check if user agreement has been accepted
    const hasAcceptedAgreement = localStorage.getItem('userAgreementAccepted') === 'true';
    if (!hasAcceptedAgreement) {
      setShowUserAgreement(true);
    }
  }, []);

  const logout = useCallback(() => {
    console.log('[AppContext] User logged out');
    
    storage.clearAuth();
    setUser(null);
    setIsAuthenticated(false);
    setNeedsOnboarding(false);
    setCurrentRoomId(null);
    
    // Clear room/view state
    localStorage.removeItem('lastRoomId');
    localStorage.removeItem('lastView');
    localStorage.removeItem('needsOnboarding');
    
    // Keep userAgreementAccepted so they don't see it again on next login
  }, []);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...updates };
    storage.setUser(updatedUser);
    setUser(updatedUser);
    
    console.log('[AppContext] User updated', updates);
  }, [user]);

  const acceptUserAgreement = useCallback(() => {
    console.log('[AppContext] User accepted agreement');
    localStorage.setItem('userAgreementAccepted', 'true');
    setShowUserAgreement(false);
  }, []);

  const completeOnboarding = useCallback(() => {
    console.log('[AppContext] Onboarding completed');
    localStorage.removeItem('needsOnboarding');
    setNeedsOnboarding(false);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const profileData = await api.users.getProfile(user.username);
      
      const updatedUser = {
        ...user,
        ...profileData.user,
      };
      
      storage.setUser(updatedUser);
      setUser(updatedUser);
      
      console.log('[AppContext] User refreshed');
    } catch (err: any) {
      console.error('[AppContext] Failed to refresh user:', err);
      setError(err.message || 'Failed to refresh user data');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // ==================== ROOM ACTIONS ====================

  const setRoom = useCallback((roomId: string) => {
    setCurrentRoomId(roomId);
    localStorage.setItem('lastRoomId', roomId);
    console.log('[AppContext] Room changed to', roomId);
  }, []);

  const setView = useCallback((view: 'chat' | 'questions' | 'memes') => {
    setCurrentView(view);
    localStorage.setItem('lastView', view);
    console.log('[AppContext] View changed to', view);
  }, []);

  // ==================== UTILITY ACTIONS ====================

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ==================== CONTEXT VALUE ====================

  const value: AppContextType = {
    // Auth State
    isAuthenticated,
    user,
    needsOnboarding,
    showUserAgreement,
    
    // Room State
    currentRoomId,
    currentView,
    
    // Loading & Error States
    isLoading,
    error,
    
    // Auth Actions
    login,
    logout,
    updateUser,
    acceptUserAgreement,
    completeOnboarding,
    
    // Room Actions
    setCurrentRoom: setRoom,
    setCurrentView: setView,
    
    // Utility Actions
    setLoading: setIsLoading,
    setError,
    clearError,
    
    // Data refresh
    refreshUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// ==================== HOOK ====================

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

// ==================== UTILITY HOOKS ====================

/**
 * Hook to check if user is in a specific room
 */
export function useIsInRoom(roomId: string): boolean {
  const { currentRoomId } = useApp();
  return currentRoomId === roomId;
}

/**
 * Hook to get current room data
 */
export function useCurrentRoom() {
  const { currentRoomId } = useApp();
  
  if (!currentRoomId) {
    return null;
  }
  
  // Rooms are managed separately - this is just for context
  return { id: currentRoomId };
}

/**
 * Hook to check if current view matches
 */
export function useIsView(view: 'chat' | 'questions' | 'memes'): boolean {
  const { currentView } = useApp();
  return currentView === view;
}

/**
 * Hook for protected actions (requires auth)
 */
export function useProtectedAction() {
  const { isAuthenticated, setError } = useApp();
  
  return useCallback((action: () => void | Promise<void>, errorMessage = 'You must be logged in to do that') => {
    if (!isAuthenticated) {
      setError(errorMessage);
      return;
    }
    
    return action();
  }, [isAuthenticated, setError]);
}