import { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Tag, Eye, Edit3, FileText, Trash2, Copy, Columns, HelpCircle, Maximize2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ImageAttachment } from '../types/paste';
import ContentWithInlineImages from './content-with-inline-images';
import QuickHelpPopup from './quick-help-popup';
import ComposerToolbar from './composer-toolbar';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import FullscreenComposerOverlay from './fullscreen-composer-overlay';

interface CreatePasteModalProps {
  onClose: () => void;
  onCreate: (title: string, content: string, tags: string[], imageAttachments?: ImageAttachment[]) => void;
  roomId?: string;
}

export default function CreatePasteModalFullscreen({ onClose, onCreate, roomId }: CreatePasteModalProps) {
  const { isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [splitView, setSplitView] = useState(false);
  const [imageAttachments, setImageAttachments] = useState<ImageAttachment[]>([]);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [tempLabel, setTempLabel] = useState('');
  const [showQuickHelp, setShowQuickHelp] = useState(false);
  const [showFullscreenOverlay, setShowFullscreenOverlay] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle text formatting from toolbar
  const handleFormat = (before: string, after?: string, placeholder?: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const textToInsert = selectedText || placeholder || '';
    const afterText = after || before;
    
    const newContent = 
      content.substring(0, start) + 
      before + 
      textToInsert + 
      afterText + 
      content.substring(end);
    
    setContent(newContent);
    
    // Set cursor position
    setTimeout(() => {
      textarea.focus();
      const newPos = start + before.length + textToInsert.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 5 && !tags.includes(tagInput.trim().toLowerCase())) {
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleImageSelect = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file, index) => {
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
        const defaultLabel = `image${imageAttachments.length + index + 1}`;
        const newAttachment: ImageAttachment = {
          id: `img-${Date.now()}-${Math.random()}`,
          label: defaultLabel,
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

  const updateImageLabel = (id: string, newLabel: string) => {
    setImageAttachments((prev) =>
      prev.map((img) => (img.id === id ? { ...img, label: newLabel } : img))
    );
    setEditingLabelId(null);
  };

  const copyImageTag = (label: string) => {
    const tag = `[img:${label}]`;
    navigator.clipboard.writeText(tag);
    // Could add toast notification here
  };

  const insertImageTag = (label: string) => {
    const tag = `[img:${label}]`;
    const textarea = document.querySelector('textarea[name="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent = content.substring(0, start) + tag + content.substring(end);
      setContent(newContent);
      
      // Set cursor after inserted tag
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + tag.length, start + tag.length);
      }, 0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && content.trim() && tags.length > 0) {
      onCreate(title.trim(), content.trim(), tags, imageAttachments.length > 0 ? imageAttachments : undefined);
      onClose();
    }
  };

  const openFullscreenComposer = () => {
    // Save current draft to localStorage
    const draft = {
      title,
      content,
      tags,
      images: imageAttachments,
    };
    localStorage.setItem('composer-draft', JSON.stringify(draft));
    
    // Open fullscreen composer in new tab
    const url = `/fullscreen-composer${roomId ? `?roomId=${roomId}` : ''}`;
    window.open(url, '_blank');
    
    // Close current modal
    onClose();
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
    <div className={`fixed inset-0 z-50 flex flex-col transition-colors duration-500 ${
      isDark ? 'bg-black' : 'bg-neutral-50'
    }`}>
      {/* Header - Mobile Optimized */}
      <div className={`border-b px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between flex-shrink-0 transition-all duration-500 ${
        isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'
      }`}>
        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
          <FileText className={`w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
          <div className="min-w-0">
            <h2 className={`text-base sm:text-2xl truncate transition-colors duration-500 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              Ask a Question
            </h2>
            <p className={`hidden sm:block text-sm mt-0.5 transition-colors duration-500 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
              Share your question with the community
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
          {/* Fullscreen Button - Desktop */}
          <button
            type="button"
            onClick={openFullscreenComposer}
            className={`hidden md:flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition-all duration-500 ${
              isDark
                ? 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
                : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
            <span>Fullscreen</span>
          </button>

          {/* Fullscreen Button - Mobile Icon Only */}
          <button
            type="button"
            onClick={openFullscreenComposer}
            className={`md:hidden p-2 rounded-lg transition-all duration-500 ${
              isDark
                ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Preview/Edit Toggle */}
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all duration-500 ${
              showPreview
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-neutral-900 text-white'
                : isDark
                  ? 'bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {showPreview ? (
              <>
                <Edit3 className="w-4 h-4" />
                <span>Edit</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </>
            )}
          </button>
          
          {/* Mobile Preview Icon Only */}
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`sm:hidden p-2 rounded-lg transition-all duration-500 ${
              showPreview
                ? isDark
                  ? 'bg-white text-black'
                  : 'bg-neutral-900 text-white'
                : isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {showPreview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          
          <button
            onClick={onClose}
            className={`p-2 sm:p-2.5 rounded-lg transition-all duration-500 ${
              isDark
                ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Content Area - Mobile Optimized */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {showPreview ? (
              /* Preview Mode */
              <div className={`rounded-2xl border p-8 transition-all duration-500 ${
                isDark
                  ? 'bg-gradient-to-br from-neutral-900 to-neutral-950 border-neutral-800'
                  : 'bg-gradient-to-br from-white to-neutral-50 border-neutral-200'
              }`}>
                <h1 className={`text-3xl mb-4 transition-colors duration-500 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  {title || 'Your question title...'}
                </h1>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className={`px-4 py-2 rounded-lg text-sm transition-all duration-500 ${
                        isDark
                          ? 'bg-neutral-800 text-neutral-400'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className={`text-base leading-relaxed transition-colors duration-500 ${
                  isDark ? 'text-neutral-300' : 'text-neutral-700'
                }`}>
                  {content ? (
                    <ContentWithInlineImages 
                      content={content} 
                      imageAttachments={imageAttachments}
                      isDark={isDark}
                    />
                  ) : (
                    <p className={isDark ? 'text-neutral-600' : 'text-neutral-400'}>
                      Your question content...
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Edit Mode */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Main Editor */}
                <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                  {/* Title */}
                  <div>
                    <label className={`block text-sm mb-2 transition-colors duration-500 ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`}>
                      Question Title *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="What's your question?"
                      className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-500 ${
                        isDark
                          ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600'
                          : 'bg-white border-neutral-200 text-neutral-900 placeholder-neutral-400'
                      }`}
                      required
                    />
                  </div>

                  {/* Content */}
                  <div>
                    <label className={`block text-sm mb-2 transition-colors duration-500 ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`}>
                      Description *
                    </label>
                    
                    {/* Composer Container with Border */}
                    <div className={`border rounded-lg sm:rounded-xl overflow-hidden transition-all duration-500 ${
                      isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
                    }`}>
                      {/* Quick Help & Preview Bar - Positioned above textarea */}
                      <div className={`px-3 sm:px-4 py-2 border-b flex items-center justify-between transition-all duration-500 ${
                        isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'
                      }`}>
                        <span className={`text-xs transition-colors duration-500 ${
                          isDark ? 'text-neutral-500' : 'text-neutral-600'
                        }`}>
                          {showPreview ? 'Preview' : 'Markdown supported • Use [img:label] to insert images'}
                        </span>
                        <div className="flex items-center gap-1 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => setShowQuickHelp(true)}
                            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                              isDark
                                ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            <span className="hidden sm:inline">Help</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPreview(!showPreview)}
                            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs transition-all duration-500 ${
                              isDark
                                ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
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

                      {showPreview ? (
                        /* Preview Area */
                        <div className={`px-3 sm:px-4 py-3 sm:py-4 min-h-[200px] text-sm sm:text-base transition-all duration-500 ${
                          isDark ? 'text-neutral-300' : 'text-neutral-700'
                        }`}>
                          {content || <span className={isDark ? 'text-neutral-600' : 'text-neutral-400'}>Nothing to preview yet...</span>}
                        </div>
                      ) : (
                        <>
                          {/* Composer Toolbar */}
                          <div className="px-2 sm:px-3 pt-2 border-b border-neutral-800/50">
                            <ComposerToolbar onFormat={handleFormat} />
                          </div>
                          
                          {/* Textarea */}
                          <textarea
                            ref={textareaRef}
                            name="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Describe your question in detail... Use [img:label] to insert images inline."
                            rows={8}
                            className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base focus:outline-none resize-none transition-all duration-500 ${
                              isDark
                                ? 'bg-neutral-900 text-white placeholder-neutral-600'
                                : 'bg-white text-neutral-900 placeholder-neutral-400'
                            }`}
                            required
                          />
                        </>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className={`block text-sm mb-2 transition-colors duration-500 ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`}>
                      Tags * (up to 5)
                    </label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        placeholder="Add a tag..."
                        className={`flex-1 px-4 py-3 rounded-xl border text-base focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-500 ${
                          isDark
                            ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600'
                            : 'bg-white border-neutral-200 text-neutral-900 placeholder-neutral-400'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        disabled={tags.length >= 5}
                        className={`px-6 py-3 rounded-xl transition-all duration-500 ${
                          tags.length >= 5
                            ? isDark
                              ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                              : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                            : isDark
                              ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                              : 'bg-neutral-900 text-white hover:bg-neutral-800'
                        }`}
                      >
                        <Tag className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={`px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all duration-500 ${
                            isDark
                              ? 'bg-neutral-900 text-neutral-400'
                              : 'bg-neutral-100 text-neutral-600'
                          }`}
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="hover:text-red-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Image Manager Sidebar */}
                <div className="lg:col-span-1">
                  <div className={`rounded-2xl border p-6 sticky top-6 transition-all duration-500 ${
                    isDark
                      ? 'bg-neutral-950 border-neutral-800'
                      : 'bg-white border-neutral-200'
                  }`}>
                    <h3 className={`text-lg mb-4 transition-colors duration-500 ${
                      isDark ? 'text-white' : 'text-neutral-900'
                    }`}>
                      Image Attachments
                    </h3>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full mb-4 px-4 py-3 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all duration-500 ${
                        isDark
                          ? 'border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900 text-neutral-400'
                          : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 text-neutral-600'
                      }`}
                    >
                      <Upload className="w-6 h-6" />
                      <span className="text-sm">Upload Images</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageSelect(e.target.files)}
                      className="hidden"
                    />

                    {imageAttachments.length > 0 && (
                      <div className="space-y-3">
                        <p className={`text-xs transition-colors duration-500 ${
                          isDark ? 'text-neutral-500' : 'text-neutral-600'
                        }`}>
                          Click "Insert" or copy the tag to position images in your description
                        </p>
                        {imageAttachments.map((img, idx) => (
                          <div
                            key={img.id}
                            className={`rounded-lg border overflow-hidden transition-all duration-500 ${
                              isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-neutral-50'
                            }`}
                          >
                            <img
                              src={img.url}
                              alt={img.label}
                              className="w-full h-24 object-cover"
                            />
                            <div className="p-3 space-y-2">
                              {editingLabelId === img.id ? (
                                <input
                                  type="text"
                                  value={tempLabel}
                                  onChange={(e) => setTempLabel(e.target.value)}
                                  onBlur={() => updateImageLabel(img.id, tempLabel)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      updateImageLabel(img.id, tempLabel);
                                    }
                                  }}
                                  autoFocus
                                  className={`w-full px-2 py-1 rounded text-xs border transition-all duration-500 ${
                                    isDark
                                      ? 'bg-neutral-950 border-neutral-700 text-white'
                                      : 'bg-white border-neutral-300 text-neutral-900'
                                  }`}
                                />
                              ) : (
                                <div
                                  className={`text-xs transition-colors duration-500 cursor-pointer ${
                                    isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'
                                  }`}
                                  onClick={() => {
                                    setEditingLabelId(img.id);
                                    setTempLabel(img.label);
                                  }}
                                >
                                  Label: <strong>{img.label}</strong> (click to edit)
                                </div>
                              )}
                              <div className={`text-xs px-2 py-1 rounded font-mono transition-colors duration-500 ${
                                isDark ? 'bg-neutral-950 text-neutral-500' : 'bg-neutral-100 text-neutral-600'
                              }`}>
                                [img:{img.label}]
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => insertImageTag(img.label)}
                                  className={`flex-1 px-3 py-1.5 rounded text-xs transition-all duration-500 ${
                                    isDark
                                      ? 'bg-white text-black hover:bg-neutral-200'
                                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                                  }`}
                                >
                                  Insert
                                </button>
                                <button
                                  type="button"
                                  onClick={() => copyImageTag(img.label)}
                                  className={`px-3 py-1.5 rounded text-xs transition-all duration-500 ${
                                    isDark
                                      ? 'bg-neutral-800 text-neutral-400 hover:text-white'
                                      : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                                  }`}
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeImage(img.id)}
                                  className={`px-3 py-1.5 rounded text-xs transition-all duration-500 ${
                                    isDark
                                      ? 'bg-neutral-800 text-red-400 hover:bg-red-900'
                                      : 'bg-neutral-100 text-red-600 hover:bg-red-50'
                                  }`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-6">
              <button
                type="button"
                onClick={onClose}
                className={`px-6 py-3 rounded-xl text-base transition-all duration-500 ${
                  isDark
                    ? 'bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim() || !content.trim() || tags.length === 0}
                className={`px-8 py-3 rounded-xl text-base transition-all duration-500 ${
                  !title.trim() || !content.trim() || tags.length === 0
                    ? isDark
                      ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                      : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    : isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                Post Question
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Markdown Quick Reference */}
      <QuickHelpPopup 
        isOpenExternal={showQuickHelp}
        onCloseExternal={() => setShowQuickHelp(false)}
      />
    </div>
  );
}