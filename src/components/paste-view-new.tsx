import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import { sanitizeHTML } from '../utils/security';
import UserProfileModal from './user-profile-modal';
import { sharePaste, nativeShare, getPasteShareData } from '../utils/share';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft, 
  ThumbsUp, 
  MessageCircle, 
  Eye, 
  Share2, 
  ArrowUp, 
  ArrowDown,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import ContentWithInlineImages from './content-with-inline-images';
import MiniReplyComposer from './mini-reply-composer';
import AnswerComposer from './answer-composer';
import ImageLightbox from './image-lightbox';
import apiClient from '../src/lib/api-client';

interface ImageAttachment {
  id: string;
  url: string;
  fileName: string;
  label?: string;
}

interface Reply {
  id: number;
  username: string;
  content: string;
  timestamp: string;
  upvotes: number;
  upvoted: boolean;
  replies: Reply[];
  imageAttachments?: ImageAttachment[];
}

// Mock initial replies
const INITIAL_REPLIES: Reply[] = [
  {
    id: 1,
    username: 'CodeMaster',
    content: 'The issue is that your BST is not **self-balancing**. When you insert sorted data, it degenerates into a linked list with O(n) operations. Try implementing an AVL tree or Red-Black tree for automatic balancing!',
    timestamp: '1 hour ago',
    upvotes: 8,
    upvoted: false,
    replies: [
      {
        id: 11,
        username: 'TechGuru',
        content: 'Thanks! Do you have any resources for learning AVL trees?',
        timestamp: '55 minutes ago',
        upvotes: 2,
        upvoted: false,
        replies: [
          {
            id: 111,
            username: 'CodeMaster',
            content: 'Check out [GeeksforGeeks AVL Tree tutorial](https://www.geeksforgeeks.org/avl-tree-set-1-insertion/). It has great visualizations!',
            timestamp: '50 minutes ago',
            upvotes: 5,
            upvoted: false,
            replies: [
              {
                id: 1111,
                username: 'DataNinja',
                content: 'I second this! GeeksforGeeks is amazing. Also check out **Visualgo** for interactive visualizations.',
                timestamp: '45 minutes ago',
                upvotes: 3,
                upvoted: false,
                replies: [
                  {
                    id: 11111,
                    username: 'AlgoWhiz',
                    content: 'Visualgo is fantastic! The step-by-step rotations really help understand how AVL trees self-balance.',
                    timestamp: '40 minutes ago',
                    upvotes: 7,
                    upvoted: false,
                    replies: [
                      {
                        id: 111111,
                        username: 'TreeExpert',
                        content: 'For implementation, I recommend starting with the simpler **Red-Black tree** insertion first. AVL rotations can be tricky.',
                        timestamp: '35 minutes ago',
                        upvotes: 4,
                        upvoted: false,
                        replies: [
                          {
                            id: 1111111,
                            username: 'CodeMaster',
                            content: 'Actually I disagree - AVL is simpler to understand conceptually. Red-Black has more complex rules.',
                            timestamp: '30 minutes ago',
                            upvotes: 2,
                            upvoted: false,
                            replies: [],
                          },
                        ],
                      },
                      {
                        id: 111112,
                        username: 'StudentDev',
                        content: 'Thanks everyone! This thread is gold. Saved for later reference.',
                        timestamp: '32 minutes ago',
                        upvotes: 1,
                        upvoted: false,
                        replies: [],
                      },
                    ],
                  },
                  {
                    id: 11112,
                    username: 'ProDev88',
                    content: 'Another great resource is MIT OpenCourseWare lectures on balanced trees!',
                    timestamp: '38 minutes ago',
                    upvotes: 6,
                    upvoted: false,
                    replies: [
                      {
                        id: 111121,
                        username: 'TechGuru',
                        content: 'Oh yes! Professor Leiserson\'s lectures are incredible.',
                        timestamp: '36 minutes ago',
                        upvotes: 2,
                        upvoted: false,
                        replies: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 12,
        username: 'DevEnthusiast',
        content: 'Also worth mentioning: **C++ STL map** uses Red-Black trees, while **Java TreeMap** also uses RB trees. Understanding these will help you use standard libraries better!',
        timestamp: '52 minutes ago',
        upvotes: 4,
        upvoted: false,
        replies: [
          {
            id: 121,
            username: 'JavaDev',
            content: 'True! I love how TreeMap guarantees O(log n) for all operations.',
            timestamp: '48 minutes ago',
            upvotes: 1,
            upvoted: false,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    username: 'AlgoExpert',
    content: 'You could also shuffle your input data before insertion to avoid worst-case scenarios, but self-balancing trees are the proper solution for production code.',
    timestamp: '45 minutes ago',
    upvotes: 3,
    upvoted: false,
    replies: [
      {
        id: 21,
        username: 'SecurityFirst',
        content: 'Shuffling is a good temporary fix but introduces **randomness** which can be problematic for deterministic systems.',
        timestamp: '42 minutes ago',
        upvotes: 5,
        upvoted: false,
        replies: [
          {
            id: 211,
            username: 'AlgoExpert',
            content: 'Exactly! Plus shuffling adds O(n) overhead. Better to just use a balanced tree from the start.',
            timestamp: '40 minutes ago',
            upvotes: 3,
            upvoted: false,
            replies: [
              {
                id: 2111,
                username: 'OptimizationGuru',
                content: 'If you really need performance, consider **B-trees** for disk-based storage or **Treaps** for simpler implementation.',
                timestamp: '38 minutes ago',
                upvotes: 8,
                upvoted: false,
                replies: [
                  {
                    id: 21111,
                    username: 'DBArchitect',
                    content: 'B-trees are what databases use! PostgreSQL, MySQL all use B+ tree variants.',
                    timestamp: '35 minutes ago',
                    upvotes: 6,
                    upvoted: false,
                    replies: [
                      {
                        id: 211111,
                        username: 'SystemsEngineer',
                        content: 'Yes! B+ trees are optimized for disk I/O with large node sizes matching disk block sizes.',
                        timestamp: '32 minutes ago',
                        upvotes: 4,
                        upvoted: false,
                        replies: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    username: 'PythonExpert',
    content: 'If you\'re using **Python**, the `sortedcontainers` library provides sorted list/dict implementations that are super fast and easy to use!',
    timestamp: '30 minutes ago',
    upvotes: 12,
    upvoted: false,
    replies: [
      {
        id: 31,
        username: 'PyDev',
        content: 'I love `sortedcontainers`! It\'s implemented in pure Python but uses clever optimizations to be faster than many C extensions.',
        timestamp: '28 minutes ago',
        upvotes: 5,
        upvoted: false,
        replies: [
          {
            id: 311,
            username: 'PythonExpert',
            content: 'Yep! It uses B-tree-like chunking internally. The author Grant Jenks has great documentation.',
            timestamp: '25 minutes ago',
            upvotes: 3,
            upvoted: false,
            replies: [],
          },
        ],
      },
      {
        id: 32,
        username: 'CodeNewbie',
        content: 'This thread is amazing! I came here confused about BSTs and now I know about AVL, RB trees, B-trees, and more!',
        timestamp: '20 minutes ago',
        upvotes: 15,
        upvoted: false,
        replies: [
          {
            id: 321,
            username: 'CodeMaster',
            content: 'That\'s what this community is all about! Keep learning and asking questions! 🚀',
            timestamp: '18 minutes ago',
            upvotes: 8,
            upvoted: false,
            replies: [],
          },
          {
            id: 322,
            username: 'AlgoExpert',
            content: 'Welcome to the wonderful world of data structures! Next stop: Graph algorithms! 😄',
            timestamp: '17 minutes ago',
            upvotes: 6,
            upvoted: false,
            replies: [],
          },
        ],
      },
    ],
  },
];

// Function to get all parent IDs that have nested replies
const getAllParentIdsWithReplies = (replyList: Reply[]): number[] => {
  const parentIds: number[] = [];
  const traverse = (replies: Reply[]) => {
    replies.forEach(reply => {
      if (reply.replies && reply.replies.length > 0) {
        parentIds.push(reply.id);
        traverse(reply.replies);
      }
    });
  };
  traverse(replyList);
  return parentIds;
};

export default function PasteViewNew() {
  const { roomId, pasteId } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const user = storage.getUser();

  // State management
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [lightboxImages, setLightboxImages] = useState<ImageAttachment[] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [upvotedComments, setUpvotedComments] = useState<Set<number>>(new Set());
  const [pasteUpvoted, setPasteUpvoted] = useState(false);
  const [selectedUserProfile, setSelectedUserProfile] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get paste from storage
  const allPastes = storage.getPastes() || [];
  const foundPaste = allPastes.find(p => p.id === parseInt(pasteId || '1'));

  // Initial state with mock data
  const [paste, setPaste] = useState(foundPaste || {
    id: parseInt(pasteId || '1'),
    roomId: roomId || 'compsci',
    username: 'TechGuru',
    title: 'Help with Binary Search Tree Implementation',
    content: `I'm having trouble with my BST insert method. The tree seems to be **unbalanced** after multiple insertions.

\`\`\`javascript
class BST {
  insert(value) {
    // Implementation here
  }
}
\`\`\`

The issue is that when I insert sorted data like \`[1, 2, 3, 4, 5]\`, it becomes completely unbalanced and looks like a linked list.

Any suggestions on how to fix this? Should I implement a self-balancing tree instead?`,
    tags: ['algorithms', 'data-structures', 'javascript'],
    timestamp: '2 hours ago',
    upvotes: 12,
    views: 134,
  });

  const [replies, setReplies] = useState<Reply[]>(INITIAL_REPLIES);
  
  // IMPORTANT: Initialize collapsedComments with ALL parent IDs so nested replies are HIDDEN by default
  const [collapsedComments, setCollapsedComments] = useState<Set<number>>(
    new Set(getAllParentIdsWithReplies(INITIAL_REPLIES))
  );

  // Fetch post from backend
  useEffect(() => {
    const fetchPost = async () => {
      if (!pasteId) {
        setError('No post ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch from backend
        const post = await apiClient.getPost(pasteId);
        
        // Transform backend post to frontend paste format
        setPaste({
          id: post.id as any, // Backend uses string IDs
          roomId: post.roomId,
          username: post.author?.username || 'Anonymous',
          title: post.title,
          content: post.content,
          tags: [], // TODO: Add tags support in backend
          timestamp: new Date(post.createdAt).toLocaleString(),
          upvotes: post.votes,
          views: 0, // TODO: Add views tracking in backend
          imageAttachments: post.images?.map((url, idx) => ({
            id: `${idx}`,
            url,
            fileName: `image-${idx}`,
          })),
        });

        // Transform backend answers to frontend replies format
        if (post.answers && post.answers.length > 0) {
          const transformedReplies: Reply[] = post.answers.map((answer) => ({
            id: answer.id as any,
            username: answer.author?.username || 'Anonymous',
            content: answer.content,
            timestamp: new Date(answer.createdAt).toLocaleString(),
            upvotes: answer.votes,
            upvoted: false,
            replies: [],
          }));
          setReplies(transformedReplies);
          setCollapsedComments(new Set(getAllParentIdsWithReplies(transformedReplies)));
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch post:', err);
        // FIGMA TESTING FALLBACK: Don't show error, just use mock data
        console.warn('Using fallback mode - backend not available');
        setLoading(false);
        // Keep the default mock paste state that was initialized
      }
    };

    fetchPost();
  }, [pasteId]);

  // Handle new top-level comment
  const handleNewComment = (content: string, imageAttachments?: ImageAttachment[]) => {
    const newComment: Reply = {
      id: Date.now(),
      username: user?.username || 'Anonymous',
      content: sanitizeHTML(content),
      timestamp: 'Just now',
      upvotes: 0,
      upvoted: false,
      replies: [],
      imageAttachments,
    };
    setReplies([...replies, newComment]);
  };

  // Handle nested reply
  const handleNestedReply = (parentId: number, content: string, imageAttachments?: ImageAttachment[]) => {
    const newReply: Reply = {
      id: Date.now(),
      username: user?.username || 'Anonymous',
      content: sanitizeHTML(content),
      timestamp: 'Just now',
      upvotes: 0,
      upvoted: false,
      replies: [],
      imageAttachments,
    };

    const addReplyToComment = (comments: Reply[]): Reply[] => {
      return comments.map(comment => {
        if (comment.id === parentId) {
          // Expand parent when new reply is added
          setCollapsedComments(prev => {
            const newSet = new Set(prev);
            newSet.delete(parentId);
            return newSet;
          });
          return {
            ...comment,
            replies: [...comment.replies, newReply],
          };
        }
        if (comment.replies.length > 0) {
          return {
            ...comment,
            replies: addReplyToComment(comment.replies),
          };
        }
        return comment;
      });
    };

    setReplies(addReplyToComment(replies));
    setReplyingTo(null);
  };

  // Handle upvote
  const handleUpvote = (commentId: number) => {
    const upvoteComment = (comments: Reply[]): Reply[] => {
      return comments.map(comment => {
        if (comment.id === commentId) {
          const isUpvoted = upvotedComments.has(commentId);
          if (isUpvoted) {
            setUpvotedComments(prev => {
              const newSet = new Set(prev);
              newSet.delete(commentId);
              return newSet;
            });
          } else {
            setUpvotedComments(prev => new Set(prev).add(commentId));
          }
          return {
            ...comment,
            upvotes: isUpvoted ? comment.upvotes - 1 : comment.upvotes + 1,
            upvoted: !isUpvoted,
          };
        }
        if (comment.replies.length > 0) {
          return {
            ...comment,
            replies: upvoteComment(comment.replies),
          };
        }
        return comment;
      });
    };

    setReplies(upvoteComment(replies));
  };

  const toggleCommentCollapse = (commentId: number) => {
    setCollapsedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const openLightbox = (images: ImageAttachment[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
  };

  // ESC key handler to close modals (never navigate away)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxImages) {
          // Close lightbox if open
          setLightboxImages(null);
        } else if (selectedUserProfile) {
          // Close user profile modal if open
          setSelectedUserProfile(null);
        } else if (replyingTo !== null) {
          // Cancel reply if replying
          setReplyingTo(null);
        }
        // Removed: navigation away from paste view
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImages, selectedUserProfile, replyingTo]);

  // Scroll detection for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShowScrollTop(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderReplies = (replies: Reply[], depth: number = 0) => {
    return replies.map((reply, index) => {
      const isCollapsed = collapsedComments.has(reply.id);
      const hasReplies = reply.replies && reply.replies.length > 0;
      const isUpvoted = upvotedComments.has(reply.id);
      const isLastReply = index === replies.length - 1;
      
      // Show "Continue thread" button at depth 4 or higher to prevent UI breaking
      const shouldShowContinueThread = depth >= 4 && hasReplies;

      return (
        <div key={reply.id} className="relative">
          {/* MOBILE VIEW - Chat-style compact layout (< 768px) */}
          <div className="md:hidden">
            <div className={`flex gap-1.5 mt-2 ${depth > 0 ? 'ml-3' : ''}`}>
              {/* Minimal tree indicator for mobile */}
              {depth > 0 && (
                <div className="relative flex-shrink-0 w-6">
                  <div className={`absolute left-0 top-0 w-0.5 h-6 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  }`} />
                  <div className={`absolute left-0 top-6 w-full h-0.5 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  }`} />
                </div>
              )}

              {/* Mobile comment card - compact */}
              <div className="flex-1 min-w-0">
                <div className={`rounded-lg p-2.5 border ${
                  isDark
                    ? 'bg-neutral-950 border-neutral-800'
                    : 'bg-white border-neutral-200'
                }`}>
                  {/* Compact header */}
                  <div className="flex items-start justify-between mb-2">
                    <div 
                      className="flex items-center gap-1.5 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUserProfile(reply.username);
                      }}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                        isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'
                      }`}>
                        {reply.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className={`text-xs ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                          {reply.username}
                        </div>
                        <div className={`text-xs ${isDark ? 'text-neutral-600' : 'text-neutral-500'}`}>
                          {reply.timestamp}
                        </div>
                      </div>
                    </div>
                    {hasReplies && !shouldShowContinueThread && (
                      <button
                        onClick={() => toggleCommentCollapse(reply.id)}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs ${
                          isDark
                            ? 'bg-neutral-800 text-neutral-400'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {isCollapsed ? (
                          <>
                            <ChevronRight className="w-3 h-3" />
                            <span className="text-xs">{reply.replies.length}</span>
                          </>
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Content - compact */}
                  <div className={`text-xs mb-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                    <ContentWithInlineImages
                      content={reply.content}
                      imageAttachments={reply.imageAttachments}
                      isDark={isDark}
                    />
                  </div>

                  {/* Images - compact grid */}
                  {reply.imageAttachments && reply.imageAttachments.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 mb-2">
                      {reply.imageAttachments.map((img, idx) => (
                        <div
                          key={img.id}
                          className="relative rounded overflow-hidden cursor-pointer"
                          onClick={() => openLightbox(reply.imageAttachments!, idx)}
                        >
                          <img
                            src={img.url}
                            alt={img.label || img.fileName}
                            className="w-full h-20 object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Compact actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpvote(reply.id)}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${
                        isUpvoted
                          ? isDark ? 'bg-white/10 text-white' : 'bg-neutral-900/10 text-neutral-900'
                          : isDark ? 'text-neutral-500' : 'text-neutral-600'
                      }`}
                    >
                      <ThumbsUp className={`w-3 h-3 ${isUpvoted ? 'fill-current' : ''}`} />
                      <span>{reply.upvotes}</span>
                    </button>
                    <button
                      onClick={() => setReplyingTo(reply.id)}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${
                        isDark ? 'text-neutral-500' : 'text-neutral-600'
                      }`}
                    >
                      <MessageCircle className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Reply composer */}
                  {replyingTo === reply.id && (
                    <div className="mt-2">
                      <MiniReplyComposer
                        onSubmit={(content, images) => handleNestedReply(reply.id, content, images)}
                        onCancel={() => setReplyingTo(null)}
                        placeholder={`Reply to ${reply.username}...`}
                      />
                    </div>
                  )}
                </div>

                {/* Continue thread button - mobile */}
                {shouldShowContinueThread && (
                  <button
                    onClick={() => navigate(`/room/${roomId}/paste/${pasteId}/thread/${reply.replies[0].id}`)}
                    className={`mt-1.5 ml-6 flex items-center gap-1.5 px-3 py-1.5 rounded text-xs ${
                      isDark
                        ? 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                        : 'bg-neutral-100 text-neutral-600 border border-neutral-300'
                    }`}
                  >
                    <ArrowUp className="w-3 h-3 rotate-45" />
                    <span>Continue → ({reply.replies.length})</span>
                  </button>
                )}

                {/* Nested replies - mobile */}
                {!isCollapsed && hasReplies && !shouldShowContinueThread && (
                  <div className="relative">
                    {renderReplies(reply.replies, depth + 1)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* DESKTOP VIEW - Full Reddit-style tree (>= 768px) */}
          <div className="hidden md:block">
            <div className={`flex gap-2 mt-3 ${depth > 0 ? 'ml-6' : ''}`}>
              {/* Tree lines - Desktop only */}
              {depth > 0 && (
                <div className="relative flex-shrink-0 w-10">
                  <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  } ${isLastReply ? 'h-8' : ''}`} />
                  <div className={`absolute left-0 top-8 w-full h-0.5 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  }`} />
                </div>
              )}

              {/* Desktop comment card */}
              <div className="flex-1 min-w-0">
                <div className={`rounded-xl p-3 border ${
                  isDark
                    ? 'bg-neutral-950 border-neutral-800'
                    : 'bg-white border-neutral-200'
                }`}>
                  {/* Desktop header */}
                  <div className="flex items-center justify-between mb-2">
                    <div 
                      className="flex items-center gap-2 cursor-pointer group"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUserProfile(reply.username);
                      }}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all group-hover:scale-110 ${
                        isDark ? 'bg-neutral-800 text-white group-hover:bg-neutral-700' : 'bg-neutral-200 text-neutral-900 group-hover:bg-neutral-300'
                      }`}>
                        {reply.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className={`text-sm transition-all group-hover:underline ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                          {reply.username}
                        </div>
                        <div className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                          {reply.timestamp}
                        </div>
                      </div>
                    </div>
                    {hasReplies && !shouldShowContinueThread && (
                      <button
                        onClick={() => toggleCommentCollapse(reply.id)}
                        className={`flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs transition-colors ${
                          isDark
                            ? 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                        }`}
                      >
                        {isCollapsed ? (
                          <>
                            <ChevronRight className="w-3.5 h-3.5" />
                            <span>{reply.replies.length} {reply.replies.length === 1 ? 'reply' : 'replies'}</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Hide</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Desktop content */}
                  <div className={`text-sm mb-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                    <ContentWithInlineImages
                      content={reply.content}
                      imageAttachments={reply.imageAttachments}
                      isDark={isDark}
                    />
                  </div>

                  {/* Desktop images */}
                  {reply.imageAttachments && reply.imageAttachments.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {reply.imageAttachments.map((img, idx) => (
                        <div
                          key={img.id}
                          className="relative rounded-lg overflow-hidden cursor-pointer group"
                          onClick={() => openLightbox(reply.imageAttachments!, idx)}
                        >
                          <img
                            src={img.url}
                            alt={img.label || img.fileName}
                            className="w-full h-32 object-cover"
                          />
                          <div className={`absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors`} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Desktop actions */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleUpvote(reply.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                        isUpvoted
                          ? isDark
                            ? 'bg-white/10 text-white'
                            : 'bg-neutral-900/10 text-neutral-900'
                          : isDark
                            ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                            : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${isUpvoted ? 'fill-current' : ''}`} />
                      <span>{reply.upvotes}</span>
                    </button>
                    <button
                      onClick={() => setReplyingTo(reply.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                        isDark
                          ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                          : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  </div>

                  {/* Desktop reply composer */}
                  {replyingTo === reply.id && (
                    <div className="mt-2">
                      <MiniReplyComposer
                        onSubmit={(content, images) => handleNestedReply(reply.id, content, images)}
                        onCancel={() => setReplyingTo(null)}
                        placeholder={`Reply to ${reply.username}...`}
                      />
                    </div>
                  )}
                </div>

                {/* Continue thread button - desktop */}
                {shouldShowContinueThread && (
                  <div className="mt-2 flex gap-2">
                    <div className="relative flex-shrink-0 w-10">
                      <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${
                        isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                      } h-6`} />
                      <div className={`absolute left-0 top-6 w-full h-0.5 ${
                        isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                      }`} />
                    </div>
                    <button
                      onClick={() => navigate(`/room/${roomId}/paste/${pasteId}/thread/${reply.replies[0].id}`)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                        isDark
                          ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-900 border border-neutral-300'
                      }`}
                    >
                      <ArrowUp className="w-4 h-4 rotate-45" />
                      <span>Continue this thread →</span>
                      <span className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-500'}`}>
                        ({reply.replies.length} more)
                      </span>
                    </button>
                  </div>
                )}

                {/* Nested replies - desktop */}
                {!isCollapsed && hasReplies && !shouldShowContinueThread && (
                  <div className="relative">
                    {renderReplies(reply.replies, depth + 1)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    });
  };

  if (!paste) {
    return (
      <div className={`flex-1 flex items-center justify-center ${
        isDark ? 'bg-black text-white' : 'bg-neutral-50 text-neutral-900'
      }`}>
        <div className="text-center">
          <h2 className="text-2xl mb-2">Post not found</h2>
          <button
            onClick={() => navigate(`/room/${roomId}`)}
            className={`px-4 py-2 rounded-lg ${
              isDark
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            Back to Room
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className={`flex-1 flex items-center justify-center ${
        isDark ? 'bg-black text-white' : 'bg-neutral-50 text-neutral-900'
      }`}>
        <div className="text-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-4 mb-4 mx-auto ${
            isDark ? 'border-white border-t-transparent' : 'border-neutral-900 border-t-transparent'
          }`} />
          <p className="text-sm">Loading post...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`flex-1 flex items-center justify-center ${
        isDark ? 'bg-black text-white' : 'bg-neutral-50 text-neutral-900'
      }`}>
        <div className="text-center max-w-md px-6">
          <h2 className="text-2xl mb-2">Post Not Found</h2>
          <p className={`text-sm mb-4 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            {error}
          </p>
          <button
            onClick={() => navigate(`/room/${roomId}`)}
            className={`px-4 py-2 rounded-lg ${
              isDark
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            Back to Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-black' : 'bg-neutral-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-10 border-b ${
        isDark
          ? 'bg-neutral-950 border-neutral-800'
          : 'bg-white border-neutral-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate(`/room/${roomId}`)}
            className={`flex items-center gap-2 text-sm mb-4 transition-colors ${
              isDark
                ? 'text-neutral-400 hover:text-white'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {roomId}
          </button>

          <h1 className={`text-2xl mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            {paste.title}
          </h1>

          <div className="flex items-center gap-4 text-sm">
            <div 
              className={`flex items-center gap-2 cursor-pointer group ${
                isDark ? 'text-neutral-400' : 'text-neutral-600'
              }`}
              onClick={() => setSelectedUserProfile(paste.username)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all group-hover:scale-110 ${
                isDark ? 'bg-neutral-800 text-white group-hover:bg-neutral-700' : 'bg-neutral-200 text-neutral-900 group-hover:bg-neutral-300'
              }`}>
                {paste.username.charAt(0).toUpperCase()}
              </div>
              <span className="group-hover:underline">{paste.username}</span>
              <span>•</span>
              <span>{paste.timestamp}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {paste.tags?.map((tag: string) => (
              <span
                key={tag}
                className={`px-3 py-1 rounded-lg text-xs ${
                  isDark
                    ? 'bg-neutral-800 text-neutral-400'
                    : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-6 mt-4 text-sm">
            <div className={`flex items-center gap-1.5 ${
              isDark ? 'text-neutral-400' : 'text-neutral-600'
            }`}>
              <ThumbsUp className="w-4 h-4" />
              <span>{paste.upvotes} upvotes</span>
            </div>
            <div className={`flex items-center gap-1.5 ${
              isDark ? 'text-neutral-400' : 'text-neutral-600'
            }`}>
              <MessageCircle className="w-4 h-4" />
              <span>{replies.length} answers</span>
            </div>
            <div className={`flex items-center gap-1.5 ${
              isDark ? 'text-neutral-400' : 'text-neutral-600'
            }`}>
              <Eye className="w-4 h-4" />
              <span>{paste.views} views</span>
            </div>
            
            {/* Share Button */}
            <button
              onClick={async () => {
                const shareData = getPasteShareData(roomId || '', pasteId || '', paste.title);
                if (navigator.share) {
                  const success = await nativeShare(shareData);
                  if (success) {
                    toast.success('Shared successfully!');
                  }
                } else {
                  await sharePaste(roomId || '', pasteId || '');
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                isDark
                  ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
              title="Share this question"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Question Content */}
        <div className={`rounded-xl p-6 mb-8 border ${ 
          isDark
            ? 'bg-neutral-950 border-neutral-800'
            : 'bg-white border-neutral-200'
        }`}>
          <div className={`prose max-w-none mb-4 ${isDark ? 'prose-invert' : ''}`}>
            <ContentWithInlineImages
              content={paste.content}
              imageAttachments={paste.imageAttachments}
              isDark={isDark}
            />
          </div>

          {/* Vote Buttons - Bottom Left */}
          <div className={`flex flex-col items-center gap-1 pt-4 border-t ${
            isDark ? 'border-neutral-800' : 'border-neutral-200'
          }`}>
            <button
              onClick={() => {
                setPasteUpvoted(!pasteUpvoted);
                setPaste(prev => ({
                  ...prev,
                  upvotes: pasteUpvoted ? prev.upvotes - 1 : prev.upvotes + 1
                }));
              }}
              className={`flex items-center justify-center p-1.5 rounded-md transition-all hover:scale-110 ${
                pasteUpvoted
                  ? isDark
                    ? 'bg-orange-500/20 text-orange-500'
                    : 'bg-orange-100 text-orange-600'
                  : isDark
                    ? 'hover:bg-neutral-800 text-neutral-500 hover:text-orange-500'
                    : 'hover:bg-neutral-100 text-neutral-500 hover:text-orange-600'
              }`}
              title="Upvote"
            >
              <ArrowUp className={`w-5 h-5 ${pasteUpvoted ? 'fill-current' : ''}`} />
            </button>
            
            <span className={`text-sm font-bold min-w-[2rem] text-center ${
              pasteUpvoted
                ? 'text-orange-500'
                : isDark ? 'text-neutral-400' : 'text-neutral-600'
            }`}>
              {paste.upvotes}
            </span>
            
            <button
              onClick={() => {
                // Reddit-style downvote logic
                if (pasteUpvoted) {
                  // If upvoted, first remove upvote then apply downvote
                  setPasteUpvoted(false);
                  setPaste(prev => ({
                    ...prev,
                    upvotes: prev.upvotes - 2
                  }));
                } else {
                  // Just downvote
                  setPaste(prev => ({
                    ...prev,
                    upvotes: prev.upvotes - 1
                  }));
                }
              }}
              className={`flex items-center justify-center p-1.5 rounded-md transition-all hover:scale-110 ${
                isDark
                  ? 'hover:bg-neutral-800 text-neutral-500 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900'
              }`}
              title="Downvote"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Answer Composer */}
        <div className="mb-8">
          <h2 className={`text-xl mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            Your Answer
          </h2>
          <AnswerComposer
            onSubmit={handleNewComment}
            placeholder="Write your answer..."
          />
        </div>

        {/* Answers Section */}
        <div>
          <h2 className={`text-xl mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            {replies.length} Answer{replies.length !== 1 ? 's' : ''} 
          </h2>
          {replies.length > 0 ? (
            renderReplies(replies)
          ) : (
            <div className={`text-center py-12 ${
              isDark ? 'text-neutral-500' : 'text-neutral-400'
            }`}>
              No answers yet. Be the first to answer!
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxImages && (
        <ImageLightbox
          images={lightboxImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxImages(null)}
        />
      )}

      {/* User Profile Modal */}
      {selectedUserProfile && (
        <UserProfileModal
          username={selectedUserProfile}
          onClose={() => setSelectedUserProfile(null)}
        />
      )}

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`fixed bottom-8 right-8 p-4 rounded-full shadow-2xl transition-all hover:scale-110 z-30 ${
            isDark 
              ? 'bg-white text-black hover:bg-neutral-200' 
              : 'bg-neutral-900 text-white hover:bg-neutral-800'
          }`}
          title="Scroll to top"
        >
          <ArrowLeft className="w-5 h-5 rotate-90" />
        </button>
      )}
    </div>
  );
}