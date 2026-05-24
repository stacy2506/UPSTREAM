import { useState, useRef } from 'react';
import { Send, Image as ImageIcon, X, MoveUp, MoveDown } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ImageAttachment } from '../types/paste';
import { ImageWithFallback } from './figma/ImageWithFallback';
import QuickHelpPopup from './quick-help-popup';

interface MiniReplyComposerProps {
  onSubmit: (content: string, imageAttachments?: ImageAttachment[]) => void;
  onCancel: () => void;
  placeholder?: string;
}

export default function MiniReplyComposer({ onSubmit, onCancel, placeholder }: MiniReplyComposerProps) {
  const { isDark } = useTheme();
  const [content, setContent] = useState('');
  const [imageAttachments, setImageAttachments] = useState<ImageAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        alert('Please select image files only');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert('Each file must be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const newAttachment: ImageAttachment = {
          id: `img-${Date.now()}-${Math.random()}`,
          label: file.name.replace(/\.[^/.]+$/, ''),
          url: reader.result as string,
          fileName: file.name,
        };
        setImageAttachments((prev) => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImageAttachments((prev) => prev.filter((img) => img.id !== id));
  };

  const moveImageUp = (index: number) => {
    if (index === 0) return;
    const newAttachments = [...imageAttachments];
    [newAttachments[index - 1], newAttachments[index]] = [newAttachments[index], newAttachments[index - 1]];
    setImageAttachments(newAttachments);
  };

  const moveImageDown = (index: number) => {
    if (index === imageAttachments.length - 1) return;
    const newAttachments = [...imageAttachments];
    [newAttachments[index + 1], newAttachments[index]] = [newAttachments[index], newAttachments[index + 1]];
    setImageAttachments(newAttachments);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() || imageAttachments.length > 0) {
      onSubmit(content.trim(), imageAttachments.length > 0 ? imageAttachments : undefined);
      setContent('');
      setImageAttachments([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      {/* Image Previews with Reordering */}
      {imageAttachments.length > 0 && (
        <div className={`mb-2 space-y-2`}>
          <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {imageAttachments.length} image{imageAttachments.length > 1 ? 's' : ''} attached • Reorder as needed
          </div>
          <div className={`flex gap-2 flex-wrap`}>
            {imageAttachments.map((img, index) => (
              <div key={img.id} className={`relative rounded overflow-hidden border ${
                isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
              }`}>
                <ImageWithFallback
                  src={img.url}
                  alt={img.fileName}
                  className="w-24 h-24 object-cover"
                />
                <div className={`absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 hover:opacity-100`}>
                  <button
                    type="button"
                    onClick={() => moveImageUp(index)}
                    disabled={index === 0}
                    className={`p-1 rounded transition-colors ${
                      index === 0
                        ? 'text-gray-700 cursor-not-allowed'
                        : 'bg-white/90 hover:bg-white text-gray-900'
                    }`}
                  >
                    <MoveUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImageDown(index)}
                    disabled={index === imageAttachments.length - 1}
                    className={`p-1 rounded transition-colors ${
                      index === imageAttachments.length - 1
                        ? 'text-gray-700 cursor-not-allowed'
                        : 'bg-white/90 hover:bg-white text-gray-900'
                    }`}
                  >
                    <MoveDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    className="p-1 rounded bg-red-500/90 hover:bg-red-500 text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder || "Write a reply..."}
          rows={4}
          className={`flex-1 px-3 py-2 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-neutral-600 transition-all duration-500 resize-none ${
            isDark 
              ? 'bg-neutral-900 border-neutral-700 text-white placeholder-neutral-500' 
              : 'bg-white border-neutral-300 text-neutral-900'
          }`}
        />
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`p-2 rounded text-xs transition-colors ${
              isDark 
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title="Attach images"
          >
            <ImageIcon className="w-3.5 h-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleImageSelect(e.target.files)}
            className="hidden"
          />
          <button
            type="submit"
            disabled={!content.trim() && imageAttachments.length === 0}
            className={`px-3 py-1 rounded text-xs transition-all duration-500 ${
              !content.trim() && imageAttachments.length === 0
                ? 'bg-neutral-700 text-neutral-500 cursor-not-allowed'
                : isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`px-3 py-1 rounded text-xs transition-colors ${
              isDark 
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </form>
  );
}