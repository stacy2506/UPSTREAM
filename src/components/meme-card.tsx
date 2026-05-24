import { useState } from 'react';
import { Share2, Smile } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { UploadedMeme } from './meme-upload-modal';

interface MemeCardProps {
  meme: UploadedMeme;
  onReact?: (memeId: string, emoji: string) => void;
  onDelete?: (memeId: string) => void;
}

const quickReactions = ['😂', '💀', '🔥', '❤️', '👍', '😭'];

export default function MemeCard({ meme, onReact, onDelete }: MemeCardProps) {
  const { isDark } = useTheme();
  const [showReactions, setShowReactions] = useState(false);
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);

  const handleReact = (emoji: string) => {
    setSelectedReaction(emoji);
    if (onReact) {
      onReact(meme.id, emoji);
    }
    setShowReactions(false);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/meme/${meme.id}`;
    try {
      await navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      className={`rounded-2xl overflow-hidden transition-all duration-500 max-w-2xl mx-auto ${
        isDark
          ? 'bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800'
          : 'bg-gradient-to-b from-white to-neutral-50 border border-neutral-200 shadow-sm hover:shadow-lg'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-base transition-all duration-500 ${
              isDark
                ? 'bg-gradient-to-br from-neutral-700 to-neutral-800'
                : 'bg-gradient-to-br from-neutral-200 to-neutral-300'
            }`}
          >
            <span className={`transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              {meme.username[0].toUpperCase()}
            </span>
          </div>
          <div>
            <p className={`transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              {meme.username}
            </p>
            <p className={`text-sm transition-colors duration-500 ${
              isDark ? 'text-neutral-500' : 'text-neutral-500'
            }`}>
              {formatTimestamp(meme.timestamp)}
            </p>
          </div>
        </div>
      </div>

      {/* Title */}
      {meme.title && (
        <div className="px-6 pb-4">
          <h3 className={`text-lg transition-colors duration-500 ${
            isDark ? 'text-white' : 'text-neutral-900'
          }`}>
            {meme.title}
          </h3>
        </div>
      )}

      {/* Image - LARGE */}
      <div className={`relative transition-all duration-500 ${
        isDark ? 'bg-neutral-950' : 'bg-neutral-100'
      }`}>
        <img
          src={meme.imageUrl}
          alt={meme.title}
          className="w-full max-h-[800px] object-contain"
          loading="lazy"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6 p-6">
        <div className="relative">
          <button
            onClick={() => setShowReactions(!showReactions)}
            className={`flex items-center gap-3 transition-all duration-500 ${
              selectedReaction
                ? 'scale-110'
                : isDark
                ? 'text-neutral-400 hover:text-white'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {selectedReaction ? (
              <span className="text-2xl">{selectedReaction}</span>
            ) : (
              <Smile className="w-6 h-6" />
            )}
          </button>
          {showReactions && (
            <div className={`absolute bottom-full left-0 mb-2 p-3 rounded-xl shadow-2xl border flex gap-2 transition-all duration-500 ${
              isDark
                ? 'bg-neutral-900 border-neutral-800'
                : 'bg-white border-neutral-200'
            }`}>
              {quickReactions.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReact(emoji)}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={handleShare}
          className={`flex items-center gap-3 transition-all duration-500 ${
            isDark
              ? 'text-neutral-400 hover:text-white'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <Share2 className="w-6 h-6" />
        </button>
      </div>

      {/* Tags */}
      {meme.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 px-6 pb-6">
          {meme.tags.map((tag) => (
            <span
              key={tag}
              className={`px-4 py-2 rounded-lg transition-all duration-500 ${
                isDark
                  ? 'bg-neutral-800 text-neutral-400'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}