import { useNavigate } from 'react-router-dom';
import { Users, ArrowRight, Circle, ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { rooms } from '../data/rooms';
import { ImageWithFallback } from './figma/ImageWithFallback';
import CookiePolicyBanner from './shared/CookiePolicyBanner';

export default function RoomsPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  useEffect(() => {
    // Show cookie banner on first visit to rooms page
    const hasSeenCookieBanner = localStorage.getItem('cookiesAccepted');
    if (!hasSeenCookieBanner) {
      console.log('[ROOMS] First visit - showing cookie banner');
      setShowCookieBanner(true);
    }
  }, []);

  return (
    <div className={`p-6 transition-colors duration-500 ${isDark ? 'bg-black' : 'bg-neutral-50'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-xl mb-2 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>Available Rooms</h1>
          <p className={`text-sm transition-colors duration-500 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
            Join a room to start collaborating with the STEM community.
          </p>
        </div>

        {/* Rooms List - Wide Cards */}
        <div className="space-y-5">
          {/* Regular Room Cards */}
          {rooms.map((room) => (
            <div
              key={room.id}
              onClick={() => navigate(`/room/${room.id}`)}
              className={`rounded-xl border overflow-hidden hover:shadow-2xl transition-all duration-500 cursor-pointer group ${
                isDark 
                  ? 'bg-gradient-to-br from-neutral-900 to-neutral-950 border-neutral-800 hover:border-neutral-700' 
                  : 'bg-gradient-to-br from-white to-neutral-50 border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <div className="flex">
                {/* Image Section - Hidden on small screens below 435px */}
                <div className="hidden min-[435px]:block w-56 h-40 overflow-hidden flex-shrink-0">
                  <ImageWithFallback
                    src={room.imageUrl}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* Content Section */}
                <div className="flex-1 p-4 sm:p-6 flex flex-col min-[435px]:flex-row items-start min-[435px]:items-center justify-between gap-3 min-[435px]:gap-0">
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                      <div className="flex-1">
                        <h3 className={`text-sm sm:text-base mb-1 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                          {room.name}
                        </h3>
                        <div className="flex items-center gap-3 sm:gap-4 mt-1">
                          {/* Hide members on very small screens, show only active users */}
                          <div className={`hidden min-[435px]:flex items-center gap-1.5 text-xs transition-colors duration-500 ${
                            isDark ? 'text-neutral-500' : 'text-neutral-600'
                          }`}>
                            <Users className="w-4 h-4" />
                            <span>{room.members} members</span>
                          </div>
                          <div className={`flex items-center gap-1.5 text-xs transition-colors duration-500 ${
                            isDark ? 'text-neutral-400' : 'text-neutral-700'
                          }`}>
                            <Circle className="w-2.5 h-2.5 fill-current" />
                            <span>{room.activeUsers} active now</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed line-clamp-2 transition-colors duration-500 ${
                      isDark ? 'text-neutral-500' : 'text-neutral-600'
                    }`}>
                      {room.description}
                    </p>
                  </div>

                  {/* Join Button - Full width on small screens */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/room/${room.id}`);
                    }}
                    className={`w-full min-[435px]:w-auto min-[435px]:ml-6 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm rounded-lg transition-all duration-500 ${
                      isDark
                        ? 'bg-white text-black hover:bg-neutral-200'
                        : 'bg-neutral-900 text-white hover:bg-neutral-800'
                    }`}
                  >
                    <span>Join Room</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Cookie Policy Banner - Shows on first visit to rooms */}
      <CookiePolicyBanner shouldShow={showCookieBanner} />
    </div>
  );
}