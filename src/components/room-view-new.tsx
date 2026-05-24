import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, MessageSquare, Send, Reply, X, ChevronDown, MessagesSquare, Globe } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import { Paste } from '../types/paste';
import { Message } from '../types/message';
import { Meme } from '../types/meme';
import CreatePasteModalFullscreen from './create-paste-modal-fullscreen';
import GifPicker from './gif-picker';
import RoomMemesView from './room-memes-view';
import UserProfileModal from './user-profile-modal';
import MindboardEnhanced from './mindboard-enhanced';
import ChatMessageList from './chat/ChatMessageList';
import DiscussionsPanel from './discussions/DiscussionsPanel';
import GlobalRoomsList from './global-rooms-list';
// DUMMY DATA - Remove for production (see /data/README.md)
import DUMMY_MESSAGES from '../data/dummy-messages';
import DUMMY_QUESTIONS from '../data/dummy-questions';

const rooms: { id: string; name: string; color: string }[] = [
  { id: 'compsci', name: 'Computer Science', color: 'bg-slate-500' },
  { id: 'engineering', name: 'Engineering', color: 'bg-slate-500' },
  { id: 'chemistry', name: 'Chemistry', color: 'bg-slate-500' },
  { id: 'mathematics', name: 'Mathematics', color: 'bg-slate-500' },
  { id: 'physics', name: 'Physics', color: 'bg-slate-500' },
  { id: 'biology', name: 'Biology', color: 'bg-slate-500' },
];

