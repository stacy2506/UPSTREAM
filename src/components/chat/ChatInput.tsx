import { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { Send, Smile } from 'lucide-react';
import GifPicker from '../gif-picker';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onGifSelect: (url: string) => void;
  placeholder?: string;
}

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  onGifSelect,
  placeholder = "Type a message... (Use @@ for PM)"
}: ChatInputProps) {
  const { isDark } = useTheme();
  const [showGifPicker, setShowGifPicker] = useState(false);

  const handleGifSelect = (url: string) => {
    onGifSelect(url);
    setShowGifPicker(false);
  };

  return (
    <div className={`px-4 py-3 border-t flex-shrink-0 ${
      isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-neutral-50'
    }`}>
      <div className="mx-auto">
        <form onSubmit={onSubmit} className="flex gap-2 relative">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`flex-1 px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 transition-all duration-500 ${
              isDark 
                ? 'bg-neutral-900 border-neutral-700 text-white placeholder-neutral-500 focus:ring-neutral-600' 
                : 'bg-white border-neutral-300 text-neutral-900 focus:ring-neutral-400'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowGifPicker(!showGifPicker)}
            className={`px-2.5 py-2 rounded-lg transition-colors ${
              isDark 
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="submit"
            className={`px-4 py-2 rounded-lg transition-all duration-500 font-medium text-xs ${
              isDark
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
          
          {showGifPicker && (
            <GifPicker
              onSelect={handleGifSelect}
              onClose={() => setShowGifPicker(false)}
            />
          )}
        </form>
      </div>
    </div>
  );
}
