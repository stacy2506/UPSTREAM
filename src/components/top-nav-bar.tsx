import { MessageSquare, Moon, Sun, ChevronDown, UserCircle2, LogOut, GitMerge, Grid2x2, Clock, HeartHandshake } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useApp } from '../contexts/AppContext';
import { useState, useRef, useEffect } from 'react';

const rooms = [
  { id: 'compsci', name: 'Computer Science', emoji: '💻' },
  { id: 'engineering', name: 'Engineering', emoji: '⚙️' },
  { id: 'chemistry', name: 'Chemistry', emoji: '🧪' },
  { id: 'mathematics', name: 'Mathematics', emoji: '📐' },
  { id: 'physics', name: 'Physics', emoji: '⚛️' },
  { id: 'biology', name: 'Biology', emoji: '🧬' },
];

// Utility to manage recent rooms in localStorage
const getRecentRooms = (): string[] => {
  try {
    const recent = localStorage.getItem('recentRooms');
    return recent ? JSON.parse(recent) : [];
  } catch {
    return [];
  }
};

const addRecentRoom = (roomId: string) => {
  const recent = getRecentRooms();
  // Remove if already exists
  const filtered = recent.filter(id => id !== roomId);
  // Add to front
  const updated = [roomId, ...filtered].slice(0, 3); // Keep only 3 most recent
  localStorage.setItem('recentRooms', JSON.stringify(updated));
};

interface TopNavBarProps {
  onLogout: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  onOpenFeedback?: () => void; // New prop for feedback
}

