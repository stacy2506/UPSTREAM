import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Send, Eye, Edit3, MoveUp, MoveDown, GripVertical, HelpCircle, Zap, Maximize2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ImageAttachment } from '../types/paste';
import { ImageWithFallback } from './figma/ImageWithFallback';
import MarkdownToolbar from './markdown-toolbar';
import MarkdownContent from './markdown-content';
import QuickHelpPopup from './quick-help-popup';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import FullscreenComposerOverlay from './fullscreen-composer-overlay';

interface AnswerComposerProps {
  onSubmit: (content: string, imageAttachments?: ImageAttachment[]) => void;
  onCancel?: () => void;
  placeholder?: string;
  pasteId?: string;
}

export default function AnswerComposer({ onSubmit, onCancel, placeholder, pasteId }: AnswerComposerProps) {
  const { isDark } = useTheme();
  const [content, setContent] = useState('');
  const [imageAttachments, setImageAttachments] = useState<ImageAttachment[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showQuickHelp, setShowQuickHelp] = useState(false);
  const [showFullscreenOverlay, setShowFullscreenOverlay] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
          label: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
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

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageSelect(e.dataTransfer.files);
  };

  const handleMarkdownInsert = (before: string, after?: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = before + selectedText + (after || '');
    
    const newContent = content.substring(0, start) + newText + content.substring(end);
    setContent(newContent);

    // Set cursor position
    setTimeout(() => {
      textarea.focus();
      const cursorPos = after ? start + before.length : start + newText.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

  const openFullscreenComposer = () => {
    setShowFullscreenOverlay(true);
  };

  const handleFullscreenSubmit = (submitContent: string, submitImages?: ImageAttachment[]) => {
    setContent(submitContent);
    setImageAttachments(submitImages || []);
    setShowFullscreenOverlay(false);
  };

  // Keyboard shortcut for fullscreen composer
  useKeyboardShortcuts([
    {
      key: 'f',
      ctrlKey: true,
      shiftKey: true,
      callback: openFullscreenComposer,
      description: 'Open fullscreen composer'
    }
  ]);

  return (
    <>
      {showFullscreenOverlay && (
        <FullscreenComposerOverlay
          onClose={() => setShowFullscreenOverlay(false)}
          onSubmit={handleFullscreenSubmit}
          initialContent={content}
          initialImages={imageAttachments}
          mode="answer"
          placeholder={placeholder || "Write your answer... (Markdown supported)"}
        />
      )}
      
      <form onSubmit={handleSubmit} className={`border rounded-xl overflow-hidden transition-all duration-500 ${
        isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'
      }`}>
        {/* Preview Toggle */}
        <div className={`px-4 py-2 border-b flex items-center justify-between transition-all duration-500 ${
          isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-white'
        }`}>
          <span className={`text-xs transition-colors duration-500 ${
            isDark ? 'text-neutral-500' : 'text-neutral-600'
          }`}>
            {showPreview ? 'Preview Mode' : 'Edit Mode • Markdown supported'}
          </span>
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={openFullscreenComposer}
              className={`hidden md:flex items-center gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
              title="Open fullscreen composer (Ctrl+Shift+F)"
            >
              <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="hidden lg:inline">Fullscreen</span>
            </button>
            <button
              type="button"
              onClick={openFullscreenComposer}
              className={`md:hidden p-2 rounded-lg transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
              title="Open fullscreen composer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>

            {showPreview ? (
              <button
                type="button"
                onClick={openFullscreenComposer}
                className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                }`}
                title="Open fullscreen composer"
              >
                <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Fullscreen</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowQuickHelp(!showQuickHelp)}
                className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                }`}
                title="Toggle quick help"
              >
                <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Help</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {showPreview ? (
                <>
                  <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="hidden sm:inline">Preview</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Markdown Toolbar */}
        {!showPreview && <MarkdownToolbar onInsert={handleMarkdownInsert} />}

        {/* Content Area */}
        {showPreview ? (
          <div className={`px-4 py-4 min-h-[200px] text-sm transition-all duration-500 ${
            isDark ? 'bg-neutral-950 text-white' : 'bg-white text-neutral-900'
          }`}>
            {content ? (
              <MarkdownContent content={content} />
            ) : (
              <p className={`transition-colors duration-500 ${
                isDark ? 'text-neutral-600' : 'text-neutral-400'
              }`}>
                Nothing to preview
              </p>
            )}
          </div>
        ) : (
          <>
            <div
              className="relative"
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={placeholder || "Write your answer... (Markdown supported, drag & drop images)"}
                rows={6}
                className={`w-full px-4 py-4 text-sm resize-none focus:outline-none transition-all duration-500 ${
                  isDark
                    ? 'bg-neutral-950 text-white placeholder-neutral-600'
                    : 'bg-white text-neutral-900 placeholder-neutral-400'
                }`}
              />
              {isDragging && (
                <div className={`absolute inset-0 flex items-center justify-center border-4 border-dashed rounded-lg pointer-events-none ${
                  isDark
                    ? 'bg-neutral-900/90 border-neutral-600'
                    : 'bg-neutral-50/90 border-neutral-400'
                }`}>
                  <div className="text-center">
                    <Upload className={`w-12 h-12 mx-auto mb-2 ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`} />
                    <p className={`text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Drop images here
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Image Preview */}
        {imageAttachments.length > 0 && (
          <div className={`px-4 py-3 border-t transition-all duration-500 ${
            isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-white'
          }`}>
            <div className={`flex items-center gap-2 mb-3 text-xs transition-colors duration-500 ${
              isDark ? 'text-neutral-500' : 'text-neutral-600'
            }`}>
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{imageAttachments.length} image{imageAttachments.length > 1 ? 's' : ''} attached</span>
              <span className="text-xs opacity-75">• Drag to reorder</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {imageAttachments.map((img, index) => (
                <div
                  key={img.id}
                  className={`relative rounded-lg overflow-hidden border transition-all duration-500 ${
                    isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-neutral-50'
                  }`}
                >
                  <ImageWithFallback
                    src={img.url}
                    alt={img.label || img.fileName}
                    className="w-full h-32 object-cover"
                  />
                  <div className={`px-2 py-2 transition-all duration-500 ${
                    isDark ? 'bg-neutral-900' : 'bg-neutral-50'
                  }`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs truncate flex-1 transition-colors duration-500 ${
                        isDark ? 'text-neutral-400' : 'text-neutral-600'
                      }`}>
                        {img.label || img.fileName}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImageUp(index)}
                          disabled={index === 0}
                          className={`p-1 rounded transition-all duration-500 ${
                            index === 0
                              ? isDark
                                ? 'text-neutral-700 cursor-not-allowed'
                                : 'text-neutral-300 cursor-not-allowed'
                              : isDark
                                ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                                : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          <MoveUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImageDown(index)}
                          disabled={index === imageAttachments.length - 1}
                          className={`p-1 rounded transition-all duration-500 ${
                            index === imageAttachments.length - 1
                              ? isDark
                                ? 'text-neutral-700 cursor-not-allowed'
                                : 'text-neutral-300 cursor-not-allowed'
                              : isDark
                                ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                                : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          <MoveDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(img.id)}
                          className={`p-1 rounded transition-all duration-500 ${
                            isDark
                              ? 'hover:bg-red-900/50 text-neutral-400 hover:text-red-400'
                              : 'hover:bg-red-50 text-neutral-600 hover:text-red-600'
                          }`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className={`px-4 py-3 border-t flex items-center justify-between transition-all duration-500 ${
          isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-white'
        }`}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Attach Images</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleImageSelect(e.target.files)}
              className="hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className={`px-4 py-2 rounded-lg text-sm transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!content.trim() && imageAttachments.length === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-500 ${
                !content.trim() && imageAttachments.length === 0
                  ? isDark
                    ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                    : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                  : isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Post Answer</span>
            </button>
          </div>
        </div>

        {/* Markdown Quick Reference */}
        <QuickHelpPopup 
          isOpenExternal={showQuickHelp}
          onCloseExternal={() => setShowQuickHelp(false)}
        />
      </form>
    </>
  );
}