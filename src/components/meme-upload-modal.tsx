import { useState, useRef, useEffect } from 'react';
import { X, Upload, Loader2, AlertCircle, CheckCircle2, Hash } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { storage } from '../utils/storage';
import { uploadAPI } from '../services/rest-api';

interface MemeUploadModalProps {
  roomId: string;
  onClose: () => void;
  onUpload: (meme: { imageUrl: string; hashtags: string[] }) => void;
}

// Security constants
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_HASHTAGS = 5;

export default function MemeUploadModal({ roomId, onClose, onUpload }: MemeUploadModalProps) {
  const { isDark } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [success, setSuccess] = useState(false);

  // Prevent navigation during upload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (uploading) {
        e.preventDefault();
        e.returnValue = 'Upload in progress. Are you sure?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [uploading]);

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Strict file validation (security)
  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Only JPEG, PNG, GIF, and WebP allowed.';
    }

    if (file.size > MAX_FILE_SIZE) {
      return `File too large. Maximum ${MAX_FILE_SIZE / (1024 * 1024)}MB allowed.`;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!ext || !allowedExts.includes(ext)) {
      return 'Invalid file extension.';
    }

    if (file.name.includes('\0')) {
      return 'Invalid filename.';
    }

    return null;
  };

  const handleFileSelect = (file: File) => {
    setError('');
    
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleAddHashtag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === ',') {
      e.preventDefault();
      addHashtag();
    }
  };

  const addHashtag = () => {
    const tag = hashtagInput.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    
    if (!tag) return;
    
    if (hashtags.length >= MAX_HASHTAGS) {
      setError(`Maximum ${MAX_HASHTAGS} hashtags allowed`);
      return;
    }

    if (hashtags.includes(tag)) {
      setError('Hashtag already added');
      return;
    }

    if (tag.length > 20) {
      setError('Hashtag too long (max 20 characters)');
      return;
    }

    setHashtags([...hashtags, tag]);
    setHashtagInput('');
    setError('');
  };

  const removeHashtag = (tag: string) => {
    setHashtags(hashtags.filter(t => t !== tag));
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      const user = storage.getUser();
      if (!user) {
        throw new Error('You must be logged in to upload memes');
      }

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('roomId', roomId);
      if (hashtags.length > 0) {
        formData.append('hashtags', JSON.stringify(hashtags));
      }

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await uploadAPI.uploadImage(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      setSuccess(true);
      
      onUpload({
        imageUrl: response.url,
        hashtags: hashtags,
      });

      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (uploading) {
      const confirmed = window.confirm('Upload in progress. Cancel upload?');
      if (!confirmed) return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className={`w-full max-w-2xl rounded-lg overflow-hidden ${
        isDark ? 'bg-black border border-slate-800' : 'bg-white border border-slate-200'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}>
          <h2 className="font-medium">Upload Meme</h2>
          <button
            onClick={handleClose}
            disabled={uploading}
            className={`p-1 rounded-lg transition-colors ${
              isDark ? 'hover:bg-slate-900' : 'hover:bg-slate-100'
            } disabled:opacity-50`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!selectedFile ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
                isDragging
                  ? isDark
                    ? 'border-white bg-slate-900'
                    : 'border-black bg-slate-50'
                  : isDark
                    ? 'border-slate-700 hover:border-slate-600 hover:bg-slate-900'
                    : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              <Upload className={`w-12 h-12 mx-auto mb-4 ${
                isDark ? 'text-slate-600' : 'text-slate-400'
              }`} />
              <p className={`text-sm mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Drop your meme here or click to browse
              </p>
              <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
                JPEG, PNG, GIF, WebP • Max 10MB
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Image Preview */}
              <div className={`relative rounded-lg overflow-hidden border ${
                isDark ? 'border-slate-800 bg-black' : 'border-slate-200 bg-white'
              }`}>
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full max-h-96 object-contain"
                />
                {!uploading && (
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl('');
                      setHashtags([]);
                      setHashtagInput('');
                    }}
                    className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Hashtag Input */}
              <div>
                <label className={`flex items-center gap-2 text-sm mb-2 ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  <Hash className="w-4 h-4" />
                  Hashtags (up to {MAX_HASHTAGS})
                </label>
                <input
                  type="text"
                  value={hashtagInput}
                  onChange={(e) => setHashtagInput(e.target.value)}
                  onKeyDown={handleAddHashtag}
                  onBlur={addHashtag}
                  placeholder="Type hashtag and press Enter..."
                  disabled={uploading || hashtags.length >= MAX_HASHTAGS}
                  className={`w-full px-4 py-2 rounded-lg border text-sm transition-colors ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus:border-slate-700'
                      : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-300'
                  } focus:outline-none disabled:opacity-50`}
                />
                
                {/* Hashtag Pills */}
                {hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {hashtags.map(tag => (
                      <span
                        key={tag}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${
                          isDark
                            ? 'bg-slate-900 text-white border border-slate-800'
                            : 'bg-slate-100 text-slate-900 border border-slate-200'
                        }`}
                      >
                        #{tag}
                        {!uploading && (
                          <button
                            onClick={() => removeHashtag(tag)}
                            className="hover:text-red-500 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
                
                <p className={`text-xs mt-2 ${
                  isDark ? 'text-slate-600' : 'text-slate-500'
                }`}>
                  {hashtags.length} / {MAX_HASHTAGS} hashtags
                </p>
              </div>

              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-2">
                  <div className={`h-2 rounded-full overflow-hidden ${
                    isDark ? 'bg-slate-900' : 'bg-slate-200'
                  }`}>
                    <div
                      className={`h-full transition-all duration-300 ${
                        isDark ? 'bg-white' : 'bg-black'
                      }`}
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className={`text-xs text-center ${
                    isDark ? 'text-slate-600' : 'text-slate-500'
                  }`}>
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className={`flex items-center gap-2 p-3 rounded-lg ${
                  isDark ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900'
                }`}>
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm">Upload successful!</span>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className={`flex items-center gap-2 p-3 rounded-lg ${
                  isDark ? 'bg-red-950/30 text-red-400' : 'bg-red-50 text-red-600'
                }`}>
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />
        </div>

        {/* Footer */}
        {selectedFile && (
          <div className={`flex items-center justify-end gap-3 px-6 py-4 border-t ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}>
            <button
              onClick={handleClose}
              disabled={uploading}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                isDark
                  ? 'text-slate-400 hover:text-white hover:bg-slate-900'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              } disabled:opacity-50`}
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={uploading || success}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                isDark
                  ? 'bg-white text-black hover:bg-slate-100'
                  : 'bg-black text-white hover:bg-slate-800'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