export default function RoomView() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const user = storage.getUser();
  const username = user?.username || 'User';
  const { isDark } = useTheme();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const room = rooms.find((r) => r.id === roomId);

  // Chat states
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [rateLimitWarning, setRateLimitWarning] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState(0);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  
  // User profile modal state
  const [selectedUserProfile, setSelectedUserProfile] = useState<string | null>(null);
  
  // Navigation state
  // CHAT COMMENTED OUT - Will be used for DM system in future
  // const [activeView, setActiveView] = useState<'mindboard' | 'chat' | 'discussions' | 'global-rooms'>('mindboard');
  const [activeView, setActiveView] = useState<'mindboard' | 'discussions' | 'global-rooms'>('mindboard');
  
  // Image lightbox state
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  
  // Paste states
  const [pastes, setPastes] = useState<Paste[]>([]);
  const [showCreatePaste, setShowCreatePaste] = useState(false);

  // Meme states
  const [memes, setMemes] = useState<Meme[]>([]);
  const [showMemeUpload, setShowMemeUpload] = useState(false);

  // Auto-resize textarea like WhatsApp/IG
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [chatMessage]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      // Load questions/pastes
      const storedPastes = storage.getPastes();
      if (storedPastes && storedPastes.length > 0) {
        setPastes(storedPastes.filter(p => p.roomId === roomId));
      } else {
        // Use dummy questions filtered by room
        const roomQuestions = DUMMY_QUESTIONS
          .filter(q => q.roomId === roomId)
          .map((q, index) => ({
            ...q,
            id: Date.now() + index,
            timestamp: index === 0 ? 'Just now' : `${index}h ago`,
          })) as Paste[];
        setPastes(roomQuestions);
      }

      // Load dummy messages for chat
      const dummyMsgs = DUMMY_MESSAGES.map((msg, index) => ({
        ...msg,
        id: Date.now() + index,
        roomId: roomId || '',
      })) as Message[];
      setMessages(dummyMsgs);
    };
    loadData();
  }, [roomId]);

  if (!room) {
    return <div className="p-4 text-xs">Room not found</div>;
  }

  useEffect(() => {
    if (activeView === 'chat') {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages, activeView]);

  // Track scroll position to show scroll-to-bottom button
  useEffect(() => {
    if (activeView !== 'chat') return;

    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      setShowScrollBottom(!isNearBottom);
    };

    chatContainer.addEventListener('scroll', handleScroll);
    return () => chatContainer.removeEventListener('scroll', handleScroll);
  }, [activeView]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    const currentTime = Date.now();
    if (currentTime - lastMessageTime < 3000) {
      setRateLimitWarning(true);
      setTimeout(() => setRateLimitWarning(false), 2000);
      return;
    }

    if (chatMessage.trim()) {
      const newMessage: Message = {
        id: Date.now(),
        roomId: roomId || '',
        username,
        text: chatMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        replyTo: replyingTo ? {
          id: replyingTo.id,
          username: replyingTo.username,
          text: replyingTo.text,
          gifUrl: replyingTo.gifUrl,
          imageUrl: replyingTo.imageUrl,
        } : undefined,
      };

      setMessages([...messages, newMessage]);
      setChatMessage('');
      setReplyingTo(null);
      setLastMessageTime(currentTime);
    }
  };

  const handleGifSelect = (gifUrl: string) => {
    const newMessage: Message = {
      id: Date.now(),
      roomId: roomId || '',
      username,
      text: gifUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      gifUrl,
      replyTo: replyingTo ? {
        id: replyingTo.id,
        username: replyingTo.username,
        text: replyingTo.text,
        gifUrl: replyingTo.gifUrl,
        imageUrl: replyingTo.imageUrl,
      } : undefined,
    };

    setMessages([...messages, newMessage]);
    setShowGifPicker(false);
    setReplyingTo(null);
  };

  const handleReply = (message: Message) => {
    setReplyingTo(message);
    textareaRef.current?.focus();
  };

  const handleMention = (mentionUsername: string) => {
    setChatMessage((prev) => `${prev}@${mentionUsername} `);
    textareaRef.current?.focus();
  };

  const isGifUrl = (text: string) => {
    return text.includes('giphy.com') || text.includes('tenor.com') || text.match(/\.(gif|webp)\?/i) !== null;
  };

  const handleCreatePaste = (newPaste: Omit<Paste, 'id' | 'timestamp' | 'upvotes' | 'views' | 'replies'>) => {
    const paste: Paste = {
      ...newPaste,
      id: Date.now(),
      timestamp: 'Just now',
      upvotes: 0,
      views: 0,
      replies: [],
    };
    
    const updatedPastes = [paste, ...pastes];
    setPastes(updatedPastes);
    storage.savePastes(updatedPastes);
    setShowCreatePaste(false);
  };

  const handleUpvote = (pasteId: number) => {
    const updatedPastes = pastes.map(p => 
      p.id === pasteId ? { ...p, upvotes: p.upvotes + 1 } : p
    );
    setPastes(updatedPastes);
    storage.savePastes(updatedPastes);
  };

  return (
    <div className={`flex h-screen overflow-hidden ${isDark ? 'bg-black text-white' : 'bg-white text-slate-900'}`}>
      {/* Desktop Sidebar Navigation - FIXED, NEVER SCROLLS */}
      <aside className={`hidden md:flex flex-col w-16 border-r flex-shrink-0 fixed left-0 top-0 bottom-0 z-40 ${
        isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
      }`}>
        {/* Back Button - Fixed at top */}
        <div className={`p-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <button
            onClick={() => navigate('/rooms')}
            className={`w-full p-2 rounded-lg transition-colors ${
              isDark 
                ? 'hover:bg-slate-900 text-slate-400 hover:text-white' 
                : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
            title="Back to rooms"
          >
            <ArrowLeft className="w-4 h-4 mx-auto" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-2 space-y-2">
          <button
            onClick={() => setActiveView('mindboard')}
            className={`w-full p-2.5 rounded-lg transition-all flex flex-col items-center gap-1 ${
              activeView === 'mindboard'
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
                : isDark
                  ? 'text-slate-500 hover:text-white hover:bg-slate-900'
                  : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
            title="Questions Board"
          >
            <FileText className="w-5 h-5" />
            <span className="text-[9px]">Board</span>
          </button>

          <button
            onClick={() => setActiveView('discussions')}
            className={`w-full p-2.5 rounded-lg transition-all flex flex-col items-center gap-1 ${
              activeView === 'discussions'
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
                : isDark
                  ? 'text-slate-500 hover:text-white hover:bg-slate-900'
                  : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
            title="Discussions"
          >
            <MessagesSquare className="w-5 h-5" />
            <span className="text-[9px]">Discussions</span>
          </button>

          <button
            onClick={() => setActiveView('global-rooms')}
            className={`w-full p-2.5 rounded-lg transition-all flex flex-col items-center gap-1 ${
              activeView === 'global-rooms'
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
                : isDark
                  ? 'text-slate-500 hover:text-white hover:bg-slate-900'
                  : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
            title="Global Rooms"
          >
            <Globe className="w-5 h-5" />
            <span className="text-[9px]">Global</span>
          </button>
        </nav>
      </aside>

      {/* Main Content - Offset by sidebar width on desktop */}
      <div className="flex-1 flex flex-col overflow-hidden md:ml-16">
        {/* Top Bar - FIXED on mobile and desktop */}
        <header className={`flex-shrink-0 border-b z-40 fixed top-0 left-0 right-0 md:left-16 md:sticky ${
          isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between px-4 py-3">
            {/* Mobile back button */}
            <button
              onClick={() => navigate('/rooms')}
              className={`md:hidden p-1.5 rounded-md transition-colors ${
                isDark 
                  ? 'hover:bg-slate-800 text-slate-300' 
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
              title="Back to rooms"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${
                activeView === 'mindboard' ? 'bg-white' :
                activeView === 'discussions' ? 'bg-white' :
                activeView === 'global-rooms' ? 'bg-white' :
                'bg-slate-400'
              }`} />
              <span className="font-medium text-sm">{room.name} • {
                activeView === 'mindboard' ? 'Questions' :
                activeView === 'discussions' ? 'Discussions' :
                'Global Chat'
              }</span>
            </div>
            
            <div className="w-8 md:w-0" />
          </div>
        </header>

        {/* Content Area - Scrollable, offset for fixed mobile header */}
        <main className="flex-1 overflow-y-auto pt-[53px] md:pt-0 pb-14 md:pb-0">
          {activeView === 'mindboard' && (
            <MindboardEnhanced
              roomId={roomId || ''}
              pastes={pastes}
              onCreatePaste={() => setShowCreatePaste(true)}
              onUpvote={handleUpvote}
            />
          )}

          {activeView === 'discussions' && (
            <DiscussionsPanel roomId={roomId || ''} />
          )}

          {activeView === 'global-rooms' && (
            <GlobalRoomsList />
          )}
        </main>

        {/* Mobile Bottom Navigation - NO HELP BUTTON */}
        <nav className={`md:hidden fixed bottom-0 left-0 right-0 border-t z-50 flex-shrink-0 ${
          isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-around px-2 py-2.5">
            <button
              onClick={() => setActiveView('mindboard')}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                activeView === 'mindboard'
                  ? isDark
                    ? 'text-white'
                    : 'text-black'
                  : isDark
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              <FileText className={`w-5 h-5 transition-transform ${activeView === 'mindboard' ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">Board</span>
            </button>

            <button
              onClick={() => setActiveView('discussions')}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                activeView === 'discussions'
                  ? isDark
                    ? 'text-white'
                    : 'text-black'
                  : isDark
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              <MessagesSquare className={`w-5 h-5 transition-transform ${activeView === 'discussions' ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">Discussions</span>
            </button>

            <button
              onClick={() => setActiveView('global-rooms')}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                activeView === 'global-rooms'
                  ? isDark
                    ? 'text-white'
                    : 'text-black'
                  : isDark
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              <Globe className={`w-5 h-5 transition-transform ${activeView === 'global-rooms' ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">Global</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Modals */}
      {showCreatePaste && (
        <CreatePasteModalFullscreen
          roomId={roomId || ''}
          onClose={() => setShowCreatePaste(false)}
          onCreate={(title, content, tags, imageAttachments) => {
            const newPaste = {
              username,
              title,
              content,
              tags,
              imageAttachments,
            };
            handleCreatePaste(newPaste);
          }}
        />
      )}

      {selectedUserProfile && (
        <UserProfileModal
          username={selectedUserProfile}
          onClose={() => setSelectedUserProfile(null)}
        />
      )}

      {/* Image Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Full size"
            className="max-w-full max-h-full rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Scroll to Bottom Button (Chat only) */}
      {activeView === 'chat' && showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className={`fixed bottom-24 right-4 md:bottom-8 md:right-8 p-3 rounded-full shadow-lg transition-all hover:scale-110 z-40 ${
            isDark
              ? 'bg-white text-black hover:bg-slate-100'
              : 'bg-black text-white hover:bg-slate-800'
          }`}
          title="Scroll to bottom"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}