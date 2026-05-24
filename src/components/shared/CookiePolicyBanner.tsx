import { useState, useEffect } from 'react';
import { Cookie, X, ExternalLink } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface CookiePolicyBannerProps {
  /** Only show when this is true (e.g., on first rooms page load after auth) */
  shouldShow?: boolean;
}

export default function CookiePolicyBanner({ shouldShow = false }: CookiePolicyBannerProps) {
  const { isDark } = useTheme();
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Only show if shouldShow is true AND user hasn't accepted yet
    const hasAccepted = localStorage.getItem('cookiesAccepted');
    if (shouldShow && !hasAccepted) {
      // Small delay so it doesn't appear immediately
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, [shouldShow]);

  const handleAccept = () => {
    localStorage.setItem('cookiesAccepted', 'true');
    console.log('[COOKIE] User accepted cookie policy');
    setShowBanner(false);
  };

  const handleReject = () => {
    // Store rejection (optional: disable non-essential cookies)
    localStorage.setItem('cookiesAccepted', 'false');
    console.log('[COOKIE] User rejected cookie policy');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Backdrop */}
      {showDetails && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setShowDetails(false)}
        />
      )}

      {/* Banner */}
      <div className={`fixed bottom-20 left-0 right-0 z-50 border-t shadow-2xl ${
        isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Icon & Text */}
            <div className="flex items-start gap-3 flex-1">
              <div className={`p-2 rounded-lg flex-shrink-0 ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-100'
              }`}>
                <Cookie className={`w-5 h-5 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`} />
              </div>
              <div>
                <h3 className={`font-semibold text-sm mb-1 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  We use cookies
                </h3>
                <p className={`text-xs ${
                  isDark ? 'text-neutral-400' : 'text-neutral-600'
                }`}>
                  We use essential cookies to make our site work. With your consent, we may also use non-essential cookies to improve user experience.
                  {' '}
                  <button
                    onClick={() => setShowDetails(true)}
                    className={`underline inline-flex items-center gap-1 ${
                      isDark ? 'text-white hover:text-neutral-300' : 'text-neutral-900 hover:text-neutral-700'
                    }`}
                  >
                    Learn more
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleReject}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isDark
                    ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                Reject
              </button>
              <button
                onClick={handleAccept}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div className={`fixed inset-x-4 bottom-20 sm:bottom-24 max-w-2xl mx-auto z-50 rounded-xl shadow-2xl overflow-hidden ${
          isDark ? 'bg-neutral-900' : 'bg-white'
        }`}>
          {/* Header */}
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-neutral-800' : 'border-neutral-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className={`font-semibold ${
                isDark ? 'text-white' : 'text-neutral-900'
              }`}>
                Cookie Policy
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                className={`p-1 rounded-lg transition-colors ${
                  isDark
                    ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className={`px-6 py-4 max-h-96 overflow-y-auto text-sm ${
            isDark ? 'text-neutral-300' : 'text-neutral-700'
          }`}>
            <div className="space-y-4">
              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  What are cookies?
                </h4>
                <p>
                  Cookies are small text files stored on your device when you visit websites. They help us provide a better experience by remembering your preferences and improving functionality.
                </p>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  Essential cookies (always enabled)
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Authentication tokens (keeping you logged in)</li>
                  <li>• Theme preferences (dark/light mode)</li>
                  <li>• Cookie consent status</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  Optional cookies (requires consent)
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Analytics (understanding how you use the site)</li>
                  <li>• Performance (optimizing load times)</li>
                  <li>• Preferences (remembering your settings)</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  Managing cookies
                </h4>
                <p>
                  You can change your cookie preferences at any time from your browser settings. Note that disabling cookies may affect site functionality.
                </p>
              </div>

              <div className={`p-3 rounded-lg text-xs ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-100'
              }`}>
                <p>
                  For more information, read our full{' '}
                  <a href="#" className={`underline ${
                    isDark ? 'text-white hover:text-neutral-300' : 'text-neutral-900 hover:text-neutral-700'
                  }`}>
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}