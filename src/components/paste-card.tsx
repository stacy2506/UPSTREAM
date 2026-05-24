import { useNavigate } from 'react-router-dom';
import { MessageCircle, Eye, CheckCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Paste } from '../types/paste';
import MarkdownContent from './markdown-content';
import { useState } from 'react';
import UserProfileModal from './user-profile-modal';

interface PasteCardProps {
  paste: Paste;
}

export default function PasteCard({ paste }: PasteCardProps) {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [selectedUserProfile, setSelectedUserProfile] = useState<string | null>(null);

  // Truncate description to first 200 characters
  const truncatedContent = paste.content.length > 200 
    ? paste.content.substring(0, 200) + '...' 
    : paste.content;

  const handleClick = () => {
    navigate(`/room/${paste.roomId}/paste/${paste.id}`);
  };

  const hasAcceptedAnswer = paste.replies.some(r => r.id === 1); // Mock check

  return (
    <>
      <div
        onClick={handleClick}
        className={`group rounded-md p-2.5 sm:p-3 md:p-4 mb-2 md:mb-3 border transition-all duration-200 cursor-pointer hover:shadow-lg ${ 
          isDark 
            ? 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900' 
            : 'bg-white border-neutral-200 hover:border-neutral-300 shadow-sm hover:shadow-md'
        }`}
      >
        {/* Header with status indicators */}
        <div className="flex items-start gap-1.5 sm:gap-2 md:gap-3 mb-1 sm:mb-1.5 md:mb-2">
          {/* Stats - Ultra compact on mobile */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-shrink-0">
            <div className={`flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs transition-colors ${ 
              hasAcceptedAnswer
                ? isDark ? 'bg-green-900/30 text-green-400 border border-green-700' : 'bg-green-100 text-green-800 border border-green-300'
                : paste.replies.length > 0
                  ? isDark ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-200 text-neutral-700'
                  : isDark ? 'bg-neutral-800 text-neutral-600' : 'bg-neutral-200 text-neutral-600'
            }`}>
              {hasAcceptedAnswer && <CheckCircle className="w-3 h-3 hidden sm:block" />}
              <MessageCircle className="w-3 h-3" />
              <span className="font-medium">{paste.replies.length}</span>
            </div>
            
            <div className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-md ${
              isDark ? 'bg-neutral-800 text-neutral-500' : 'bg-neutral-200 text-neutral-700'
            }`}>
              <Eye className="w-3 h-3" />
              <span className="font-medium text-xs">{paste.views}</span>
            </div>
          </div>
          
          {/* Timestamp - Hidden on very small screens */}
          <div className="ml-auto flex-shrink-0 hidden sm:block">
            <span className={`text-[10px] sm:text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-500'}`}>
              {paste.timestamp}
            </span>
          </div>
        </div>

        {/* Title - Larger on mobile for readability */}
        <h3 className={`text-sm sm:text-sm md:text-sm mb-1 sm:mb-1.5 md:mb-2 group-hover:underline transition-colors leading-tight sm:leading-snug ${
          isDark ? 'text-white' : 'text-neutral-900'
        }`}>
          {paste.title}
        </h3>

        {/* Description Preview - Hidden on very small screens to save space */}
        <div className={`hidden sm:block mb-1.5 md:mb-2 line-clamp-2 overflow-hidden ${
          isDark ? 'text-neutral-400' : 'text-neutral-700'
        }`}>
          <MarkdownContent content={truncatedContent} compact={true} />
        </div>

        {/* Footer: Tags and Author - Simplified for mobile */}
        <div className={`flex items-center justify-between gap-1.5 md:gap-2 pt-1 sm:pt-1.5 md:pt-2 border-t ${
          isDark ? 'border-neutral-800' : 'border-neutral-200'
        }`}>
          {/* Tags - Show only 2 on small screens */}
          <div className="flex flex-wrap gap-1 md:gap-1.5 flex-1 min-w-0">
            {paste.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className={`px-1.5 sm:px-2 py-0.5 rounded text-xs sm:text-xs transition-colors duration-500 whitespace-nowrap ${
                  isDark 
                    ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700' 
                    : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                }`}
              >
                {tag}
              </span>
            ))}
            {paste.tags.length > 2 && (
              <span className={`px-1.5 py-0.5 text-xs ${
                isDark ? 'text-neutral-500' : 'text-neutral-500'
              }`}>
                +{paste.tags.length - 2}
              </span>
            )}
          </div>
          
          {/* Author - Smaller on mobile */}
          <div className={`text-xs sm:text-xs flex-shrink-0 ${
            isDark ? 'text-neutral-500' : 'text-neutral-600'
          }`}>
            <span
              className={`transition-colors duration-500 cursor-pointer hover:underline ${
                isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-700 hover:text-neutral-900'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedUserProfile(paste.username);
              }}
            >
              {paste.username}
            </span>
          </div>
        </div>
      </div>

      {/* User Profile Modal */}
      {selectedUserProfile && (
        <UserProfileModal
          username={selectedUserProfile}
          onClose={() => setSelectedUserProfile(null)}
        />
      )}
    </>
  );
}