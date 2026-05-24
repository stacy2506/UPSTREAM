import { useTheme } from '../contexts/ThemeContext';
import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

interface FooterProps {
  onOpenFeedback?: () => void;
}

export default function Footer({ onOpenFeedback }: FooterProps) {
  const { isDark } = useTheme();
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  // Check if we're in a room view (adjust layout if needed)
  const isInRoom = location.pathname.includes('/room/') || location.pathname.includes('/global-room/');
  
  // Only show footer on the root rooms page
  const shouldShowFooter = location.pathname === '/rooms';

  // Scroll detection to auto-hide/show footer
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY;
      const scrollingUp = currentScrollY < lastScrollY;
      
      // Show footer when scrolling up
      if (scrollingUp) {
        setIsVisible(true);
      } 
      // Hide footer when scrolling down (after scrolling past 50px)
      else if (scrollingDown && currentScrollY > 50) {
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  if (!shouldShowFooter) {
    return null;
  }

  return (
    <footer className={`border-t transition-all duration-300 z-50 relative ${
      isDark 
        ? 'bg-black border-neutral-800' 
        : 'bg-white border-neutral-200'
    } ${isVisible ? 'opacity-100 max-h-20' : 'opacity-0 max-h-0 overflow-hidden'}`}>
      <div className={`${isInRoom ? 'ml-16 max-w-full' : 'max-w-7xl mx-auto'} px-4 sm:px-6 lg:px-8 py-4`}>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className={`text-xs ${
            isDark ? 'text-neutral-500' : 'text-neutral-600'
          }`}>
            © {currentYear} UPSTREAM. All rights reserved.
          </div>
          
          <div className="flex items-center gap-6">
            <a
              href="#"
              className={`text-xs transition-colors ${
                isDark 
                  ? 'text-neutral-400 hover:text-white' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Terms of Service
            </a>
            {onOpenFeedback && (
              <button
                onClick={onOpenFeedback}
                className={`text-xs transition-colors ${
                  isDark 
                    ? 'text-neutral-400 hover:text-white' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Feedback
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}