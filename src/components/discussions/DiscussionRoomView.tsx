/**
 * Discussion Room View
 * Shows a specific discussion with posts, nested replies, and participant list
 * Combines features from chat (real-time, replies) and mindboard (nested posts, markdown)
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Clock, Send, Image as ImageIcon, Eye, MessageSquare, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, CornerDownRight, Archive, User, LogOut, Loader2, Share2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { useTheme } from '../../contexts/ThemeContext';
import { DiscussionRoom, DiscussionPost, DiscussionParticipant } from '../../types/discussion';
import { DUMMY_DISCUSSIONS, DUMMY_DISCUSSION_POSTS } from '../../data/dummy-discussions';
import { storage } from '../../utils/storage';
import { toast } from 'sonner@2.0.3';
import MarkdownContent from '../markdown-content';
import QuickHelpPopup from '../quick-help-popup';
import UserProfileModal from '../user-profile-modal';

export default function DiscussionRoomView() {
  const { roomId, discussionId } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const user = storage.getUser();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [discussion, setDiscussion] = useState<DiscussionRoom | null>(null);
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [allPosts, setAllPosts] = useState<DiscussionPost[]>([]); // Store all posts
  const [displayedPosts, setDisplayedPosts] = useState<DiscussionPost[]>([]); // Posts shown
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [participants, setParticipants] = useState<DiscussionParticipant[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<DiscussionPost | null>(null);
  const [collapsedPosts, setCollapsedPosts] = useState<Set<string>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState('');
  const [showParticipants, setShowParticipants] = useState(false); // Collapsed by default
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [lastPostTime, setLastPostTime] = useState<number>(0);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [rateLimitRemaining, setRateLimitRemaining] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);
  const previousScrollHeight = useRef(0);

  const username = user?.username;
  const userRole = participants.find(p => p.username === username)?.role || 'spectator';

  // Pagination constants
  const POSTS_PER_PAGE = 15;

  // Load more posts when scrolling to top
  const loadMorePosts = useCallback(() => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    
    // Simulate API delay for realism
    setTimeout(() => {
      const currentDisplayedCount = displayedPosts.length;
      const totalPosts = allPosts.length;
      
      // Calculate how many more posts to load
      const nextBatch = allPosts.slice(currentDisplayedCount, currentDisplayedCount + POSTS_PER_PAGE);
      
      if (nextBatch.length > 0) {
        // Store current scroll position
        if (scrollContainerRef.current) {
          previousScrollHeight.current = scrollContainerRef.current.scrollHeight;
        }
        
        setDisplayedPosts(prev => [...prev, ...nextBatch]);
        setHasMore(currentDisplayedCount + nextBatch.length < totalPosts);
      } else {
        setHasMore(false);
      }
      
      setIsLoadingMore(false);
    }, 300); // Small delay to simulate network request
  }, [isLoadingMore, hasMore, displayedPosts.length, allPosts]);

  // Maintain scroll position after loading older posts
  useEffect(() => {
    if (scrollContainerRef.current && previousScrollHeight.current > 0) {
      const newScrollHeight = scrollContainerRef.current.scrollHeight;
      const scrollDiff = newScrollHeight - previousScrollHeight.current;
      scrollContainerRef.current.scrollTop += scrollDiff;
      previousScrollHeight.current = 0;
    }
  }, [displayedPosts]);

  // Track scroll position and load more posts when scrolling down
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;

      // Load more when scrolled near bottom (within 200px)
      if (isNearBottom && hasMore && !isLoadingMore) {
        loadMorePosts();
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [hasMore, isLoadingMore, loadMorePosts]);

  // Rate limiting - 5 minutes cooldown for discussions
  useEffect(() => {
    if (isRateLimited) {
      const interval = setInterval(() => {
        const timePassed = Date.now() - lastPostTime;
        const fiveMinutes = 5 * 60 * 1000;
        const remaining = Math.max(0, Math.ceil((fiveMinutes - timePassed) / 1000));
        
        setRateLimitRemaining(remaining);
        
        if (remaining === 0) {
          setIsRateLimited(false);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [isRateLimited, lastPostTime]);

  // Load discussion data and collapse all posts with replies by default
  useEffect(() => {
    const disc = DUMMY_DISCUSSIONS.find(d => d.id === discussionId);
    if (!disc) {
      toast.error('Discussion not found');
      navigate(`/room/${roomId}`);
      return;
    }

    setDiscussion(disc);

    const discussionPosts = DUMMY_DISCUSSION_POSTS.filter(p => p.discussionId === discussionId);
    setAllPosts(discussionPosts);
    setDisplayedPosts(discussionPosts.slice(0, POSTS_PER_PAGE));
    setHasMore(discussionPosts.length > POSTS_PER_PAGE);

    // Collapse all posts that have replies by default
    const postsWithReplies = discussionPosts
      .filter(p => discussionPosts.some(reply => reply.replyTo === p.id))
      .map(p => p.id);
    setCollapsedPosts(new Set(postsWithReplies));

    const uniqueUsernames = [...new Set(discussionPosts.map(p => p.username))];
    const mockParticipants: DiscussionParticipant[] = uniqueUsernames.map((username, index) => ({
      username,
      role: index < 5 ? 'contributor' : 'spectator',
      joinedAt: new Date(Date.now() - Math.random() * 60 * 60000).toISOString(),
    }));

    if (username && !mockParticipants.find(p => p.username === username)) {
      mockParticipants.push({
        username: username,
        role: mockParticipants.length < 5 ? 'contributor' : 'spectator',
        joinedAt: new Date().toISOString(),
      });
    }

    setParticipants(mockParticipants);
  }, [discussionId, roomId, navigate, username]);

  // Update time remaining
  useEffect(() => {
    if (!discussion) return;

    const updateTime = () => {
      const now = new Date().getTime();
      const expires = new Date(discussion.expiresAt).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeRemaining('Ended');
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(minutes / 60);

      if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes % 60}m remaining`);
      } else {
        setTimeRemaining(`${minutes}m remaining`);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, [discussion]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [newPostContent]);

  // Build nested post tree
  const buildPostTree = (posts: DiscussionPost[]) => {
    const topLevel = posts.filter(p => !p.replyTo);
    const replies = posts.filter(p => p.replyTo);

    const addReplies = (post: DiscussionPost): DiscussionPost & { replies: any[] } => {
      const postReplies = replies.filter(r => r.replyTo === post.id);
      return {
        ...post,
        replies: postReplies.map(addReplies),
      };
    };

    return topLevel.map(addReplies);
  };

  const postTree = buildPostTree(displayedPosts);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        toast.success('Image attached');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPost = () => {
    if (!user) {
      toast.error('Please log in to post');
      return;
    }

    if (userRole !== 'contributor' && !replyingTo) {
      toast.error('Only contributors can post in the main feed. You can reply to existing posts!');
      return;
    }

    if (!newPostContent.trim() && !uploadedImage) {
      toast.error('Please enter some content or attach an image');
      return;
    }

    if (isRateLimited) {
      toast.error(`Please wait ${rateLimitRemaining} seconds before posting again.`);
      return;
    }

    const newPost: any = {
      id: `post-${Date.now()}`,
      discussionId: discussionId!,
      username: user.username,
      content: newPostContent,
      timestamp: new Date().toISOString(),
      replyTo: replyingTo?.id,
      level: replyingTo ? replyingTo.level + 1 : 0,
      upvotes: 0,
      downvotes: 0,
    };

    // Attach image if uploaded
    if (uploadedImage) {
      newPost.imageUrl = uploadedImage;
    }

    // Add to both allPosts and displayedPosts
    setAllPosts(prev => [...prev, newPost]);
    setDisplayedPosts(prev => [...prev, newPost]);
    
    setNewPostContent('');
    setReplyingTo(null);
    setUploadedImage(null);
    toast.success(replyingTo ? 'Reply posted!' : 'Post created!');
    setLastPostTime(Date.now());
    setIsRateLimited(true);
    
    // Scroll to bottom to show new post
    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleReply = (post: DiscussionPost) => {
    setReplyingTo(post);
    textareaRef.current?.focus();
  };

  const toggleCollapse = (postId: string) => {
    setCollapsedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  };

  const handleUserClick = (clickedUsername: string) => {
    setSelectedUser(clickedUsername);
  };

  // Render a post with nested replies (chat-like design)
  const renderPost = (post: DiscussionPost & { replies: any[] }, depth = 0, parentUsername?: string) => {
    const isCollapsed = collapsedPosts.has(post.id);
    const hasReplies = post.replies && post.replies.length > 0;
    const isGrouped = parentUsername === post.username && depth > 0;

    return (
      <div
        key={post.id}
        className={`${depth > 0 ? 'ml-4 mt-0.5' : 'mt-1'}`}
      >
        <div className={`flex gap-1.5 group ${isGrouped ? 'mt-0' : 'mt-0.5'}`}>
          <div className="w-5 flex-shrink-0">
            {!isGrouped && (
              <button
                onClick={() => handleUserClick(post.username)}
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-medium cursor-pointer transition-all ${

                  isDark 
                    ? 'bg-neutral-700 text-white hover:ring-2 hover:ring-neutral-500' 
                    : 'bg-neutral-200 text-neutral-800 hover:ring-2 hover:ring-neutral-400'

                }`}
                title={`View ${post.username}'s profile`}
              >
                {post.username[0].toUpperCase()}
              </button>
            )}
          </div>

          <div className="flex flex-col flex-1 max-w-[85%]">
            {!isGrouped && (
              <div className="flex items-center gap-1 mb-0.5 px-1">
                <button
                  onClick={() => handleUserClick(post.username)}
                  className={`text-[9px] font-medium hover:underline ${
                    isDark ? 'text-neutral-300' : 'text-neutral-700'
                  }`}
                >
                  {post.username}
                </button>
                <span className={`text-[8px] ${
                  isDark ? 'text-neutral-500' : 'text-neutral-400'
                }`}>
                  {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )}

            <div className={`rounded-lg px-2 py-1 relative group/bubble transition-all hover:shadow-sm ${

              isDark
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-900 border border-neutral-200'

            }`}>
              <div className={`prose prose-sm max-w-none text-[11px] leading-snug ${isDark ? 'prose-invert' : ''}`}>
                <MarkdownContent content={post.content} compact />
              </div>

              {/* Render uploaded image if exists */}
              {(post as any).imageUrl && (
                <div className="mt-1.5">
                  <img 
                    src={(post as any).imageUrl} 
                    alt="Uploaded content" 
                    className="rounded max-w-full h-auto max-h-64 object-contain"
                  />
                </div>
              )}

              <div className={`text-[8px] mt-0.5 flex items-center gap-1 ${

                isDark ? 'text-neutral-500' : 'text-neutral-400'

              }`}>
                {hasReplies && (
                  <button
                    onClick={() => toggleCollapse(post.id)}
                    className="flex items-center gap-0.5 hover:underline"
                  >
                    {isCollapsed ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronUp className="w-2.5 h-2.5" />}
                    <span>{post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}</span>
                  </button>
                )}
              </div>

              <div className="absolute -right-8 top-0 flex gap-0.5 opacity-0 group-hover/bubble:opacity-100 transition-opacity">
                <button
                  onClick={() => handleReply(post)}
                  className={`p-0.5 rounded-full transition-all ${

                    isDark 
                      ? 'bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white' 
                      : 'bg-white hover:bg-neutral-100 text-neutral-600 hover:text-black border border-neutral-200'

                  }`}
                  title="Reply"
                >
                  <CornerDownRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {!isCollapsed && hasReplies && (
          <div className="border-l border-neutral-700/30 ml-2.5 pl-1">
            {post.replies.map((reply: any) => renderPost(reply, depth + 1, post.username))}
          </div>
        )}
      </div>
    );
  };

  if (!discussion) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Fixed Discussion Navbar - Below Main Navbar */}
      <div className={`fixed top-14 left-0 right-0 z-20 border-b px-4 py-2.5 ${isDark ? 'bg-black border-neutral-800' : 'bg-white border-neutral-200'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/room/${roomId}`)}
            className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100'} transition-colors`}
            title="Back to discussions"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="flex-1 line-clamp-1">{discussion.title}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {discussion.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-[10px] h-5 px-2">
                {tag}
              </Badge>
            ))}
            <button
              onClick={() => {
                const shareLink = `${window.location.origin}/room/${roomId}/discussion/${discussionId}`;
                navigator.clipboard.writeText(shareLink);
                toast.success('Link copied to clipboard!');
              }}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-600'} transition-colors`}
              title="Share discussion"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setShowParticipants(!showParticipants)}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-600'} transition-colors`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{participants.length}</span>
            </button>
            <div className={`flex items-center gap-1.5 text-xs px-2 ${

              timeRemaining.includes('m remaining') && parseInt(timeRemaining) < 10
                ? 'text-red-500'
                : isDark ? 'text-neutral-400' : 'text-neutral-600'

            }`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{timeRemaining}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Account for both navbars (56px + 48px = 104px) */}
      <div className="flex-1 flex flex-col overflow-hidden pt-[104px]">
        {/* Chat-like Messages Area */}
        <div 
          ref={scrollContainerRef}
          className={`flex-1 overflow-y-auto px-3 md:px-6 py-2 ${
          isDark ? 'bg-black' : 'bg-neutral-50'
        }`}>
          <div className="max-w-4xl mx-auto pb-2">
            {userRole === 'spectator' && (
              <div className={`p-2 mb-2 flex items-center gap-2 rounded-lg text-[11px] ${isDark ? 'bg-neutral-800 border border-neutral-700' : 'bg-neutral-100 border border-neutral-300'}`}>
                <Eye className="w-3 h-3" />
                <span>
                  You're in spectator mode. You can reply to posts but can't create new top-level posts.
                </span>
              </div>
            )}

            {postTree.length === 0 ? (
              <div className={`p-6 text-center rounded-lg ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-neutral-50 border border-neutral-200'}`}>
                <MessageSquare className="w-10 h-10 mx-auto opacity-30 mb-2" />
                <p className="text-sm opacity-60">No posts yet</p>
                <p className="text-[11px] opacity-40 mt-1">Be the first to start the discussion!</p>
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  {postTree.map(post => renderPost(post))}
                </div>
                
                {/* Loading Indicator */}
                {isLoadingMore && hasMore && (
                  <div className={`flex items-center justify-center py-4 mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    <span className="text-xs">Loading more posts...</span>
                  </div>
                )}
                
                {/* No more posts indicator */}
                {!hasMore && displayedPosts.length > POSTS_PER_PAGE && (
                  <div className={`text-center py-4 mt-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    <p className="text-xs">All posts loaded</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Fixed Composer at Bottom */}
        <div className={`border-t p-3 ${isDark ? 'bg-black border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="max-w-4xl mx-auto">
            {replyingTo && (
              <div className={`mb-2 p-1.5 rounded text-[11px] flex items-center justify-between ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
                <span className="opacity-70">
                  Replying to <strong>{replyingTo.username}</strong>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setReplyingTo(null)}
                  className="h-5 w-5 p-0"
                >
                  ✕
                </Button>
              </div>
            )}

            {uploadedImage && (
              <div className={`mb-2 p-2 rounded relative ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
                <img src={uploadedImage} alt="Upload preview" className="max-h-24 rounded" />
                <button
                  onClick={() => setUploadedImage(null)}
                  className={`absolute top-1 right-1 p-1 rounded text-[10px] ${isDark ? 'bg-neutral-800 text-white hover:bg-neutral-700' : 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300'}`}
                >
                  ✕
                </button>
              </div>
            )}
            
            <div className="flex flex-col gap-2">
              {/* Textarea - Full width */}
              <div className="w-full">
                <Textarea
                  ref={textareaRef}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder={
                    userRole === 'spectator' && !replyingTo
                      ? 'Reply to a post to contribute...'
                      : replyingTo
                      ? 'Write your reply... (Markdown & LaTeX supported)'
                      : 'Share your thoughts... (Markdown & LaTeX supported)'
                  }
                  className={`w-full min-h-[60px] sm:min-h-[40px] max-h-[120px] resize-none text-[13px] ${
                    isDark ? 'bg-neutral-900 border-neutral-700' : 'bg-neutral-50'
                  }`}
                  disabled={!user || (userRole === 'spectator' && !replyingTo)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleSubmitPost();
                    }
                  }}
                />
              </div>

              {/* Action buttons - Organized for mobile */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <QuickHelpPopup 
                    compact 
                    isOpenExternal={showHelp}
                    onCloseExternal={() => setShowHelp(false)}
                    onOpenExternal={() => setShowHelp(true)}
                  />
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!user || (userRole === 'spectator' && !replyingTo)}
                    className="h-9 px-3"
                    title="Attach image"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span className="ml-1.5 text-xs hidden sm:inline">Image</span>
                  </Button>
                </div>

                <Button
                  onClick={handleSubmitPost}
                  disabled={!user || (!newPostContent.trim() && !uploadedImage) || (userRole === 'spectator' && !replyingTo) || isRateLimited}
                  className="h-9 px-4 sm:px-6"
                >
                  <Send className="w-4 h-4" />
                  <span className="ml-1.5 text-xs hidden sm:inline">Send</span>
                </Button>
              </div>

              {/* Helper text and rate limit */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[10px] opacity-50">
                <p>
                  Cmd/Ctrl + Enter to post • Markdown & LaTeX supported
                </p>
                {isRateLimited && (
                  <p className="text-orange-500 font-medium opacity-100">
                    ⏱ Wait {Math.floor(rateLimitRemaining / 60)}:{(rateLimitRemaining % 60).toString().padStart(2, '0')} before next post
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Participants (Collapsible & Fixed) */}
      <aside className={`fixed top-[104px] right-0 bottom-0 transition-all duration-300 border-l z-10 ${
        showParticipants ? 'w-60' : 'w-0'
      } ${isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-50 border-neutral-200'} overflow-hidden`}>
        <div className="p-3 h-full overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] uppercase tracking-wider opacity-60">Participants</h3>
            <button
              onClick={() => setShowParticipants(false)}
              className={`p-1 rounded ${isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-200'}`}
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          
          <div className="space-y-1">
            {participants
              .sort((a, b) => {
                if (a.role === 'contributor' && b.role !== 'contributor') return -1;
                if (a.role !== 'contributor' && b.role === 'contributor') return 1;
                return a.username.localeCompare(b.username);
              })
              .map(participant => (
                <button
                  key={participant.username}
                  onClick={() => handleUserClick(participant.username)}
                  className={`w-full p-2 rounded-lg text-left transition-all flex items-center gap-2 ${
                    isDark
                      ? 'hover:bg-neutral-900 text-neutral-300'
                      : 'hover:bg-white text-neutral-700'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-medium ${
                    isDark 
                      ? 'bg-neutral-700 text-white' 
                      : 'bg-neutral-200 text-neutral-800'
                  }`}>
                    {participant.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] truncate">{participant.username}</div>
                    <div className={`text-[9px] ${
                      participant.role === 'contributor' 
                        ? isDark ? 'text-white' : 'text-black'
                        : isDark ? 'text-neutral-500' : 'text-neutral-400'
                    }`}>
                      {participant.role}
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </aside>

      {/* User Profile Modal */}
      {selectedUser && (
        <UserProfileModal
          username={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}