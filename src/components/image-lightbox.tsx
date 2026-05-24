import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ImageAttachment } from '../types/paste';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useEffect } from 'react';

interface ImageLightboxProps {
  images: ImageAttachment[];
  currentIndex: number;
  onClose: () => void;
  onNavigate?: (index: number) => void;
}

export default function ImageLightbox({ images, currentIndex, onClose, onNavigate }: ImageLightboxProps) {
  const { isDark } = useTheme();
  const currentImage = images[currentIndex];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0 && onNavigate) {
        onNavigate(currentIndex - 1);
      } else if (e.key === 'ArrowRight' && currentIndex < images.length - 1 && onNavigate) {
        onNavigate(currentIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, images.length, onClose, onNavigate]);

  const handlePrevious = () => {
    if (onNavigate && currentIndex > 0) {
      onNavigate(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (onNavigate && currentIndex < images.length - 1) {
      onNavigate(currentIndex + 1);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage.url;
    link.download = currentImage.fileName || currentImage.label || 'image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-colors duration-500 ${
        isDark ? 'bg-black/95' : 'bg-black/90'
      }`}
      onClick={handleBackdropClick}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className={`absolute top-4 right-4 p-3 rounded-full transition-all duration-300 z-10 ${
          isDark
            ? 'bg-white/10 hover:bg-white/20 text-white'
            : 'bg-black/10 hover:bg-black/20 text-white'
        }`}
      >
        <X className="w-6 h-6" />
      </button>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        className={`absolute top-4 right-20 p-3 rounded-full transition-all duration-300 z-10 ${
          isDark
            ? 'bg-white/10 hover:bg-white/20 text-white'
            : 'bg-black/10 hover:bg-black/20 text-white'
        }`}
      >
        <Download className="w-6 h-6" />
      </button>

      {/* Navigation - Previous */}
      {images.length > 1 && currentIndex > 0 && (
        <button
          onClick={handlePrevious}
          className={`absolute left-4 p-3 rounded-full transition-all duration-300 ${
            isDark
              ? 'bg-white/10 hover:bg-white/20 text-white'
              : 'bg-black/10 hover:bg-black/20 text-white'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Navigation - Next */}
      {images.length > 1 && currentIndex < images.length - 1 && (
        <button
          onClick={handleNext}
          className={`absolute right-4 p-3 rounded-full transition-all duration-300 ${
            isDark
              ? 'bg-white/10 hover:bg-white/20 text-white'
              : 'bg-black/10 hover:bg-black/20 text-white'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Image Container */}
      <div className="max-w-7xl max-h-[90vh] mx-auto px-4">
        <ImageWithFallback
          src={currentImage.url}
          alt={currentImage.label || currentImage.fileName}
          className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-lg shadow-2xl"
        />

        {/* Image Info */}
        <div className={`mt-4 text-center transition-colors duration-500 ${
          isDark ? 'text-white' : 'text-white'
        }`}>
          <p className="text-lg font-medium">
            {currentImage.label || currentImage.fileName}
          </p>
          {images.length > 1 && (
            <p className="text-sm opacity-75 mt-1">
              {currentIndex + 1} / {images.length}
            </p>
          )}
        </div>
      </div>

      {/* Keyboard hints */}
      <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 text-xs ${
        isDark ? 'text-white/60' : 'text-white/70'
      }`}>
        <span>Press ESC to close</span>
        {images.length > 1 && (
          <>
            <span>•</span>
            <span>Use arrow keys to navigate</span>
          </>
        )}
      </div>
    </div>
  );
}