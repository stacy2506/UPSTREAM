import { useState, useEffect, useRef } from 'react';
import { ChevronUp, RefreshCw, Hash, Upload, X } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import MemeUploadModal from './meme-upload-modal';
// DUMMY DATA - Remove for production (see /data/README.md)
import { fetchMemePage } from '../data/dummy-memes';

interface RoomMeme {
  id: string | number;
  imageUrl: string;
  username: string;
  timestamp: string;
  hashtags: string[];
  reactions: { [emoji: string]: { count: number; users: string[] } };
}

interface RoomMemesViewProps {
  roomId: string;
  memes: any[];
  onUpvoteMeme: (memeId: number | string) => void;
  onUploadMeme: () => void;
}

const quickReactions = ['😂', '❤️', '🔥', '👍', '🎉', '😮'];

type SortOption = 'recent' | 'popular' | 'hashtag';

export default function RoomMemesView({ roomId, memes: propMemes, onUpvoteMeme, onUploadMeme }: RoomMemesViewProps) {
  const { isDark } = useTheme();
  const user = storage.getUser();
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const [memes, setMemes] = useState<RoomMeme[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [selectedHashtag, setSelectedHashtag] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allHashtags, setAllHashtags] = useState<string[]>([]);

  // Track user reactions (prevent multiple reactions)
  const [userReactions, setUserReactions] = useState<{ [memeId: string]: string }>(() => {
    const saved = localStorage.getItem(`meme_reactions_${roomId}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(`meme_reactions_${roomId}`, JSON.stringify(userReactions));
  }, [userReactions, roomId]);

  useEffect(() => {
    loadMoreMemes();
  }, [roomId]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || loading) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMoreMemes();
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loading]);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      setShowScrollTop(target.scrollTop > 500);
    };

    const scrollContainer = document.getElementById('memes-container');
    scrollContainer?.addEventListener('scroll', handleScroll);

    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, []);

  const loadMoreMemes = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));

    const newMemes = fetchMemePage(page).map((m, index) => ({
      id: `${page}-${index}`,
      imageUrl: m.imageUrl,
      username: m.username,
      timestamp: m.timestamp,
      hashtags: m.hashtags || ['meme', 'funny'],
      reactions: {
        '😂': { count: Math.floor(Math.random() * 15), users: [] },
        '❤️': { count: Math.floor(Math.random() * 20), users: [] },
        '🔥': { count: Math.floor(Math.random() * 10), users: [] },
      }
    }));

    if (newMemes.length === 0) {
      setHasMore(false);
    } else {
      setMemes(prev => [...prev, ...newMemes]);
      
      // Extract unique hashtags
      const tags = new Set<string>();
      [...memes, ...newMemes].forEach(m => {
        m.hashtags.forEach(tag => tags.add(tag));
      });
      setAllHashtags(Array.from(tags).sort());
      
      setPage(prev => prev + 1);
      if (page >= 5) {
        setHasMore(false);
      }
    }

    setLoading(false);
  };

  const scrollToTop = () => {
    const container = document.getElementById('memes-container');
    container?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setMemes([]);
    setPage(0);
    setHasMore(true);
    setSelectedHashtag(null);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    await loadMoreMemes();
    
    setRefreshing(false);
    scrollToTop();
  };

  const handleReaction = (memeId: string | number, emoji: string) => {
    if (!user) return;

    const memeIdStr = String(memeId);
    const currentReaction = userReactions[memeIdStr];

    setMemes(prev => prev.map(m => {
      if (m.id === memeId) {
        const reactions = { ...m.reactions };
        
        // Remove previous reaction
        if (currentReaction && reactions[currentReaction]) {
          reactions[currentReaction] = {
            count: Math.max(0, reactions[currentReaction].count - 1),
            users: reactions[currentReaction].users.filter(u => u !== user.username)
          };
        }

        // Add new reaction (or toggle off if same)
        if (currentReaction === emoji) {
          // Toggle off
          setUserReactions(prev => {
            const next = { ...prev };
            delete next[memeIdStr];
            return next;
          });
        } else {
          // Add new reaction
          if (!reactions[emoji]) {
            reactions[emoji] = { count: 0, users: [] };
          }
          reactions[emoji] = {
            count: reactions[emoji].count + 1,
            users: [...reactions[emoji].users, user.username]
          };
          setUserReactions(prev => ({ ...prev, [memeIdStr]: emoji }));
        }

        return { ...m, reactions };
      }
      return m;
    }));
  };

  const handleSort = (option?: SortOption) => {
    const nextOption = option || (sortBy === 'recent' ? 'popular' : sortBy === 'popular' ? 'hashtag' : 'recent');
    setSortBy(nextOption);
    
    setMemes(prev => {
      const sorted = [...prev];
      if (nextOption === 'popular') {
        sorted.sort((a, b) => {
          const aTotal = Object.values(a.reactions).reduce((sum, r) => sum + r.count, 0);
          const bTotal = Object.values(b.reactions).reduce((sum, r) => sum + r.count, 0);
          return bTotal - aTotal;
        });
      }
      return sorted;
    });
  };

  const filteredMemes = selectedHashtag
    ? memes.filter(m => m.hashtags.includes(selectedHashtag))
    : memes;

  return (
    <>
      <div id="memes-container" className={`h-full overflow-y-auto relative ${
        isDark ? 'bg-black' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`sticky top-0 z-10 border-b px-4 py-3 ${
          isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            <div>
              <h2 className="font-medium">Memes</h2>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                {filteredMemes.length} {filteredMemes.length === 1 ? 'meme' : 'memes'}
                {selectedHashtag && ` • #${selectedHashtag}`}
                {sortBy === 'popular' && ' • sorted by popular'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => handleSort(e.target.value as SortOption)}
                className={`px-3 py-2 rounded-lg text-xs transition-all cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 text-white border border-slate-800'
                    : 'bg-slate-100 text-black border border-slate-200'
                } focus:outline-none`}
              >
                <option value="recent">Recent</option>
                <option value="popular">Popular</option>
                <option value="hashtag">By Hashtag</option>
              </select>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className={`p-2 rounded-lg text-sm transition-all ${
                  isDark
                    ? 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-800'
                    : 'bg-slate-100 text-black hover:bg-slate-200 border border-slate-200'
                } disabled:opacity-50`}
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>

              {/* Upload Button */}
              <button
                onClick={() => setShowUploadModal(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                  isDark
                    ? 'bg-white text-black hover:bg-slate-100'
                    : 'bg-black text-white hover:bg-slate-800'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Upload</span>
              </button>
            </div>
          </div>

          {/* Hashtag Filter */}
          {sortBy === 'hashtag' && allHashtags.length > 0 && (
            <div className="mt-3 max-w-3xl mx-auto">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedHashtag(null)}
                  className={`px-3 py-1 rounded-full text-xs transition-all ${
                    !selectedHashtag
                      ? isDark
                        ? 'bg-white text-black'
                        : 'bg-black text-white'
                      : isDark
                        ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        : 'bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
                  }`}
                >
                  All
                </button>
                {allHashtags.slice(0, 10).map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSelectedHashtag(tag)}
                    className={`px-3 py-1 rounded-full text-xs transition-all ${
                      selectedHashtag === tag
                        ? isDark
                          ? 'bg-white text-black'
                          : 'bg-black text-white'
                        : isDark
                          ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                          : 'bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Memes List */}
        <div className="py-4">
          {filteredMemes.length === 0 && !loading ? (
            <div className={`text-center py-20 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
              <p className="text-sm">
                {selectedHashtag ? `No memes with #${selectedHashtag}` : 'No memes yet'}
              </p>
              <p className="text-xs mt-2">
                {selectedHashtag ? 'Try a different hashtag' : 'Be the first to upload! 🎨'}
              </p>
            </div>
          ) : (
            <div className="space-y-4 px-3 md:px-4">
              {filteredMemes.map((meme) => (
                <div
                  key={meme.id}
                  className={`rounded-lg overflow-hidden border transition-all hover:shadow-lg mx-auto max-w-3xl ${
                    isDark ? 'bg-black border-slate-800' : 'bg-white border-slate-200'
                  }`}
                  style={{ width: '90%' }}
                >
                  {/* Header */}
                  <div className={`px-4 py-3 border-b flex items-center justify-between ${
                    isDark ? 'border-slate-800' : 'border-slate-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        isDark ? 'bg-slate-900 text-slate-300' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {meme.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}>
                          {meme.username}
                        </p>
                        <p className={`text-xs ${
                          isDark ? 'text-slate-600' : 'text-slate-400'
                        }`}>
                          {meme.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Image */}
                  <div className="relative w-full overflow-hidden bg-black">
                    <img
                      src={meme.imageUrl}
                      alt="Meme"
                      className="w-full h-auto object-contain max-h-[600px]"
                      loading="lazy"
                    />
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-3">
                    {/* Hashtags */}
                    {meme.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {meme.hashtags.map(tag => (
                          <button
                            key={`${meme.id}-${tag}`}
                            onClick={() => {
                              setSortBy('hashtag');
                              setSelectedHashtag(tag);
                            }}
                            className={`text-xs ${
                              isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
                            } transition-colors`}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Reactions */}
                    <div className="flex flex-wrap gap-2">
                      {quickReactions.map(emoji => {
                        const reactionData = meme.reactions[emoji] || { count: 0, users: [] };
                        const userReacted = userReactions[String(meme.id)] === emoji;
                        return (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(meme.id, emoji)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-all ${
                              userReacted
                                ? isDark
                                  ? 'bg-white text-black border-2 border-white'
                                  : 'bg-black text-white border-2 border-black'
                                : reactionData.count > 0
                                  ? isDark
                                    ? 'bg-slate-900 text-white border border-slate-800 hover:border-slate-700'
                                    : 'bg-slate-100 text-slate-900 border border-slate-300 hover:border-slate-400'
                                  : isDark
                                    ? 'bg-black text-slate-600 hover:bg-slate-900 hover:text-white border border-slate-800'
                                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
                            }`}
                          >
                            <span className="text-sm">{emoji}</span>
                            {reactionData.count > 0 && <span className="font-medium">{reactionData.count}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {loading && (
            <div className="py-8 text-center">
              <div className={`inline-block w-8 h-8 border-4 border-t-transparent rounded-full animate-spin ${
                isDark ? 'border-slate-600' : 'border-slate-300'
              }`} />
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                Loading more memes...
              </p>
            </div>
          )}

          {hasMore && !loading && <div ref={loadMoreRef} className="h-10" />}

          {!hasMore && filteredMemes.length > 0 && (
            <div className={`text-center py-8 text-xs ${
              isDark ? 'text-slate-600' : 'text-slate-400'
            }`}>
              <p>You've reached the end! 🎉</p>
            </div>
          )}
        </div>

        {/* Floating Buttons */}
        {showScrollTop && (
          <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 flex flex-col gap-2 z-50">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className={`p-3 rounded-full shadow-lg transition-all hover:scale-110 ${
                isDark
                  ? 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-800'
                  : 'bg-slate-100 text-black hover:bg-slate-200 border border-slate-200'
              } disabled:opacity-50`}
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={scrollToTop}
              className={`p-3 rounded-full shadow-lg transition-all hover:scale-110 ${
                isDark
                  ? 'bg-white text-black hover:bg-slate-100'
                  : 'bg-black text-white hover:bg-slate-800'
              }`}
            >
              <ChevronUp className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {showUploadModal && (
        <MemeUploadModal
          roomId={roomId}
          onClose={() => setShowUploadModal(false)}
          onUpload={(meme) => {
            setMemes(prev => [{
              id: Date.now(),
              imageUrl: meme.imageUrl,
              username: user?.username || 'Anonymous',
              timestamp: 'Just now',
              hashtags: meme.hashtags,
              reactions: {},
            }, ...prev]);
            setShowUploadModal(false);
          }}
        />
      )}
    </>
  );
}