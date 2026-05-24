import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Clock, TrendingUp, ArrowUp, Save, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Paste } from '../types/paste';
import { storage } from '../utils/storage';
import PasteCard from './paste-card';

interface MindboardEnhancedProps {
  roomId: string;
  pastes: Paste[];
  onCreatePaste: () => void;
  onUpvote: (pasteId: number) => void;
}

interface SavedFilter {
  id: string;
  name: string;
  searchQuery: string;
  selectedTag: string;
  sortBy: 'new' | 'hot';
}

export default function MindboardEnhanced({ roomId, pastes, onCreatePaste, onUpvote }: MindboardEnhancedProps) {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState<'new' | 'hot'>('hot');
  const [currentPage, setCurrentPage] = useState(1);
  const [showJumpToTop, setShowJumpToTop] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const postRefs = useRef<(HTMLDivElement | null)[]>([]);

  const POSTS_PER_PAGE = 20;

  // Track user votes (prevent multiple votes)
  const [userVotes, setUserVotes] = useState<{ [questionId: number]: 'up' | 'down' }>(() => {
    const saved = localStorage.getItem(`question_votes_${roomId}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(`question_votes_${roomId}`, JSON.stringify(userVotes));
  }, [userVotes, roomId]);

  // Saved filters
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(() => {
    const saved = storage.getSavedFilters();
    return saved || [];
  });
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterName, setFilterName] = useState('');

  // Get all unique tags
  const allTags = Array.from(new Set(
    pastes.filter(p => p.roomId === roomId).flatMap(p => p.tags)
  ));

  // Room name lookup
  const roomNames: Record<string, string> = {
    'cs': 'Computer Science',
    'eng': 'Engineering',
    'chem': 'Chemistry',
    'math': 'Mathematics',
    'phys': 'Physics',
    'bio': 'Biology',
  };

  // Filter and sort pastes
  const filteredPastes = pastes
    .filter(paste => {
      const matchesRoom = paste.roomId === roomId;
      const matchesSearch = paste.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           paste.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = !selectedTag || paste.tags.includes(selectedTag);
      return matchesRoom && matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      if (sortBy === 'hot') {
        return b.upvotes - a.upvotes;
      }
      return 0; // 'new' would need timestamps to sort properly
    });

  // Limit displayed posts (for pagination)
  const totalPages = Math.ceil(filteredPastes.length / POSTS_PER_PAGE);
  const displayedPastes = filteredPastes.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);
  
  // Reset page when roomId or filters change
  useEffect(() => {
    setCurrentPage(1);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [roomId, searchQuery, selectedTag, sortBy]);

  // Handle scroll for jump to top button
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      // Show jump to top button when scrolled down
      setShowJumpToTop(container.scrollTop > 500);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Save filters to storage
  useEffect(() => {
    storage.setSavedFilters(savedFilters);
  }, [savedFilters]);

  const handleJumpToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveFilter = () => {
    if (!filterName.trim()) return;

    const newFilter: SavedFilter = {
      id: Date.now().toString(),
      name: filterName,
      searchQuery,
      selectedTag,
      sortBy,
    };

    setSavedFilters([...savedFilters, newFilter]);
    setFilterName('');
    setShowFilterModal(false);
  };

  const handleLoadFilter = (filter: SavedFilter) => {
    setSearchQuery(filter.searchQuery);
    setSelectedTag(filter.selectedTag);
    setSortBy(filter.sortBy);
  };

  const handleDeleteFilter = (filterId: string) => {
    setSavedFilters(savedFilters.filter(f => f.id !== filterId));
  };

  const handleMinimapNavigate = (index: number) => {
    const postElement = postRefs.current[index];
    if (postElement && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const elementTop = postElement.offsetTop;
      container.scrollTo({ top: elementTop - 100, behavior: 'smooth' });
    }
  };

  // Calculate scroll percentage for minimap
  const scrollPercentage = scrollContainerRef.current 
    ? (scrollContainerRef.current.scrollTop / (scrollContainerRef.current.scrollHeight - scrollContainerRef.current.clientHeight)) * 100 
    : 0;

  return (
    <div ref={scrollContainerRef} className="h-full overflow-y-auto relative mindboard-scroll-container pb-20 md:pb-0">
      <div className="max-w-8xl mx-auto px-3 sm:px-4 md:px-6 py-3 md:py-4">
        {/* Compact Header */}
        <div className="mb-2 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h3 className={`text-xs sm:text-sm ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              {filteredPastes.length} {filteredPastes.length === 1 ? 'Question' : 'Questions'}
            </h3>
          </div>
          
          <button
            onClick={onCreatePaste}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs rounded-lg transition-all ${
              isDark
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask Question</span>
            <span className="sm:hidden">Ask</span>
          </button>
        </div>

        {/* Saved Filters Pills */}
        {savedFilters.length > 0 && (
          <div className="mb-2 flex items-center gap-2 flex-wrap">
            <span className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
              Saved:
            </span>
            {savedFilters.map(filter => (
              <button
                key={filter.id}
                onClick={() => handleLoadFilter(filter)}
                className={`group flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-all ${
                  isDark 
                    ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700' 
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                <span>{filter.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFilter(filter.id);
                  }}
                  className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                    isDark ? 'hover:text-red-400' : 'hover:text-red-600'
                  }`}
                >
                  <X className="w-3 h-3" />
                </button>
              </button>
            ))}
          </div>
        )}

        {/* Compact Search and Filters */}
        <div className="mb-2 sm:mb-3 space-y-1.5 sm:space-y-2">
          {/* Search */}
          <div className="relative">
            <Search className={`absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${
              isDark ? 'text-neutral-500' : 'text-neutral-500'
            }`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className={`w-full pl-8 sm:pl-9 pr-2.5 sm:pr-3 py-1.5 sm:py-2 text-xs border rounded-lg focus:outline-none focus:ring-1 transition-shadow ${
                isDark 
                  ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-500 focus:ring-neutral-700' 
                  : 'bg-white border-neutral-200 text-neutral-900 focus:ring-neutral-400'
              }`}
            />
          </div>

          {/* Compact Filters Row */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Sort Buttons */}
            <button
              onClick={() => setSortBy('new')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs transition-colors whitespace-nowrap ${
                sortBy === 'new'
                  ? isDark
                    ? 'bg-neutral-700 text-white'
                    : 'bg-neutral-700 text-white'
                  : isDark 
                    ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white' 
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>New</span>
            </button>
            <button
              onClick={() => setSortBy('hot')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs transition-colors whitespace-nowrap ${
                sortBy === 'hot'
                  ? isDark
                    ? 'bg-neutral-700 text-white'
                    : 'bg-neutral-700 text-white'
                  : isDark 
                    ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white' 
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              <span>Top</span>
            </button>
            
            <div className={`w-px h-4 ${isDark ? 'bg-neutral-800' : 'bg-neutral-300'}`} />
            
            {/* Tag Filters */}
            <button
              onClick={() => setSelectedTag('')}
              className={`px-2.5 py-1.5 rounded text-xs transition-colors whitespace-nowrap ${
                !selectedTag
                  ? isDark
                    ? 'bg-neutral-700 text-white'
                    : 'bg-neutral-700 text-white'
                  : isDark 
                    ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white' 
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              All
            </button>
            {allTags.slice(0, 5).map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1.5 rounded text-xs transition-colors whitespace-nowrap ${
                  selectedTag === tag
                    ? isDark
                      ? 'bg-neutral-700 text-white'
                      : 'bg-neutral-700 text-white'
                    : isDark 
                      ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white' 
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {tag}
              </button>
            ))}
            
            {/* Save Filter Button */}
            <button
              onClick={() => setShowFilterModal(true)}
              className={`ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs transition-colors ${
                isDark 
                  ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white' 
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
              title="Save current filter"
            >
              <Save className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-2 mb-4">
          {displayedPastes.length > 0 ? (
            <>
              {displayedPastes.map((paste, index) => (
                <div 
                  key={paste.id}
                  ref={(el) => (postRefs.current[index] = el)}
                >
                  <PasteCard
                    paste={paste}
                    onUpvote={onUpvote}
                  />
                </div>
              ))}
            </>
          ) : (
            <div className={`text-center py-16 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              No questions found
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className={`flex items-center justify-center gap-2 py-4 pb-8 border-t ${
            isDark ? 'border-neutral-800' : 'border-neutral-200'
          }`}>
            <button
              onClick={() => {
                setCurrentPage(p => Math.max(1, p - 1));
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={currentPage === 1}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all ${
                currentPage === 1
                  ? isDark
                    ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                    : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  : isDark
                    ? 'bg-neutral-800 text-white hover:bg-neutral-700'
                    : 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className={`flex items-center gap-1 text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              <span>Page</span>
              <span className={`px-2 py-1 rounded ${isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'}`}>
                {currentPage}
              </span>
              <span>of</span>
              <span>{totalPages}</span>
              <span className="hidden sm:inline">
                ({((currentPage - 1) * POSTS_PER_PAGE) + 1}–{Math.min(currentPage * POSTS_PER_PAGE, filteredPastes.length)} of {filteredPastes.length})
              </span>
            </div>

            <button
              onClick={() => {
                setCurrentPage(p => Math.min(totalPages, p + 1));
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={currentPage === totalPages}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all ${
                currentPage === totalPages
                  ? isDark
                    ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                    : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  : isDark
                    ? 'bg-neutral-800 text-white hover:bg-neutral-700'
                    : 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300'
              }`}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Jump to Top Button */}
      {showJumpToTop && (
        <button
          onClick={handleJumpToTop}
          className={`fixed bottom-8 right-8 p-4 rounded-full shadow-2xl transition-all hover:scale-110 z-20 ${
            isDark 
              ? 'bg-white text-black hover:bg-neutral-200' 
              : 'bg-neutral-900 text-white hover:bg-neutral-800'
          }`}
          title="Jump to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Save Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowFilterModal(false)}>
          <div 
            className={`w-full max-w-md rounded-2xl p-6 ${
              isDark ? 'bg-neutral-900' : 'bg-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={`text-lg mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              Save Current Filter
            </h3>
            <input
              type="text"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              placeholder="Filter name (e.g., 'My favorite topics')"
              className={`w-full px-4 py-3 text-sm border rounded-lg focus:outline-none focus:ring-2 mb-4 ${
                isDark 
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400 focus:ring-slate-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:ring-slate-400'
              }`}
              autoFocus
            />
            <div className={`text-xs mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              This will save: {searchQuery && `search "${searchQuery}"`}{searchQuery && (selectedTag || sortBy !== 'hot') && ', '}
              {selectedTag && `tag "${selectedTag}"`}{selectedTag && sortBy !== 'hot' && ', '}
              {sortBy !== 'hot' && `sort by "${sortBy}"`}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilterModal(false)}
                className={`flex-1 px-4 py-2 rounded-lg text-sm transition-colors ${
                  isDark 
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFilter}
                disabled={!filterName.trim()}
                className={`flex-1 px-4 py-2 rounded-lg text-sm transition-colors ${
                  filterName.trim()
                    ? isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                    : isDark
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}