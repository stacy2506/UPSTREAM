import { X, MessageCircle, TrendingUp, Tag } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { countries, availableInterests } from '../types/user';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../utils/storage';

interface UserProfileModalProps {
  username: string;
  onClose: () => void;
}

export default function UserProfileModal({ username, onClose }: UserProfileModalProps) {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  // Calculate real stats from storage
  const stats = useMemo(() => {
    const pastes = storage.getPastes() || [];
    const userPastes = pastes.filter(p => p.username === username);
    
    // Count total upvotes across all user's posts
    let totalUpvotes = 0;
    userPastes.forEach(paste => {
      totalUpvotes += paste.upvotes || 0;
    });

    return {
      questionsAsked: userPastes.length,
      totalUpvotes: totalUpvotes,
    };
  }, [username]);

  // Get recent activity
  const recentActivity = useMemo(() => {
    const pastes = storage.getPastes() || [];
    
    // Get user's own posts
    const userPosts = pastes.filter(p => p.username === username).map(p => ({
      id: p.id,
      title: p.title,
      type: 'question',
      upvotes: p.upvotes || 0,
      timestamp: p.timestamp,
      roomId: 'compsci',
    }));

    // Get posts user has contributed to (answered)
    const contributedPosts: any[] = [];
    pastes.forEach(paste => {
      if (paste.replies) {
        const userReplies = paste.replies.filter((r: any) => r.username === username);
        if (userReplies.length > 0 && paste.username !== username) {
          contributedPosts.push({
            id: paste.id,
            title: paste.title,
            type: 'answer',
            upvotes: userReplies.reduce((sum: number, r: any) => sum + (r.upvotes || 0), 0),
            timestamp: userReplies[0].timestamp,
            roomId: 'compsci',
          });
        }
      }
    });

    return [...userPosts, ...contributedPosts].slice(0, 10);
  }, [username]);

  // Mock user data - in real app, fetch from API
  const userData = {
    username,
    countryCode: username === 'Alice' ? 'US' : username === 'Bob' ? 'GB' : username === 'Charlie' ? 'CA' : 'FR',
    bio: 'Passionate about STEM and learning new things every day!',
    interests: username === 'Alice' ? ['Machine Learning', 'Web Development', 'AI/ML'] 
              : username === 'Bob' ? ['Algorithms', 'Data Science', 'Mathematics']
              : ['Physics', 'Engineering', 'Robotics'],
  };

  const country = countries.find(c => c.code === userData.countryCode);

  const handleActivityClick = (item: any) => {
    onClose();
    navigate(`/room/${item.roomId}/questions`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className={`w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl transition-colors duration-500 max-h-[90vh] overflow-y-auto ${
          isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b" style={{
          backgroundColor: isDark ? '#171717' : '#ffffff',
          borderColor: isDark ? '#262626' : '#e5e5e5'
        }}>
          <h2 className={`text-lg ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            User Profile
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? 'bg-neutral-800 text-white hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Profile Header */}
          <div className="mb-6">
            {/* Avatar & Name */}
            <div className="flex items-start gap-4 mb-6">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl relative flex-shrink-0 ${
                isDark ? 'bg-neutral-700 text-white' : 'bg-neutral-200 text-neutral-900'
              }`}>
                {username[0].toUpperCase()}
                {country && (
                  <div className={`absolute bottom-0 right-0 text-xl rounded-full w-7 h-7 flex items-center justify-center shadow-lg border-2 ${
                    isDark ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-200'
                  }`}>
                    {country.flag}
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <h1 className={`text-2xl mb-2 transition-colors duration-500 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  {username}
                </h1>
                
                {country && (
                  <span className={`text-xs px-2 py-1 rounded-md inline-block ${
                    isDark ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-100 text-neutral-600'
                  }`}>
                    {country.name}
                  </span>
                )}
              </div>
            </div>

            {/* Bio */}
            <div className="mb-6">
              <p className={`text-sm ${
                isDark ? 'text-neutral-300' : 'text-neutral-700'
              }`}>
                {userData.bio}
              </p>
            </div>

            {/* Interests */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Tag className={`w-4 h-4 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`} />
                <h3 className={`text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  Interests
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {userData.interests.map((interest) => (
                  <span
                    key={interest}
                    className={`px-3 py-1.5 rounded-lg text-xs ${
                      isDark ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-4 rounded-xl ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-50'
              }`}>
                <div className={`flex items-center gap-2 mb-1 ${
                  isDark ? 'text-neutral-400' : 'text-neutral-600'
                }`}>
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-xs">Questions</span>
                </div>
                <p className={`text-2xl ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  {stats.questionsAsked}
                </p>
              </div>

              <div className={`p-4 rounded-xl ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-50'
              }`}>
                <div className={`flex items-center gap-2 mb-1 ${
                  isDark ? 'text-neutral-400' : 'text-neutral-600'
                }`}>
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs">Upvotes</span>
                </div>
                <p className={`text-2xl ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  {stats.totalUpvotes}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className={`text-lg mb-4 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              Recent Activity
            </h3>
            
            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    onClick={() => handleActivityClick(item)}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isDark 
                        ? 'bg-neutral-800 hover:bg-neutral-750 border border-neutral-700' 
                        : 'bg-neutral-50 hover:bg-neutral-100 border border-neutral-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className={`text-sm mb-1 ${
                          isDark ? 'text-white' : 'text-neutral-900'
                        }`}>
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            item.type === 'question'
                              ? isDark ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-700'
                              : isDark ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-700'
                          }`}>
                            {item.type}
                          </span>
                          <span className={`text-xs ${
                            isDark ? 'text-neutral-500' : 'text-neutral-500'
                          }`}>
                            {item.upvotes} upvotes • {item.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-sm text-center py-8 ${
                isDark ? 'text-neutral-500' : 'text-neutral-400'
              }`}>
                No activity yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}