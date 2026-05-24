import { memo, useMemo } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { CornerDownRight, AtSign } from 'lucide-react';
import { storage } from '../../utils/storage';

interface Message {
  id: number;
  username: string;
  text: string;
  timestamp: string;
  isPM?: boolean;
  imageUrl?: string;
  gifUrl?: string;
  replyTo?: {
    id: number;
    username: string;
    text: string;
    imageUrl?: string;
    gifUrl?: string;
  };
}

interface ChatMessageListProps {
  messages: Message[];
  username: string;
  onReply: (message: Message) => void;
  onMention: (username: string) => void;
  onUserClick: (username: string) => void;
  onImageClick: (url: string) => void;
  isGifUrl: (text: string) => boolean;
}

// Memoized individual message component for better performance
const ChatMessage = memo(({ 
  msg, 
  index, 
  previousUsername,
  isOwnMessage,
  username,
  isDark,
  onReply,
  onMention,
  onUserClick,
  onImageClick,
  isGifUrl,
}: {
  msg: Message;
  index: number;
  previousUsername: string | null;
  isOwnMessage: boolean;
  username: string;
  isDark: boolean;
  onReply: (message: Message) => void;
  onMention: (username: string) => void;
  onUserClick: (username: string) => void;
  onImageClick: (url: string) => void;
  isGifUrl: (text: string) => boolean;
}) => {
  const isGrouped = previousUsername === msg.username;
  const isMentioned = msg.text.includes(`@${username}`);

  return (
    <div 
      key={msg.id}
      id={`message-${msg.id}`}
      className={`flex gap-2 group ${isOwnMessage ? 'justify-end' : 'justify-start'} ${
        isGrouped ? 'mt-0.5' : 'mt-3'
      }`}
    >
      {/* Avatar - only show for others' messages and not grouped */}
      {!isOwnMessage && (
        <div className="w-7 flex-shrink-0">
          {!isGrouped && (
            <button
              onClick={() => onUserClick(msg.username)}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium relative transition-all ${
                isDark 
                  ? 'bg-slate-800 text-slate-300 hover:ring-2 hover:ring-slate-600' 
                  : 'bg-slate-200 text-slate-700 hover:ring-2 hover:ring-slate-300'
              }`}
              title={`View ${msg.username}'s profile`}
            >
              {msg.username[0].toUpperCase()}
            </button>
          )}
        </div>
      )}

      {/* Message bubble */}
      <div className={`flex flex-col max-w-[75%] md:max-w-[60%] ${isOwnMessage ? 'items-end' : 'items-start'}`}>
        {/* Username and timestamp - only for others and not grouped */}
        {!isOwnMessage && !isGrouped && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <button
              onClick={() => onUserClick(msg.username)}
              className={`text-[11px] font-medium hover:underline ${
                isDark ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {msg.username}
            </button>
            <span className={`text-[9px] ${
              isDark ? 'text-slate-600' : 'text-slate-400'
            }`}>
              {msg.timestamp}
            </span>
          </div>
        )}

        {/* Message content bubble */}
        <div className={`rounded-2xl px-3 py-1.5 relative group/bubble transition-all hover:shadow-md ${
          isMentioned
            ? isDark
              ? 'bg-red-950/40 text-white border-2 border-red-900/50'
              : 'bg-red-50 text-slate-900 border-2 border-red-200'
            : isOwnMessage
              ? isDark 
                ? 'bg-white text-black' 
                : 'bg-black text-white'
              : isDark
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-900 border border-slate-200'
        }`}>
          {msg.replyTo && (
            <button
              onClick={() => {
                const element = document.getElementById(`message-${msg.replyTo!.id}`);
                element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Add fancy highlight animation
                if (element) {
                  element.style.transition = 'all 0.3s ease-in-out';
                  element.style.transform = 'scale(1.02)';
                  element.style.boxShadow = isDark 
                    ? '0 0 0 3px rgba(148, 163, 184, 0.4), 0 0 20px rgba(148, 163, 184, 0.3)'
                    : '0 0 0 3px rgba(148, 163, 184, 0.5), 0 0 20px rgba(148, 163, 184, 0.4)';
                  element.style.borderRadius = '16px';
                  
                  setTimeout(() => {
                    element.style.transform = 'scale(1)';
                    element.style.boxShadow = 'none';
                  }, 1500);
                }
              }}
              className={`w-full text-left mb-1.5 px-2 py-1 rounded-lg border-l-2 transition-colors ${
                isOwnMessage
                  ? isDark
                    ? 'bg-slate-200/20 border-slate-400 hover:bg-slate-200/30'
                    : 'bg-white/20 border-slate-400 hover:bg-white/30'
                  : isDark
                    ? 'bg-slate-800/50 border-slate-600 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-400 hover:bg-slate-100'
              }`}
            >
              <div className={`text-[9px] font-medium mb-0.5 ${
                isOwnMessage
                  ? isDark ? 'text-slate-400' : 'text-slate-300'
                  : isDark ? 'text-slate-400' : 'text-slate-600'
              }`}>
                {msg.replyTo.username}
              </div>
              {msg.replyTo.gifUrl ? (
                <img 
                  src={msg.replyTo.gifUrl} 
                  alt="GIF" 
                  className="max-w-[60px] max-h-[45px] h-auto rounded cursor-pointer object-cover" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onImageClick(msg.replyTo!.gifUrl!);
                  }}
                />
              ) : msg.replyTo.imageUrl ? (
                <img 
                  src={msg.replyTo.imageUrl} 
                  alt="Attachment" 
                  className="max-w-[60px] max-h-[45px] h-auto rounded cursor-pointer object-cover" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onImageClick(msg.replyTo!.imageUrl!);
                  }}
                />
              ) : isGifUrl(msg.replyTo.text) ? (
                <img 
                  src={msg.replyTo.text} 
                  alt="GIF" 
                  className="max-w-[60px] max-h-[45px] h-auto rounded cursor-pointer object-cover" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onImageClick(msg.replyTo!.text);
                  }}
                />
              ) : (
                <p className={`text-[10px] line-clamp-1 ${
                  isOwnMessage
                    ? isDark ? 'text-slate-400' : 'text-slate-300'
                    : isDark ? 'text-slate-500' : 'text-slate-600'
                }`}>
                  {msg.replyTo.text}
                </p>
              )}
            </button>
          )}
          
          {/* Message content */}
          {msg.gifUrl ? (
            <img 
              src={msg.gifUrl} 
              alt="GIF" 
              className="max-w-[280px] max-h-[280px] md:max-w-[320px] md:max-h-[320px] h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity object-cover" 
              onClick={() => onImageClick(msg.gifUrl!)}
            />
          ) : msg.imageUrl ? (
            <img 
              src={msg.imageUrl} 
              alt="Attachment" 
              className="max-w-[280px] max-h-[280px] md:max-w-[320px] md:max-h-[320px] h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity object-cover" 
              onClick={() => onImageClick(msg.imageUrl!)}
            />
          ) : isGifUrl(msg.text) ? (
            <img 
              src={msg.text} 
              alt="GIF" 
              className="max-w-[280px] max-h-[280px] md:max-w-[320px] md:max-h-[320px] h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity object-cover" 
              onClick={() => onImageClick(msg.text)}
            />
          ) : msg.text ? (
            <p className="text-[13px] leading-relaxed break-words">
              {msg.text}
            </p>
          ) : null}

          {/* Timestamp at bottom left inside bubble */}
          <div className={`text-[9px] mt-1 ${
            isOwnMessage
              ? isDark ? 'text-slate-600' : 'text-slate-300'
              : isDark ? 'text-slate-600' : 'text-slate-400'
          }`}>
            {msg.timestamp}
          </div>

          {/* Action buttons - appear on hover */}
          <div className={`absolute top-0 flex gap-0.5 opacity-0 group-hover/bubble:opacity-100 transition-opacity ${
            isOwnMessage ? '-left-14' : '-right-14'
          }`}>
            <button
              onClick={() => onReply(msg)}
              className={`p-1.5 rounded-full transition-all ${
                isDark 
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white' 
                  : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
              }`}
              title="Reply"
            >
              <CornerDownRight className="w-3 h-3" />
            </button>
            <button
              onClick={() => onMention(msg.username)}
              className={`p-1.5 rounded-full transition-all ${
                isDark 
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white' 
                  : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
              }`}
              title="Mention"
            >
              <AtSign className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Avatar - only show for own messages and not grouped */}
      {isOwnMessage && (
        <div className="w-7 flex-shrink-0">
          {!isGrouped && (
            <button
              onClick={() => onUserClick(msg.username)}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium relative transition-all ${
                isDark 
                  ? 'bg-slate-700 text-white hover:ring-2 hover:ring-slate-600' 
                  : 'bg-slate-800 text-white hover:ring-2 hover:ring-slate-600'
              }`}
              title={`View your profile`}
            >
              {msg.username[0].toUpperCase()}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

ChatMessage.displayName = 'ChatMessage';

function ChatMessageList({
  messages,
  username,
  onReply,
  onMention,
  onUserClick,
  onImageClick,
  isGifUrl,
}: ChatMessageListProps) {
  const { isDark } = useTheme();

  // Memoize the rendered messages for better performance
  const renderedMessages = useMemo(() => {
    return messages.map((msg, index) => {
      const previousMsg = index > 0 ? messages[index - 1] : null;
      const isOwnMessage = msg.username === username;
      
      return (
        <ChatMessage
          key={msg.id}
          msg={msg}
          index={index}
          previousUsername={previousMsg?.username || null}
          isOwnMessage={isOwnMessage}
          username={username}
          isDark={isDark}
          onReply={onReply}
          onMention={onMention}
          onUserClick={onUserClick}
          onImageClick={onImageClick}
          isGifUrl={isGifUrl}
        />
      );
    });
  }, [messages, username, isDark, onReply, onMention, onUserClick, onImageClick, isGifUrl]);

  return (
    <div className="space-y-0.5">
      {renderedMessages}
    </div>
  );
}

export default memo(ChatMessageList);
