/**
 * Thread View - Reddit-style dedicated page for viewing deep comment threads
 * Solves the problem of nested replies becoming too narrow and breaking UI
 * Shows a specific comment and its replies in isolation with full width
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import { sanitizeHTML } from '../utils/security';
import UserProfileModal from './user-profile-modal';
import { 
  ArrowLeft, 
  ThumbsUp, 
  MessageCircle,
  ChevronRight,
  ChevronDown,
  ArrowUp
} from 'lucide-react';
import ContentWithInlineImages from './content-with-inline-images';
import MiniReplyComposer from './mini-reply-composer';
import ImageLightbox from './image-lightbox';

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

// Helper to find a comment by ID in nested structure
const findCommentById = (comments: Reply[], targetId: number): Reply | null => {
  for (const comment of comments) {
    if (comment.id === targetId) {
      return comment;
    }
    if (comment.replies && comment.replies.length > 0) {
      const found = findCommentById(comment.replies, targetId);
      if (found) return found;
    }
  }
  return null;
};

// Helper to build parent chain (breadcrumb trail)
const getParentChain = (comments: Reply[], targetId: number, chain: Reply[] = []): Reply[] => {
  for (const comment of comments) {
    if (comment.id === targetId) {
      return [...chain, comment];
    }
    if (comment.replies && comment.replies.length > 0) {
      const found = getParentChain(comment.replies, targetId, [...chain, comment]);
      if (found.length > chain.length) {
        return found;
      }
    }
  }
  return chain;
};

export default function ThreadView() {
  const { roomId, pasteId, commentId } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const user = storage.getUser();

  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [lightboxImages, setLightboxImages] = useState<ImageAttachment[] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [upvotedComments, setUpvotedComments] = useState<Set<number>>(new Set());
  const [selectedUserProfile, setSelectedUserProfile] = useState<string | null>(null);
  const [collapsedComments, setCollapsedComments] = useState<Set<number>>(new Set());
  const [showParentContext, setShowParentContext] = useState(true);

  // Get all replies from storage/state (in real app, this would come from API)
  const allPastes = storage.getPastes() || [];
  const foundPaste = allPastes.find(p => p.id === parseInt(pasteId || '1'));

  // Mock replies - in production, this would be fetched with the paste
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

  const [allReplies, setAllReplies] = useState<Reply[]>(INITIAL_REPLIES);

  // Find the target comment and its parent chain
  const targetCommentId = parseInt(commentId || '0');
  const targetComment = findCommentById(allReplies, targetCommentId);
  const parentChain = getParentChain(allReplies, targetCommentId);

  // Remove the target comment from parent chain (it's shown separately)
  const contextChain = parentChain.slice(0, -1);

  useEffect(() => {
    if (!targetComment) {
      navigate(`/room/${roomId}/paste/${pasteId}`);
    }
  }, [targetComment, navigate, roomId, pasteId]);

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

    setAllReplies(addReplyToComment(allReplies));
    setReplyingTo(null);
  };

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

    setAllReplies(upvoteComment(allReplies));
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

  // Render a single comment card
  const renderComment = (reply: Reply, depth: number = 0, showContinueThread: boolean = true) => {
    const isCollapsed = collapsedComments.has(reply.id);
    const hasReplies = reply.replies && reply.replies.length > 0;
    const isUpvoted = upvotedComments.has(reply.id);
    
    // Show "Continue thread" button at depth 4 or higher
    const shouldShowContinueThread = showContinueThread && depth >= 4 && hasReplies;

    return (
      <div key={reply.id} className="relative">
        {/* Reddit-style tree structure */}
        <div className={`flex gap-2 mt-4 ${depth > 0 ? 'ml-4 md:ml-6' : ''}`}>
          {/* Tree lines - Reddit style */}
          {depth > 0 && (
            <div className="relative flex-shrink-0 w-8 md:w-10">
              {/* Vertical line connecting to parent */}
              <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-300'
              }`} />
              {/* Horizontal line to comment */}
              <div className={`absolute left-0 top-8 w-full h-0.5 ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-300'
              }`} />
            </div>
          )}

          {/* Comment card container */}
          <div className="flex-1 min-w-0">
            <div className={`rounded-xl p-4 border ${
              isDark
                ? 'bg-neutral-950 border-neutral-800'
                : 'bg-white border-neutral-200'
            }`}>
              {/* Comment Header */}
              <div className="flex items-center justify-between mb-3">
                <div 
                  className="flex items-center gap-2 cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedUserProfile(reply.username);
                  }}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all group-hover:scale-110 ${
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
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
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
                        <span>Hide replies</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Comment Content */}
              <div className={`text-sm mb-3 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <ContentWithInlineImages
                  content={reply.content}
                  imageAttachments={reply.imageAttachments}
                  isDark={isDark}
                />
              </div>

              {/* Comment Images */}
              {reply.imageAttachments && reply.imageAttachments.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-3">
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

              {/* Comment Actions */}
              <div className="flex items-center gap-4">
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

              {/* Reply Composer */}
              {replyingTo === reply.id && (
                <div className="mt-3">
                  <MiniReplyComposer
                    onSubmit={(content, images) => handleNestedReply(reply.id, content, images)}
                    onCancel={() => setReplyingTo(null)}
                    placeholder={`Reply to ${reply.username}...`}
                  />
                </div>
              )}
            </div>

            {/* "Continue this thread" button for deep nesting */}
            {shouldShowContinueThread && (
              <div className="mt-3 flex gap-2">
                {/* Tree line for continue button */}
                <div className="relative flex-shrink-0 w-8 md:w-10">
                  <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  } h-6`} />
                  <div className={`absolute left-0 top-6 w-full h-0.5 ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-300'
                  }`} />
                </div>
                <button
                  onClick={() => navigate(`/room/${roomId}/paste/${pasteId}/thread/${reply.replies[0].id}`)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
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

            {/* Nested Replies - ONLY show when NOT collapsed and NOT showing continue thread */}
            {!isCollapsed && hasReplies && !shouldShowContinueThread && (
              <div className="relative">
                {reply.replies.map(childReply => renderComment(childReply, depth + 1, showContinueThread))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (!targetComment) {
    return (
      <div className={`flex-1 flex items-center justify-center ${
        isDark ? 'bg-black text-white' : 'bg-neutral-50 text-neutral-900'
      }`}>
        <div className="text-center">
          <h2 className="text-2xl mb-2">Comment not found</h2>
          <button
            onClick={() => navigate(`/room/${roomId}/paste/${pasteId}`)}
            className={`px-4 py-2 rounded-lg ${
              isDark
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            Back to Discussion
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-black' : 'bg-neutral-50'}`}>
      {/* Header with Navigation */}
      <div className={`sticky top-0 z-10 border-b ${
        isDark
          ? 'bg-neutral-950 border-neutral-800'
          : 'bg-white border-neutral-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => {
              // Navigate back and scroll to the original comment after a brief delay
              navigate(`/room/${roomId}/paste/${pasteId}`);
              setTimeout(() => {
                const element = document.getElementById(`comment-${commentId}`);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  // Add brief highlight effect
                  element.style.transition = 'all 0.4s ease-in-out';
                  element.style.transform = 'scale(1.01)';
                  element.style.boxShadow = isDark 
                    ? '0 0 0 2px rgba(148, 163, 184, 0.3), 0 0 15px rgba(148, 163, 184, 0.2)'
                    : '0 0 0 2px rgba(148, 163, 184, 0.4), 0 0 15px rgba(148, 163, 184, 0.3)';
                  
                  setTimeout(() => {
                    element.style.transform = 'scale(1)';
                    element.style.boxShadow = 'none';
                  }, 1200);
                }
              }, 100);
            }}
            className={`flex items-center gap-2 text-sm transition-colors ${
              isDark
                ? 'text-neutral-400 hover:text-white'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to full discussion
          </button>

          {foundPaste && (
            <div className="mt-3">
              <h2 className={`text-lg ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                {foundPaste.title}
              </h2>
              <div className={`text-xs mt-1 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                Viewing comment thread
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Parent Context - Collapsible */}
        {contextChain.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => setShowParentContext(!showParentContext)}
              className={`flex items-center gap-2 text-sm mb-3 transition-colors ${
                isDark
                  ? 'text-neutral-400 hover:text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {showParentContext ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <span>
                {showParentContext ? 'Hide' : 'Show'} parent context ({contextChain.length} {contextChain.length === 1 ? 'comment' : 'comments'})
              </span>
            </button>

            {showParentContext && (
              <div className={`rounded-xl border p-4 mb-4 ${
                isDark
                  ? 'bg-neutral-900/50 border-neutral-800'
                  : 'bg-neutral-100/50 border-neutral-200'
              }`}>
                <div className={`text-xs mb-3 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Parent comments for context:
                </div>
                {contextChain.map((parent, index) => (
                  <div
                    key={parent.id}
                    className={`mb-3 pb-3 ${
                      index < contextChain.length - 1 ? 'border-b' : ''
                    } ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                        isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'
                      }`}>
                        {parent.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className={`text-xs ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                          {parent.username}
                        </div>
                        <div className={`text-xs ${isDark ? 'text-neutral-600' : 'text-neutral-500'}`}>
                          {parent.timestamp}
                        </div>
                      </div>
                    </div>
                    <div className={`text-sm line-clamp-3 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                      <ContentWithInlineImages
                        content={parent.content}
                        imageAttachments={parent.imageAttachments}
                        isDark={isDark}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Thread - Target Comment and Its Replies */}
        <div>
          <div className={`text-sm mb-4 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            {targetComment.replies.length > 0 ? (
              <>Viewing this comment and {targetComment.replies.length} {targetComment.replies.length === 1 ? 'reply' : 'replies'}</>
            ) : (
              <>Viewing this comment</>
            )}
          </div>

          {/* Render target comment and all its replies with fresh indentation */}
          {renderComment(targetComment, 0, true)}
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
    </div>
  );
}