export default function TopNavBar({ onLogout, onToggleSidebar, isSidebarOpen, onOpenFeedback }: TopNavBarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const user = useApp().user;
  const username = user?.username || 'User';
  
  const [recentDropdownOpen, setRecentDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentRooms, setRecentRooms] = useState<string[]>([]);
  
  // Check if we're in a global room
  const isInGlobalRoom = location.pathname.includes('/global-room/');
  
  const recentDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Get current room from URL
  const currentRoomId = location.pathname.match(/\/room\/([^/]+)/)?.[1];

  // Track recent rooms when room changes
  useEffect(() => {
    if (currentRoomId) {
      addRecentRoom(currentRoomId);
      setRecentRooms(getRecentRooms());
    }
  }, [currentRoomId]);

  // Load recent rooms on mount
  useEffect(() => {
    setRecentRooms(getRecentRooms());
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (recentDropdownRef.current && !recentDropdownRef.current.contains(event.target as Node)) {
        setRecentDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoomSelect = (roomId: string) => {
    navigate(`/room/${roomId}`);
    setRecentDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    onLogout();
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <nav className={`sticky top-0 z-50 border-b transition-colors duration-500 ${
      isDark 
        ? 'bg-neutral-950/95 border-neutral-800 backdrop-blur-sm' 
        : 'bg-white/95 border-neutral-200 backdrop-blur-sm'
    }`}>
      <div className="px-4 h-14 flex items-center justify-between gap-4">
        {/* Left Section */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Logo */}
          <button
            onClick={() => navigate('/rooms')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <GitMerge className={`w-5 h-5 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            <span className={`hidden md:block text-sm ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              UPSTREAM
            </span>
          </button>

          {/* Recent Rooms - Mobile Icon Only (LEFT SIDE) */}
          {recentRooms.length > 0 && (
            <div ref={recentDropdownRef} className="relative md:hidden">
              <button
                onClick={() => setRecentDropdownOpen(!recentDropdownOpen)}
                className={`p-2 rounded-lg transition-colors ${
                  isDark 
                    ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
                title="Recent Rooms"
              >
                <Clock className="w-4 h-4" />
              </button>
              
              {/* Mobile Dropdown for Recent Rooms */}
              {recentDropdownOpen && (
                <div className={`absolute top-full left-0 mt-2 w-56 rounded-lg border shadow-lg overflow-hidden z-50 ${
                  isDark 
                    ? 'bg-neutral-900 border-neutral-800' 
                    : 'bg-white border-neutral-200'
                }`}>
                  <div className={`px-3 py-2 text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                    Recent Rooms
                  </div>
                  {recentRooms.map((roomId) => {
                    const room = rooms.find(r => r.id === roomId);
                    if (!room) return null;
                    return (
                      <button
                        key={roomId}
                        onClick={() => handleRoomSelect(roomId)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                          currentRoomId === roomId
                            ? isDark 
                              ? 'bg-white text-black' 
                              : 'bg-neutral-900 text-white'
                            : isDark 
                              ? 'text-neutral-300 hover:bg-neutral-800 hover:text-white' 
                              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                        }`}
                      >
                        <span className="text-base">{room.emoji}</span>
                        <span>{room.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Profile - Mobile Icon Only (LEFT SIDE) */}
          <button
            onClick={() => navigate('/dashboard')}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              location.pathname === '/dashboard'
                ? isDark 
                  ? 'bg-white text-black' 
                  : 'bg-neutral-900 text-white'
                : isDark 
                  ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
            }`}
            title="Profile"
          >
            <UserCircle2 className="w-4 h-4" />
          </button>

          {/* Rooms Link - Desktop */}
          <button
            onClick={() => navigate('/rooms')}
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
              location.pathname === '/rooms'
                ? isDark 
                  ? 'bg-white text-black' 
                  : 'bg-neutral-900 text-white'
                : isDark 
                  ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            <span>Rooms</span>
          </button>

          {/* Recent Rooms Dropdown - Desktop (only show if there are recent rooms) */}
          {recentRooms.length > 0 && (
            <div ref={recentDropdownRef} className="hidden md:block relative">
              <button
                onClick={() => setRecentDropdownOpen(!recentDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  isDark 
                    ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Recent</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${recentDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {recentDropdownOpen && (
                <div className={`absolute top-full left-0 mt-2 w-56 rounded-lg border shadow-lg overflow-hidden ${
                  isDark 
                    ? 'bg-neutral-900 border-neutral-800' 
                    : 'bg-white border-neutral-200'
                }`}>
                  <div className={`px-3 py-2 text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                    Recent Rooms
                  </div>
                  {recentRooms.map((roomId) => {
                    const room = rooms.find(r => r.id === roomId);
                    if (!room) return null;
                    return (
                      <button
                        key={roomId}
                        onClick={() => handleRoomSelect(roomId)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                          currentRoomId === roomId
                            ? isDark 
                              ? 'bg-white text-black' 
                              : 'bg-neutral-900 text-white'
                            : isDark 
                              ? 'text-neutral-300 hover:bg-neutral-800 hover:text-white' 
                              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                        }`}
                      >
                        <span className="text-base">{room.emoji}</span>
                        <span>{room.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Dashboard Link - Desktop */}
          <button
            onClick={() => navigate('/dashboard')}
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
              location.pathname === '/dashboard'
                ? isDark 
                  ? 'bg-white text-black' 
                  : 'bg-neutral-900 text-white'
                : isDark 
                  ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
            }`}
          >
            <UserCircle2 className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle - Desktop */}
          <button
            onClick={toggleTheme}
            className={`hidden md:flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${
              isDark 
                ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
            }`}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Feedback Button - Desktop */}
          {onOpenFeedback && (
            <button
              onClick={onOpenFeedback}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                isDark 
                  ? 'text-neutral-400 hover:bg-neutral-900 hover:text-white' 
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
              title="Feedback & Support"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Feedback</span>
            </button>
          )}

          {/* Profile Dropdown */}
          <div ref={profileDropdownRef} className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                isDark 
                  ? 'hover:bg-neutral-900 text-white' 
                  : 'hover:bg-neutral-100 text-neutral-900'
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
                isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'
              }`}>
                {username[0].toUpperCase()}
              </div>
              <span className="hidden sm:inline">{username}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown Menu */}
            {profileDropdownOpen && (
              <div className={`absolute top-full right-0 mt-2 w-48 rounded-lg border shadow-lg overflow-hidden ${
                isDark 
                  ? 'bg-neutral-900 border-neutral-800' 
                  : 'bg-white border-neutral-200'
              }`}>
                <div className={`px-3 py-2 border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
                  <p className={`text-xs ${isDark ? 'text-white' : 'text-neutral-900'}`}>{username}</p>
                  <p className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Online</p>
                </div>
                
                <button
                  onClick={() => {
                    navigate('/dashboard');
                    setProfileDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                    isDark 
                      ? 'text-neutral-300 hover:bg-neutral-800 hover:text-white' 
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  <UserCircle2 className="w-4 h-4" />
                  <span>Profile</span>
                </button>

                <button
                  onClick={toggleTheme}
                  className={`md:hidden w-full flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                    isDark 
                      ? 'text-neutral-300 hover:bg-neutral-800 hover:text-white' 
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                <div className={`border-t ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
                  <button
                    onClick={handleLogout}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                      isDark 
                        ? 'text-red-400 hover:bg-neutral-800 hover:text-red-300' 
                        : 'text-red-600 hover:bg-neutral-100 hover:text-red-700'
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={`md:hidden border-t ${isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-white'}`}>
          <div className="p-4 space-y-2">
            {/* Room Selector */}
            <div>
              <p className={`text-xs px-2 py-1 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                STEM Rooms
              </p>
              {rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => handleRoomSelect(room.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-colors ${
                    currentRoomId === room.id
                      ? isDark 
                        ? 'bg-white text-black' 
                        : 'bg-neutral-900 text-white'
                      : isDark 
                        ? 'text-neutral-300 hover:bg-neutral-900 hover:text-white' 
                        : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  <span className="text-base">{room.emoji}</span>
                  <span>{room.name}</span>
                </button>
              ))}
            </div>

            {/* Dashboard */}
            <button
              onClick={() => {
                navigate('/dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-colors ${
                location.pathname === '/dashboard'
                  ? isDark 
                    ? 'bg-white text-black' 
                    : 'bg-neutral-900 text-white'
                  : isDark 
                    ? 'text-neutral-300 hover:bg-neutral-900 hover:text-white' 
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <UserCircle2 className="w-4 h-4" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}