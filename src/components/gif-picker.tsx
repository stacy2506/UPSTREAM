import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface GifPickerProps {
  onSelect: (gifUrl: string) => void;
  onClose: () => void;
}

// Popular GIF URLs for quick selection
const trendingGifs = [
  'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
  'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
  'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif',
  'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
  'https://media.giphy.com/media/d2Z9QYzA2aidiWn6/giphy.gif',
  'https://media.giphy.com/media/YRuFixSNWFVcXaxpmX/giphy.gif',
  'https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif',
  'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif',
];

export default function GifPicker({ onSelect, onClose }: GifPickerProps) {
  const { isDark } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className={`w-full max-w-md rounded-xl shadow-2xl border overflow-hidden ${
      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
    }`}>
      {/* Header */}
      <div className={`flex items-center gap-2 p-3 border-b ${
        isDark ? 'border-slate-800' : 'border-slate-200'
      }`}>
        <Search className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search GIFs..."
          className={`flex-1 bg-transparent text-sm focus:outline-none ${
            isDark ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
          }`}
        />
        <button
          onClick={onClose}
          className={`p-1 rounded hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors`}
        >
          <X className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
        </button>
      </div>

      {/* GIF Grid */}
      <div className="grid grid-cols-2 gap-2 p-3 max-h-64 overflow-y-auto">
        {trendingGifs
          .filter(gif => !searchTerm || Math.random() > 0.5) // Simple mock filtering
          .map((gif, index) => (
            <button
              key={index}
              onClick={() => {
                onSelect(gif);
              }}
              className={`aspect-video rounded-lg overflow-hidden hover:opacity-80 transition-all hover:ring-2 ${
                isDark ? 'hover:ring-slate-600' : 'hover:ring-slate-400'
              }`}
            >
              <img src={gif} alt="GIF" className="w-full h-full object-cover" />
            </button>
          ))}
      </div>

      {/* Footer */}
      <div className={`p-2 text-center text-[10px] border-t ${
        isDark ? 'text-slate-500 border-slate-800' : 'text-slate-500 border-slate-200'
      }`}>
        Powered by GIPHY
      </div>
    </div>
  );
}