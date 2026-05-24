import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ExternalLink, AlertTriangle, X } from 'lucide-react';

interface SafeLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export default function SafeLink({ href, children, className = '' }: SafeLinkProps) {
  const { isDark } = useTheme();
  const [showPreview, setShowPreview] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [previewPosition, setPreviewPosition] = useState({ top: 0, left: 0 });
  const linkRef = useRef<HTMLAnchorElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clean URL for display
  const displayUrl = href.length > 60 ? href.substring(0, 57) + '...' : href;

  // Extract domain
  const getDomain = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname;
    } catch {
      return url;
    }
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPreviewPosition({
      top: rect.top - 40,
      left: rect.left,
    });
    setShowPreview(true);
  };

  const handleMouseLeave = () => {
    setShowPreview(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setShowConfirmDialog(true);
    setCountdown(5);

    // Start countdown
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          // Stop countdown at 0, button becomes enabled
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleConfirm = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    window.open(href, '_blank', 'noopener,noreferrer');
    setShowConfirmDialog(false);
    setCountdown(5);
  };

  const handleCancel = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    setShowConfirmDialog(false);
    setCountdown(5);
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  return (
    <>
      <a
        ref={linkRef}
        href={href}
        className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
          isDark
            ? 'text-blue-400 hover:text-blue-300 underline decoration-blue-400/50'
            : 'text-blue-600 hover:text-blue-700 underline decoration-blue-600/50'
        } ${className}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {children}
        <ExternalLink className="w-3 h-3 inline-block" />
      </a>

      {/* Hover Preview */}
      {showPreview && (
        <div
          className={`fixed z-50 px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none shadow-lg ${
            isDark
              ? 'bg-neutral-800 text-neutral-200 border border-neutral-700'
              : 'bg-white text-neutral-700 border border-neutral-300'
          }`}
          style={{
            top: `${previewPosition.top}px`,
            left: `${previewPosition.left}px`,
            transform: 'translateY(-100%)',
          }}
        >
          {displayUrl}
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div
            className={`relative w-full max-w-md mx-4 rounded-xl shadow-2xl border ${
              isDark
                ? 'bg-neutral-900 border-neutral-700'
                : 'bg-white border-neutral-200'
            }`}
          >
            {/* Close button */}
            <button
              onClick={handleCancel}
              className={`absolute top-3 right-3 p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="p-6 pb-4">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`p-3 rounded-full ${
                    isDark ? 'bg-yellow-500/20' : 'bg-yellow-100'
                  }`}
                >
                  <AlertTriangle
                    className={`w-6 h-6 ${
                      isDark ? 'text-yellow-400' : 'text-yellow-600'
                    }`}
                  />
                </div>
                <div>
                  <h3
                    className={`text-lg font-medium ${
                      isDark ? 'text-white' : 'text-neutral-900'
                    }`}
                  >
                    External Link
                  </h3>
                  <p
                    className={`text-sm ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`}
                  >
                    You are about to leave this site
                  </p>
                </div>
              </div>

              {/* URL Display */}
              <div
                className={`p-3 rounded-lg mb-4 ${
                  isDark
                    ? 'bg-neutral-800 border border-neutral-700'
                    : 'bg-neutral-50 border border-neutral-200'
                }`}
              >
                <div
                  className={`text-xs mb-1 ${
                    isDark ? 'text-neutral-500' : 'text-neutral-600'
                  }`}
                >
                  Domain: {getDomain(href)}
                </div>
                <div
                  className={`text-sm break-all ${
                    isDark ? 'text-neutral-300' : 'text-neutral-700'
                  }`}
                >
                  {href}
                </div>
              </div>

              {/* Warning Message */}
              <p
                className={`text-sm mb-4 ${
                  isDark ? 'text-neutral-400' : 'text-neutral-600'
                }`}
              >
                Make sure you trust this link before proceeding. Malicious sites
                can harm your device or steal your information.
              </p>

              {/* Countdown */}
              <div className="text-center mb-4">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                    isDark
                      ? 'bg-neutral-800 text-neutral-300'
                      : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {countdown > 0 ? (
                    <>
                      <span className="text-sm">Continue button enabled in</span>
                      <span className="text-lg font-bold">{countdown}s</span>
                    </>
                  ) : (
                    <span className="text-sm text-green-500 font-medium">You can now continue</span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div
              className={`flex gap-3 p-6 pt-0 border-t ${
                isDark ? 'border-neutral-800' : 'border-neutral-200'
              }`}
            >
              <button
                onClick={handleCancel}
                className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isDark
                    ? 'bg-neutral-800 text-white hover:bg-neutral-700'
                    : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={countdown > 0}
                className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  countdown > 0
                    ? isDark
                      ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                      : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    : isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                Continue Now
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}