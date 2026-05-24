import { useNavigate } from 'react-router-dom';
import { GitMerge, Users, Zap, BookOpen } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-black to-neutral-950' 
        : 'bg-gradient-to-br from-neutral-50 to-neutral-100'
    }`}>
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <GitMerge className={`w-8 h-8 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
          <span className={`transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>UPSTREAM</span>
        </div>
        <button
          onClick={() => navigate('/auth')}
          className={`px-4 py-2 rounded-lg transition-all duration-500 ${
            isDark 
              ? 'bg-neutral-900 text-white hover:bg-neutral-800 border border-neutral-800' 
              : 'bg-white text-neutral-900 hover:bg-neutral-50 border border-neutral-200'
          }`}
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className={`transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            Connect, Collaborate, Create
          </h1>
          <p className={`max-w-2xl mx-auto mb-8 transition-colors duration-500 ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
            Join a vibrant community of STEM enthusiasts. Share knowledge, collaborate on projects, 
            and engage in real-time discussions across computer science, engineering, chemistry, and more.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className={`px-8 py-3 rounded-lg transition-all duration-500 shadow-lg ${
              isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            Get Started
          </button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className={`p-6 rounded-xl transition-all duration-500 ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors duration-500 ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
              <Users className={`w-6 h-6 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            </div>
            <h3 className={`transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>Subject Rooms</h3>
            <p className={`text-sm transition-colors duration-500 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Join dedicated rooms for different STEM subjects and connect with like-minded peers.
            </p>
          </div>

          <div className={`p-6 rounded-xl transition-all duration-500 ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors duration-500 ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
              <Zap className={`w-6 h-6 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            </div>
            <h3 className={`transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>Real-time Chat</h3>
            <p className={`text-sm transition-colors duration-500 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Engage in instant conversations and get quick answers to your questions.
            </p>
          </div>

          <div className={`p-6 rounded-xl transition-all duration-500 ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200 shadow-sm'}`}>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors duration-500 ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
              <BookOpen className={`w-6 h-6 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            </div>
            <h3 className={`transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>Code & Paste</h3>
            <p className={`text-sm transition-colors duration-500 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Share code snippets, notes, and resources with the community effortlessly.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}