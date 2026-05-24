import { MessageCircle, TrendingUp, Edit2, Check, X, Upload, Tag } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { countries, availableInterests } from '../types/user';

export default function DashboardPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const user = storage.getUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isEditingInterests, setIsEditingInterests] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [newBio, setNewBio] = useState(user?.bio || '');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);

  // Calculate real stats from storage using useMemo (no infinite loop)
  const stats = useMemo(() => {
    const currentUser = storage.getUser();
    const pastes = storage.getPastes() || [];
    const userPastes = pastes.filter(p => p.username === currentUser?.username);
    
    // Count total upvotes across all user's posts
    let totalUpvotes = 0;
    userPastes.forEach(paste => {
      totalUpvotes += paste.upvotes || 0;
    });

    return {
      questionsAsked: userPastes.length,
      totalUpvotes: totalUpvotes,
    };
  }, []);

  // Get recent activity
  const recentActivity = useMemo(() => {
    const currentUser = storage.getUser();
    const pastes = storage.getPastes() || [];
    
    // Get user's own posts
    const userPosts = pastes.filter(p => p.username === currentUser?.username).map(p => ({
      id: p.id,
      title: p.title,
      type: 'question',
      upvotes: p.upvotes || 0,
      timestamp: p.timestamp,
      roomId: 'compsci', // You can add room tracking later
    }));

    // Get posts user has contributed to (answered)
    const contributedPosts: any[] = [];
    pastes.forEach(paste => {
      if (paste.replies) {
        const userReplies = paste.replies.filter((r: any) => r.username === currentUser?.username);
        if (userReplies.length > 0 && paste.username !== currentUser?.username) {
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
  }, []);

  const country = countries.find(c => c.code === user?.country);

  const handleSaveUsername = () => {
    if (newUsername.trim()) {
      const updatedUser = { ...user, username: newUsername.trim() };
      storage.setUser(updatedUser);
      setIsEditingUsername(false);
      window.location.reload(); // Reload to update username everywhere
    }
  };

  const handleSaveBio = () => {
    const updatedUser = { ...user, bio: newBio.trim() };
    storage.setUser(updatedUser);
    setIsEditingBio(false);
  };

  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const updatedUser = { ...user, profilePicture: base64String };
        storage.setUser(updatedUser);
        window.location.reload(); // Reload to show new picture
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSaveInterests = () => {
    const updatedUser = { ...user, interests: selectedInterests };
    storage.setUser(updatedUser);
    setIsEditingInterests(false);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-6 transition-colors duration-500 ${isDark ? 'bg-black' : 'bg-neutral-50'}`}>
      <div className="max-w-3xl mx-auto">
        {/* Profile Header */}
        <div className={`rounded-2xl p-6 mb-6 transition-colors duration-500 ${
          isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200'
        }`}>
          {/* Avatar & Name */}
          <div className="flex items-start gap-4 mb-6">
            <div className="relative">
              {user?.profilePicture ? (
                <img 
                  src={user.profilePicture} 
                  alt={user.username}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl ${
                  isDark ? 'bg-neutral-700 text-white' : 'bg-neutral-200 text-neutral-900'
                }`}>
                  {user?.username?.[0]?.toUpperCase()}
                </div>
              )}
              {country && (
                <div className={`absolute bottom-0 right-0 text-xl rounded-full w-7 h-7 flex items-center justify-center shadow-lg border-2 ${
                  isDark ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-200'
                }`}>
                  {country.flag}
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`absolute -top-1 -right-1 p-1.5 rounded-full transition-colors ${
                  isDark ? 'bg-neutral-800 text-white hover:bg-neutral-700' : 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300'
                }`}
              >
                <Upload className="w-3 h-3" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePictureUpload}
                className="hidden"
              />
            </div>
            
            <div className="flex-1">
              {/* Username */}
              {isEditingUsername ? (
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-lg transition-colors duration-500 ${
                      isDark 
                        ? 'bg-neutral-800 text-white border border-neutral-700' 
                        : 'bg-neutral-50 text-neutral-900 border border-neutral-300'
                    }`}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveUsername}
                    className={`p-2 rounded-lg transition-colors ${
                      isDark ? 'bg-green-900 text-green-300 hover:bg-green-800' : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setNewUsername(user?.username || '');
                      setIsEditingUsername(false);
                    }}
                    className={`p-2 rounded-lg transition-colors ${
                      isDark ? 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-2">
                  <h1 className={`text-2xl transition-colors duration-500 ${
                    isDark ? 'text-white' : 'text-neutral-900'
                  }`}>
                    {user?.username}
                  </h1>
                  <button
                    onClick={() => setIsEditingUsername(true)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isDark ? 'text-neutral-500 hover:text-white hover:bg-neutral-800' : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100'
                    }`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
              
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
          {isEditingBio ? (
            <div className="mb-6">
              <textarea
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                placeholder="Write something about yourself..."
                rows={3}
                className={`w-full px-3 py-2 rounded-lg text-sm transition-colors duration-500 ${
                  isDark 
                    ? 'bg-neutral-800 text-white border border-neutral-700' 
                    : 'bg-neutral-50 text-neutral-900 border border-neutral-300'
                }`}
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSaveBio}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    isDark ? 'bg-green-900 text-green-300 hover:bg-green-800' : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setNewBio(user?.bio || '');
                    setIsEditingBio(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    isDark ? 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => setIsEditingBio(true)}
              className={`mb-6 cursor-pointer p-3 rounded-lg transition-colors ${
                isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-50'
              }`}
            >
              <p className={`text-sm ${
                isDark ? 'text-neutral-300' : 'text-neutral-700'
              }`}>
                {user?.bio || 'Click to add a bio...'}
              </p>
            </div>
          )}

          {/* Interests */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag className={`w-4 h-4 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`} />
                <h3 className={`text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  Interests
                </h3>
              </div>
              <button
                onClick={() => setIsEditingInterests(!isEditingInterests)}
                className={`text-xs px-3 py-1 rounded-lg transition-colors ${
                  isDark ? 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {isEditingInterests ? 'Done' : 'Edit'}
              </button>
            </div>

            {isEditingInterests ? (
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {availableInterests.map((interest) => (
                    <button
                      key={interest}
                      onClick={() => handleToggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                        selectedInterests.includes(interest)
                          ? isDark ? 'bg-neutral-700 text-white border-2 border-neutral-500' : 'bg-neutral-800 text-white border-2 border-neutral-600'
                          : isDark ? 'bg-neutral-800 text-neutral-400 hover:bg-neutral-750' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleSaveInterests}
                  className={`w-full px-4 py-2 rounded-lg text-sm transition-colors ${
                    isDark ? 'bg-green-900 text-green-300 hover:bg-green-800' : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  Save Interests
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(user?.interests && user.interests.length > 0) ? (
                  user.interests.map((interest) => (
                    <span
                      key={interest}
                      className={`px-3 py-1.5 rounded-lg text-xs ${
                        isDark ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <p className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                    Click Edit to add interests
                  </p>
                )}
              </div>
            )}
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
        <div className={`rounded-2xl p-6 transition-colors duration-500 ${
          isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200'
        }`}>
          <h2 className={`text-lg mb-4 ${
            isDark ? 'text-white' : 'text-neutral-900'
          }`}>
            Recent Activity
          </h2>
          
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => navigate(`/room/${item.roomId}/questions`)}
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
              No activity yet. Start by asking a question!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}