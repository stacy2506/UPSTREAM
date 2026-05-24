/**
 * Discussions Panel
 * Shows active discussions, suggested topics, and create new discussion form
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Users, ArrowUp, Plus, Tag, TrendingUp, MessageSquare, ChevronDown, ChevronUp, Share2, Archive } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { useTheme } from '../../contexts/ThemeContext';
import { DiscussionRoom, DiscussionSuggestion } from '../../types/discussion';
import { DUMMY_DISCUSSIONS, DUMMY_SUGGESTIONS } from '../../data/dummy-discussions';
import { storage } from '../../utils/storage';
import { toast } from 'sonner@2.0.3';

interface DiscussionsPanelProps {
  roomId: string;
}

// Mock user permissions - will be fetched from backend
interface UserPermissions {
  canCreateDiscussions: boolean;
  requirements: {
    accountAgeDays: number;
    currentAgeDays: number;
    activityScore: number;
    currentScore: number;
  };
}

export default function DiscussionsPanel({ roomId }: DiscussionsPanelProps) {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const user = storage.getUser();

  const [activeDiscussions, setActiveDiscussions] = useState<DiscussionRoom[]>([]);
  const [suggestions, setSuggestions] = useState<DiscussionSuggestion[]>([]);
  const [votedSuggestions, setVotedSuggestions] = useState<Set<string>>(new Set());
  
  // Create new discussion form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');

  // Collapsible sections
  const [suggestedCollapsed, setSuggestedCollapsed] = useState(false);
  const [activeCollapsed, setActiveCollapsed] = useState(false);

  // Load discussions for this room
  useEffect(() => {
    const roomDiscussions = DUMMY_DISCUSSIONS.filter(d => d.roomId === roomId && d.status === 'active');
    setActiveDiscussions(roomDiscussions);

    const roomSuggestions = DUMMY_SUGGESTIONS.filter(s => s.roomId === roomId);
    setSuggestions(roomSuggestions.sort((a, b) => b.votes - a.votes));
  }, [roomId]);

  // Calculate time remaining
  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date().getTime();
    const expires = new Date(expiresAt).getTime();
    const diff = expires - now;

    if (diff <= 0) return 'Ended';

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m left`;
    }
    return `${minutes}m left`;
  };

  // Handle vote on suggestion
  const handleVote = (suggestionId: string) => {
    if (!user) {
      toast.error('Please log in to vote');
      return;
    }

    if (votedSuggestions.has(suggestionId)) {
      toast.info('You already voted for this');
      return;
    }

    setSuggestions(prev => prev.map(s => 
      s.id === suggestionId 
        ? { ...s, votes: s.votes + 1, votedBy: [...s.votedBy, user.username] }
        : s
    ).sort((a, b) => b.votes - a.votes));

    setVotedSuggestions(prev => new Set([...prev, suggestionId]));
    toast.success('Vote added!');
  };

  // Handle create new discussion
  const handleCreateDiscussion = () => {
    if (!user) {
      toast.error('Please log in to create discussions');
      return;
    }

    if (!newTitle.trim()) {
      toast.error('Please enter a title');
      return;
    }

    const tags = newTags.split(',').map(t => t.trim()).filter(t => t);
    
    if (tags.length === 0) {
      toast.error('Please add at least one tag');
      return;
    }

    // Create new discussion (in real app, this would be an API call)
    const newDiscussion: DiscussionRoom = {
      id: `disc-${Date.now()}`,
      title: newTitle,
      description: newDescription || undefined,
      tags,
      roomId,
      creatorUsername: user.username,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60 * 60000).toISOString(), // 1 hour default
      activeParticipants: 1,
      status: 'active',
    };

    setActiveDiscussions(prev => [newDiscussion, ...prev]);
    toast.success('Discussion created!');
    
    // Reset form
    setNewTitle('');
    setNewDescription('');
    setNewTags('');
    setShowCreateForm(false);

    // Navigate to the new discussion
    navigate(`/room/${roomId}/discussion/${newDiscussion.id}`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 md:p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg md:text-xl flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Active Discussions
            </h1>
            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Join time-boxed discussions on trending topics
            </p>
          </div>
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="gap-2 h-8 text-[13px]"
            size="sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Create
          </Button>
        </div>

        {/* Create New Discussion Form */}
        {showCreateForm && (
          <Card className={`p-3 border ${isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <h3 className="text-sm mb-3">Create New Discussion</h3>
            <div className="space-y-2">
              <div>
                <label className="text-[11px] opacity-70 block mb-1">Title *</label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Rust vs Go for microservices"
                  className={`text-[13px] h-9 ${isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50'}`}
                />
              </div>
              <div>
                <label className="text-[11px] opacity-70 block mb-1">Tags * (comma-separated)</label>
                <Input
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="e.g., rust, golang, microservices"
                  className={`text-[13px] h-9 ${isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50'}`}
                />
              </div>
              <div>
                <label className="text-[11px] opacity-70 block mb-1">Description (optional)</label>
                <Textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide context or specific questions to discuss..."
                  rows={2}
                  className={`text-[13px] ${isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50'}`}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewTitle('');
                    setNewDescription('');
                    setNewTags('');
                  }}
                  className="h-8 text-[13px]"
                >
                  Cancel
                </Button>
                <Button onClick={handleCreateDiscussion} size="sm" className="h-8 text-[13px]">
                  Create Discussion
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Suggested Topics (AT TOP) */}
        <div>
          <button
            onClick={() => setSuggestedCollapsed(!suggestedCollapsed)}
            className="w-full flex items-center justify-between mb-2 group"
          >
            <h2 className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Suggested Topics
              <span className={`text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>({suggestions.length})</span>
            </h2>
            {suggestedCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          
          {!suggestedCollapsed && (
            <>
              <p className={`text-[11px] mb-3 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                Vote for topics you'd like to discuss. Highly voted suggestions may become active discussions!
              </p>
              
              <div className="space-y-2">
                {suggestions.map(suggestion => (
                  <Card
                    key={suggestion.id}
                    className={`p-3 ${isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center gap-0.5 shrink-0">
                        <Button
                          size="sm"
                          variant={votedSuggestions.has(suggestion.id) ? 'default' : 'outline'}
                          className="h-7 w-7 p-0"
                          onClick={() => handleVote(suggestion.id)}
                          disabled={votedSuggestions.has(suggestion.id)}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <span className="text-[11px] opacity-70">{suggestion.votes}</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm mb-1">{suggestion.title}</h3>
                        {suggestion.description && (
                          <p className={`text-[11px] mb-2 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                            {suggestion.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {suggestion.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-[10px] h-4 px-1.5">
                              {tag}
                            </Badge>
                          ))}
                          <span className={`text-[10px] ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                            • by {suggestion.suggestedBy}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Active Discussions List (BELOW SUGGESTED) */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveCollapsed(!activeCollapsed)}
            className="w-full flex items-center justify-between group"
          >
            <h2 className="text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Active Discussions
              <span className={`text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>({activeDiscussions.length})</span>
            </h2>
            {activeCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          {!activeCollapsed && (
            <div className="mt-2 space-y-2">
              {activeDiscussions.length === 0 ? (
                <Card className={`p-6 text-center ${isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-50 border-neutral-200'}`}>
                  <MessageSquare className="w-10 h-10 mx-auto opacity-30 mb-2" />
                  <p className="text-sm opacity-60">No active discussions right now</p>
                  <p className="text-[11px] opacity-40 mt-1">Be the first to create one!</p>
                </Card>
              ) : (
                activeDiscussions.map(discussion => (
                  <Card
                    key={discussion.id}
                    className={`p-3 cursor-pointer hover:shadow-lg transition-all ${
                      isDark ? 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800' : 'bg-white border-neutral-200 hover:bg-neutral-50'
                    }`}
                    onClick={() => navigate(`/room/${roomId}/discussion/${discussion.id}`)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm mb-1 line-clamp-2">{discussion.title}</h3>
                        {discussion.description && (
                          <p className={`text-[11px] mb-2 line-clamp-2 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                            {discussion.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {discussion.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-[10px] h-4 px-1.5">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div className={`flex items-center gap-1 text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                          <Users className="w-3 h-3" />
                          <span>{discussion.activeParticipants}</span>
                        </div>
                        <div className={`flex items-center gap-1 text-[11px] ${

                          getTimeRemaining(discussion.expiresAt).includes('m left') && 

                          parseInt(getTimeRemaining(discussion.expiresAt)) < 10

                            ? 'text-red-500'

                            : isDark ? 'text-neutral-400' : 'text-neutral-600'

                        }`}>
                          <Clock className="w-3 h-3" />
                          <span>{getTimeRemaining(discussion.expiresAt)}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}