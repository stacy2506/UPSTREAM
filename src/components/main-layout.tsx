import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, MessageSquare, Users, LogOut, Moon, Sun, ImageIcon, Sparkles, User } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useApp } from '../contexts/AppContext';
import React from 'react';
import TopNavBar from './top-nav-bar';
import FeedbackModal from './feedback-modal';
import Footer from './Footer';
import { useFeedbackPrompt } from '../hooks/useFeedbackPrompt';

interface MainLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

export default function MainLayout({ children, onLogout }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start collapsed
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { user } = useApp(); // ✨ Using AppContext instead of storage
  const username = user?.username || 'User';

  // Auto feedback prompt
  const { showFeedbackPrompt, closeFeedbackPrompt } = useFeedbackPrompt();

  // Determine if sidebar should show expanded state
  const showExpanded = sidebarOpen || sidebarHovered;
  
  // Auto-collapse sidebar when in room view
  const isInRoom = location.pathname.includes('/room/');
  
  // Auto-collapse effect on navigation
  useEffect(() => {
    if (isInRoom) {
      setSidebarOpen(false);
    }
  }, [isInRoom]);

  const navItems = [
    { name: 'Rooms', path: '/rooms', icon: Users },
    { name: 'Profile', path: '/dashboard', icon: User },
  ];

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const handleOpenFeedback = () => {
    setShowFeedback(true);
    closeFeedbackPrompt(); // Close auto prompt if open
  };

  const handleCloseFeedback = () => {
    setShowFeedback(false);
    closeFeedbackPrompt();
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${
      isDark ? 'bg-black' : 'bg-neutral-50'
    }`}>
      {/* Top Navigation Bar */}
      <TopNavBar 
        onLogout={handleLogout} 
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isSidebarOpen={sidebarOpen}
        onOpenFeedback={handleOpenFeedback}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        
        {/* Footer */}
        <Footer onOpenFeedback={handleOpenFeedback} />
      </div>

      {/* Feedback Modal - Auto prompt OR manual */}
      {(showFeedback || showFeedbackPrompt) && (
        <FeedbackModal
          onClose={handleCloseFeedback}
          isAutoPrompt={showFeedbackPrompt}
        />
      )}
    </div>
  );
}