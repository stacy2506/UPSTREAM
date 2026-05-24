import { useState, useEffect, useMemo } from 'react';
import { HelpCircle, X, Code, Type, Calculator, Copy, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { QUICK_REFERENCE_CONTENT, QUICK_REFERENCE_TIPS } from '../data/quick-reference-content';

interface QuickHelpPopupProps {
  compact?: boolean;
  isOpenExternal?: boolean;
  onCloseExternal?: () => void;
  onOpenExternal?: () => void;
}

export default function QuickHelpPopup({ compact = false, isOpenExternal, onCloseExternal, onOpenExternal }: QuickHelpPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'markdown' | 'latex' | 'code' | 'symbols' | 'shortcuts' | 'features'>('markdown');
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const { isDark } = useTheme();

  // Determine if we're in controlled or uncontrolled mode
  const isControlled = isOpenExternal !== undefined && (onCloseExternal !== undefined || onOpenExternal !== undefined);
  const actualIsOpen = isControlled ? isOpenExternal : isOpen;

  const handleClose = () => {
    if (isControlled && onCloseExternal) {
      onCloseExternal();
    } else {
      setIsOpen(false);
    }
  };

  const handleOpen = () => {
    if (isControlled && onOpenExternal) {
      onOpenExternal();
    } else {
      setIsOpen(true);
    }
  };

  // Handle ESC key to close - fixed dependency
  useEffect(() => {
    if (!actualIsOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actualIsOpen, isControlled]); // Fixed dependencies

  const handleCopy = (text: string, key: string) => {
    // Use async clipboard API with error handling
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(key);
      setTimeout(() => setCopiedIndex(null), 2000);
    }).catch((err) => {
      console.error('Failed to copy:', err);
      // Fallback to old method
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopiedIndex(key);
        setTimeout(() => setCopiedIndex(null), 2000);
      } catch (fallbackErr) {
        console.error('Fallback copy failed:', fallbackErr);
      }
    });
  };

  // Use memoized imported content
  const examples = useMemo(() => QUICK_REFERENCE_CONTENT, []);

  if (!actualIsOpen) {
    return (
      <button
        onClick={handleOpen}
        className={`${compact ? 'p-1.5' : 'p-2'} rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl ${
          isDark
            ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
            : 'bg-neutral-900/10 hover:bg-neutral-900/20 text-neutral-900 border border-neutral-300'
        }`}
        title="Quick Help - LaTeX & Markdown Guide"
      >
        <HelpCircle className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
      </button>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-50 transition-opacity duration-200 backdrop-blur-sm"
        onClick={() => handleClose()}
      />

      {/* Popup - Mobile optimized */}
      <div
        className={`fixed md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 bottom-0 md:bottom-auto left-0 right-0 z-50 w-full md:w-[90vw] md:max-w-3xl max-h-[90vh] md:max-h-[85vh] md:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden transition-all duration-200 border-t-2 md:border-2 ${
          isDark ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-300'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b-2 ${
          isDark ? 'border-neutral-800 bg-gradient-to-r from-neutral-900 to-neutral-950' : 'border-neutral-200 bg-gradient-to-r from-neutral-50 to-white'
        }`}>
          <h3 className={`text-sm md:text-base flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            <HelpCircle className="w-4 h-4 md:w-5 md:h-5" />
            <span>Quick Reference</span>
          </h3>
          <button
            onClick={() => handleClose()}
            className={`p-1.5 md:p-2 rounded-lg transition-colors ${
              isDark ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>

        {/* Tabs - Horizontally scrollable on mobile */}
        <div className={`overflow-x-auto scrollbar-hide border-b ${
          isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'
        }`}>
          <div className="flex gap-1 md:gap-2 px-3 md:px-5 py-2 md:py-3 min-w-max">
            <button
              onClick={() => setActiveTab('markdown')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'markdown'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <Type className="w-3 h-3 md:w-4 md:h-4" />
              Markdown
            </button>
            <button
              onClick={() => setActiveTab('latex')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'latex'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <Calculator className="w-3 h-3 md:w-4 md:h-4" />
              LaTeX
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'code'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <Code className="w-3 h-3 md:w-4 md:h-4" />
              Code
            </button>
            <button
              onClick={() => setActiveTab('symbols')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'symbols'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <Code className="w-3 h-3 md:w-4 md:h-4" />
              Symbols
            </button>
            <button
              onClick={() => setActiveTab('shortcuts')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'shortcuts'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <Code className="w-3 h-3 md:w-4 md:h-4" />
              Keys
            </button>
            <button
              onClick={() => setActiveTab('features')}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm transition-all whitespace-nowrap ${
                activeTab === 'features'
                  ? isDark
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-neutral-900 text-white shadow-lg'
                  : isDark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
              }`}
            >
              <HelpCircle className="w-3 h-3 md:w-4 md:h-4" />
              Features
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)] md:max-h-[calc(85vh-160px)] p-3 md:p-5">
          <div className="space-y-2 md:space-y-3">
            {examples[activeTab].map((example, idx) => {
              const copyKey = `${activeTab}-${idx}`;
              const isCopied = copiedIndex === copyKey;
              
              return (
                <div
                  key={idx}
                  className={`p-3 md:p-4 rounded-lg md:rounded-xl border transition-all hover:shadow-md ${
                    isDark
                      ? 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                      : 'bg-neutral-50 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`text-xs md:text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                      {example.label}
                    </div>
                    <button
                      onClick={() => handleCopy(example.syntax, copyKey)}
                      className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] md:text-xs transition-colors ${
                        isCopied
                          ? isDark
                            ? 'bg-green-900/30 text-green-400'
                            : 'bg-green-100 text-green-700'
                          : isDark
                            ? 'hover:bg-neutral-800 text-neutral-500 hover:text-white'
                            : 'hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900'
                      }`}
                      title="Copy syntax"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-2.5 h-2.5 md:w-3 md:h-3" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5 md:w-3 md:h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className={`font-mono text-[11px] md:text-sm mb-2 p-2 md:p-3 rounded-lg border whitespace-pre-wrap break-all ${
                    isDark ? 'bg-neutral-900 border-neutral-800 text-green-400' : 'bg-white border-neutral-200 text-green-700'
                  }`}>
                    {example.syntax}
                  </div>
                  <div className={`text-xs md:text-sm flex items-center gap-2 ${
                    isDark ? 'text-neutral-500' : 'text-neutral-600'
                  }`}>
                    <span className="text-[10px] md:text-xs">→</span>
                    <span className="italic text-[10px] md:text-xs">{example.result}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Additional Tips */}
          {activeTab === 'latex' && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${
              isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-slate-100 border-slate-300'
            }`}>
              <div className={`text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                <span>💡</span>
                <span>Pro Tips:</span>
              </div>
              <ul className={`text-sm space-y-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <li>• Use <code className="px-1 py-0.5 rounded bg-neutral-900/20">$...$</code> for inline math, <code className="px-1 py-0.5 rounded bg-neutral-900/20">$$...$$</code> for display (centered) math</li>
                <li>• For matrices, use: <code className="px-1 py-0.5 rounded bg-neutral-900/20">\begin{`{bmatrix}`} ... \end{`{bmatrix}`}</code></li>
                <li>• Common symbols: \infty (∞), \approx (≈), \equiv (≡), \neq (≠), \leq (≤), \geq (≥)</li>
                <li>• Escape special characters with backslash: \%, \$, \&, \#</li>
              </ul>
            </div>
          )}
          
          {activeTab === 'code' && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${
              isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-slate-100 border-slate-300'
            }`}>
              <div className={`text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                <span>💡</span>
                <span>Callout Types Available:</span>
              </div>
              <ul className={`text-sm space-y-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <li>• <strong>[!note]</strong> - General notes and information</li>
                <li>• <strong>[!tip]</strong> / <strong>[!info]</strong> - Helpful suggestions</li>
                <li>• <strong>[!warning]</strong> - Important cautions</li>
                <li>• <strong>[!danger]</strong> - Critical warnings</li>
                <li>• <strong>[!success]</strong>, <strong>[!question]</strong>, <strong>[!quote]</strong>, <strong>[!example]</strong></li>
              </ul>
            </div>
          )}
          
          {activeTab === 'markdown' && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${
              isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-slate-100 border-slate-300'
            }`}>
              <div className={`text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                <span>💡</span>
                <span>Pro Tips:</span>
              </div>
              <ul className={`text-sm space-y-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <li>• Combine formatting: <code className="px-1 py-0.5 rounded bg-neutral-900/20">***bold italic***</code></li>
                <li>• Nested lists: Use 2 spaces or tab for indentation</li>
                <li>• Line break: End line with two spaces or use <code className="px-1 py-0.5 rounded bg-neutral-900/20">&lt;br&gt;</code></li>
                <li>• Escape special characters: \\*, \\_, \\[, \\], \\(, \\)</li>
              </ul>
            </div>
          )}
          
          {activeTab === 'shortcuts' && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${
              isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-slate-100 border-slate-300'
            }`}>
              <div className={`text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                <span>⚡</span>
                <span>Productivity Boost:</span>
              </div>
              <ul className={`text-sm space-y-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <li>• Master keyboard shortcuts to navigate faster and boost productivity</li>
                <li>• Number keys (1, 2, 3) work when not typing in an input field</li>
                <li>• Press ESC multiple times to close nested modals and go back to rooms</li>
                <li>• GIFs in chat are clickable - click any GIF to view fullscreen with zoom</li>
              </ul>
            </div>
          )}
          
          {activeTab === 'features' && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${
              isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-slate-100 border-slate-300'
            }`}>
              <div className={`text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                <span>✨</span>
                <span>New Features:</span>
              </div>
              <ul className={`text-sm space-y-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <li>• <strong>Active Rendering</strong> shows live markdown preview while you type</li>
                <li>• <strong>Streaming Preview</strong> adds typewriter animation effect</li>
                <li>• <strong>Safe Links</strong> protect you with 5-second warning before opening external sites</li>
                <li>• <strong>LaTeX Equations</strong> support inline ($...$) and block ($$...$$) math with copy buttons</li>
                <li>• <strong>Checkboxes</strong> render as interactive elements in task lists</li>
                <li>• All LaTeX equations have error handling and display raw code if rendering fails</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`px-5 py-3 border-t-2 text-sm flex items-center justify-between ${
          isDark
            ? 'border-neutral-800 bg-neutral-950 text-neutral-500'
            : 'border-neutral-200 bg-neutral-50 text-neutral-600'
        }`}>
          <span>Click examples to copy • Press ESC or click outside to close</span>
          <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`}>
            {examples[activeTab].length} examples
          </span>
        </div>
      </div>
    </>
  );
}