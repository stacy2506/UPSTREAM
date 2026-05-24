import { useState, useRef, useEffect } from 'react';
import { X, Send, Image as ImageIcon, Eye, Edit3, HelpCircle, Grid3x3, Bold, Italic, Strikethrough, Code, Heading2, List, ListOrdered, CheckSquare, Quote, Link, Zap, Table as TableIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ImageAttachment } from '../types/paste';
import { ImageWithFallback } from './figma/ImageWithFallback';
import MarkdownContent from './markdown-content';
import QuickHelpPopup from './quick-help-popup';

interface FullscreenComposerOverlayProps {
  onClose: () => void;
  onSubmit: (content: string, imageAttachments?: ImageAttachment[], title?: string, tags?: string[]) => void;
  initialContent?: string;
  initialImages?: ImageAttachment[];
  initialTitle?: string;
  initialTags?: string[];
  mode?: 'paste' | 'answer';
  placeholder?: string;
}

interface MathSymbol {
  label: string;
  value: string;
  shortcut?: string;
}

interface MathTemplate {
  label: string;
  template: string;
  cursorOffset: number;
}

export default function FullscreenComposerOverlay({
  onClose,
  onSubmit,
  initialContent = '',
  initialImages = [],
  initialTitle = '',
  initialTags = [],
  mode = 'paste',
  placeholder = 'Write your content...'
}: FullscreenComposerOverlayProps) {
  const { isDark } = useTheme();
  const [content, setContent] = useState(initialContent);
  const [title, setTitle] = useState(initialTitle);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState('');
  const [imageAttachments, setImageAttachments] = useState<ImageAttachment[]>(initialImages);
  const [showPreview, setShowPreview] = useState(false);
  const [enableActiveRendering, setEnableActiveRendering] = useState(true);
  const [showQuickHelp, setShowQuickHelp] = useState(false);
  const [showMatrixBuilder, setShowMatrixBuilder] = useState(false);
  const [autocompleteVisible, setAutocompleteVisible] = useState(false);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [autocompleteIndex, setAutocompleteIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Math symbols with keyboard shortcuts
  const mathSymbols: MathSymbol[] = [
    { label: 'α', value: '\\alpha', shortcut: 'Ctrl+Alt+A' },
    { label: 'β', value: '\\beta', shortcut: 'Ctrl+Alt+B' },
    { label: 'γ', value: '\\gamma', shortcut: 'Ctrl+Alt+G' },
    { label: 'δ', value: '\\delta', shortcut: 'Ctrl+Alt+D' },
    { label: 'ε', value: '\\epsilon', shortcut: 'Ctrl+Alt+E' },
    { label: 'θ', value: '\\theta', shortcut: 'Ctrl+Alt+T' },
    { label: 'λ', value: '\\lambda', shortcut: 'Ctrl+Alt+L' },
    { label: 'μ', value: '\\mu', shortcut: 'Ctrl+Alt+M' },
    { label: 'π', value: '\\pi', shortcut: 'Ctrl+Alt+P' },
    { label: 'σ', value: '\\sigma', shortcut: 'Ctrl+Alt+S' },
    { label: 'φ', value: '\\phi', shortcut: 'Ctrl+Alt+F' },
    { label: 'ω', value: '\\omega', shortcut: 'Ctrl+Alt+O' },
  ];

  // Math templates
  const mathTemplates: MathTemplate[] = [
    { label: 'Fraction', template: '\\frac{•}{•}', cursorOffset: 6 },
    { label: 'Square Root', template: '\\sqrt{•}', cursorOffset: 6 },
    { label: 'Power', template: 'x^{•}', cursorOffset: 3 },
    { label: 'Subscript', template: 'x_{•}', cursorOffset: 3 },
    { label: 'Sum', template: '\\sum_{i=1}^{n} •', cursorOffset: 16 },
    { label: 'Integral', template: '\\int_{a}^{b} • dx', cursorOffset: 13 },
  ];

  // LaTeX autocomplete suggestions
  const latexCommands = [
    '\\alpha', '\\beta', '\\gamma', '\\delta', '\\epsilon', '\\theta', '\\lambda', '\\mu', 
    '\\pi', '\\sigma', '\\phi', '\\omega', '\\sum', '\\int', '\\frac', '\\sqrt', '\\lim',
    '\\infty', '\\approx', '\\neq', '\\leq', '\\geq', '\\times', '\\div', '\\partial',
    '\\nabla', '\\in', '\\notin', '\\subset', '\\cup', '\\cap', '\\emptyset',
    '\\rightarrow', '\\leftarrow', '\\Rightarrow', '\\Leftarrow', '\\forall', '\\exists',
    '\\begin{bmatrix}', '\\begin{pmatrix}', '\\begin{aligned}', '\\end{bmatrix}',
  ];

  // Text to symbol replacements
  const textReplacements: { [key: string]: string } = {
    '->': '→',
    '<-': '←',
    '<=': '≤',
    '>=': '≥',
    '!=': '≠',
    '~=': '≈',
    'inf': '∞',
  };

  // Matrix builder state
  const [matrixRows, setMatrixRows] = useState(2);
  const [matrixCols, setMatrixCols] = useState(2);
  const [matrixCells, setMatrixCells] = useState<string[][]>(
    Array(2).fill(null).map(() => Array(2).fill(''))
  );

  useEffect(() => {
    textareaRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showMatrixBuilder && !showQuickHelp && !autocompleteVisible) {
        onClose();
        return;
      }

      if (e.ctrlKey && e.altKey) {
        const key = e.key.toLowerCase();
        const symbolMap: { [key: string]: string } = {
          'a': '\\alpha', 'b': '\\beta', 'g': '\\gamma', 'd': '\\delta',
          'e': '\\epsilon', 't': '\\theta', 'l': '\\lambda', 'm': '\\mu',
          'p': '\\pi', 's': '\\sigma', 'f': '\\phi', 'o': '\\omega',
        };

        if (symbolMap[key]) {
          e.preventDefault();
          insertMathSymbol(symbolMap[key]);
        }
      }

      if (autocompleteVisible) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setAutocompleteIndex((prev) => Math.min(prev + 1, autocompleteSuggestions.length - 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setAutocompleteIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Tab' || e.key === 'Enter') {
          if (autocompleteSuggestions.length > 0) {
            e.preventDefault();
            applyAutocomplete(autocompleteSuggestions[autocompleteIndex]);
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, showMatrixBuilder, showQuickHelp, autocompleteVisible, autocompleteSuggestions, autocompleteIndex]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBefore = content.substring(0, cursorPos);
    
    const lastBackslash = textBefore.lastIndexOf('\\');
    if (lastBackslash !== -1 && lastBackslash >= cursorPos - 20) {
      const partial = textBefore.substring(lastBackslash);
      if (partial.length > 1 && !partial.includes(' ') && !partial.includes('\n')) {
        const matches = latexCommands.filter(cmd => 
          cmd.toLowerCase().startsWith(partial.toLowerCase())
        );
        if (matches.length > 0) {
          setAutocompleteSuggestions(matches);
          setAutocompleteIndex(0);
          setAutocompleteVisible(true);
          return;
        }
      }
    }
    
    setAutocompleteVisible(false);
  }, [content]);

  const applyAutocomplete = (suggestion: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBefore = content.substring(0, cursorPos);
    const lastBackslash = textBefore.lastIndexOf('\\');
    
    const before = content.substring(0, lastBackslash);
    const after = content.substring(cursorPos);
    
    let insertion = suggestion;
    if (['\\frac', '\\sqrt', '\\sum', '\\int', '\\lim'].includes(suggestion)) {
      insertion = suggestion === '\\frac' ? suggestion + '{}{•}' : suggestion + '{•}';
    }
    
    const newContent = before + insertion + after;
    setContent(newContent);
    setAutocompleteVisible(false);

    setTimeout(() => {
      const newPos = before.length + insertion.length;
      textarea.focus();
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleContentChange = (newContent: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const lastWord = newContent.substring(0, cursorPos).split(/\s/).pop() || '';

    for (const [trigger, replacement] of Object.entries(textReplacements)) {
      if (lastWord.endsWith(trigger)) {
        const before = newContent.substring(0, cursorPos - trigger.length);
        const after = newContent.substring(cursorPos);
        const replaced = before + replacement + after;
        setContent(replaced);
        
        setTimeout(() => {
          const newPos = cursorPos - trigger.length + replacement.length;
          textarea.setSelectionRange(newPos, newPos);
        }, 0);
        return;
      }
    }

    setContent(newContent);
  };

  const insertAtCursor = (text: string, moveCursorBy: number = 0) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = content.substring(0, start);
    const after = content.substring(end);
    
    const processedText = text.replace(/•/g, '');
    const newContent = before + processedText + after;
    setContent(newContent);

    setTimeout(() => {
      const cursorPos = start + (moveCursorBy || processedText.length);
      textarea.focus();
      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

  const insertMathSymbol = (symbol: string) => {
    insertAtCursor(`$${symbol}$`, -1);
  };

  const insertMathTemplate = (template: string, offset: number) => {
    const processedTemplate = template.replace(/•/g, '');
    insertAtCursor(`$${processedTemplate}$`, -1 - (template.length - offset));
  };

  const insertTable = () => {
    const tableTemplate = `| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n\n`;
    insertAtCursor(tableTemplate);
  };

  const insertMarkdown = (before: string, after?: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = before + selectedText + (after || '');
    
    const newContent = content.substring(0, start) + newText + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      const cursorPos = after ? start + before.length : start + newText.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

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
        setImageAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImageAttachments(prev => prev.filter(img => img.id !== id));
  };

  const handleTagAdd = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleTagRemove = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const buildMatrix = () => {
    const rows = matrixCells.map(row => 
      row.map(cell => cell.trim() || '0').join(' & ')
    ).join(' \\\\\n  ');
    const matrixLatex = `$$\n\\begin{bmatrix}\n  ${rows}\n\\end{bmatrix}\n$$\n\n`;
    insertAtCursor(matrixLatex);
    setShowMatrixBuilder(false);
  };

  const updateMatrixSize = (rows: number, cols: number) => {
    const clampedRows = Math.max(1, Math.min(10, rows));
    const clampedCols = Math.max(1, Math.min(10, cols));
    
    setMatrixRows(clampedRows);
    setMatrixCols(clampedCols);
    
    const newCells = Array(clampedRows).fill(null).map((_, i) => 
      Array(clampedCols).fill(null).map((_, j) => matrixCells[i]?.[j] || '')
    );
    setMatrixCells(newCells);
  };

  const updateMatrixCell = (row: number, col: number, value: string) => {
    const newCells = [...matrixCells];
    newCells[row][col] = value;
    setMatrixCells(newCells);
  };

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSubmit(content, imageAttachments, title, tags);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex flex-col transition-colors duration-500 ${
      isDark ? 'bg-black' : 'bg-white'
    }`}>
      {/* Header */}
      <div className={`flex-shrink-0 border-b transition-all duration-500 ${
        isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'
      }`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              {mode === 'paste' ? 'Create Post' : 'Write Answer'} - Fullscreen Mode
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowQuickHelp(true)}
              className={`p-2 rounded-lg transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
              }`}
              title="Quick Help (All Shortcuts & Features)"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            {!showPreview && (
              <button
                onClick={() => setEnableActiveRendering(!enableActiveRendering)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-500 ${
                  enableActiveRendering
                    ? isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'
                    : isDark ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white' : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                }`}
                title="Active Rendering - Live preview while typing"
              >
                <Zap className={`w-4 h-4 ${enableActiveRendering ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">AR</span>
              </button>
            )}
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-500 ${
                showPreview
                  ? isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-900'
                  : isDark ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white' : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {showPreview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">{showPreview ? 'Edit' : 'Preview'}</span>
            </button>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-all duration-500 ${
                isDark
                  ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
              }`}
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Title & Tags (for paste mode) */}
        {mode === 'paste' && (
          <div className={`border-t transition-all duration-500 ${
            isDark ? 'border-neutral-800' : 'border-neutral-200'
          }`}>
            <div className="max-w-6xl mx-auto px-4 py-3 space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title (optional)"
                className={`w-full px-3 py-2 rounded-lg border text-base transition-all duration-500 focus:outline-none ${
                  isDark
                    ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-neutral-700'
                    : 'bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400 focus:border-neutral-400'
                }`}
              />
              <div className="flex flex-wrap gap-2 items-center">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-all duration-500 ${
                      isDark
                        ? 'bg-neutral-800 text-neutral-300'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {tag}
                    <button
                      onClick={() => handleTagRemove(tag)}
                      className={`hover:text-red-500 transition-colors`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleTagAdd();
                    }
                  }}
                  placeholder="Add tags..."
                  className={`px-2 py-1 rounded text-xs w-32 transition-all duration-500 focus:outline-none ${
                    isDark
                      ? 'bg-neutral-900 text-white placeholder-neutral-600'
                      : 'bg-neutral-100 text-neutral-900 placeholder-neutral-500'
                  }`}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Markdown & Math Toolbar */}
      {!showPreview && (
        <div className={`flex-shrink-0 border-b transition-all duration-500 overflow-x-auto scrollbar-hide ${
          isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'
        }`}>
          <div className="max-w-6xl mx-auto px-4 py-2">
            {/* Markdown Tools */}
            <div className="flex items-center gap-1 mb-2 flex-wrap">
              <span className={`text-xs font-medium mr-2 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                Format:
              </span>
              <button onClick={() => insertMarkdown('**', '**')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Bold"><Bold className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('*', '*')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Italic"><Italic className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('==', '==')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Highlight"><Code className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('~~', '~~')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Strikethrough"><Strikethrough className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('`', '`')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Code"><Code className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('## ', '')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Heading"><Heading2 className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('- ', '')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="List"><List className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('1. ', '')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Ordered List"><ListOrdered className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('- [ ] ', '')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Task"><CheckSquare className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('> ', '')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Quote"><Quote className="w-4 h-4" /></button>
              <button onClick={() => insertMarkdown('[', '](url)')} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Link"><Link className="w-4 h-4" /></button>
              <button onClick={insertTable} className={`p-2 rounded ${isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-200 text-neutral-600'}`} title="Table"><TableIcon className="w-4 h-4" /></button>
            </div>

            {/* Math Symbols & Templates */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1">
                <span className={`text-xs font-medium mr-2 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Symbols:
                </span>
                {mathSymbols.map((symbol) => (
                  <button
                    key={symbol.value}
                    onClick={() => insertMathSymbol(symbol.value)}
                    className={`px-2 py-1 rounded text-sm transition-all duration-300 hover:scale-110 ${
                      isDark
                        ? 'hover:bg-neutral-800 text-neutral-300 hover:text-white'
                        : 'hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900'
                    }`}
                    title={`${symbol.value} (${symbol.shortcut})`}
                  >
                    {symbol.label}
                  </button>
                ))}
              </div>

              <div className={`w-px h-6 ${isDark ? 'bg-neutral-800' : 'bg-neutral-300'}`} />

              <div className="flex items-center gap-1">
                <span className={`text-xs font-medium mr-2 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Templates:
                </span>
                {mathTemplates.map((template) => (
                  <button
                    key={template.label}
                    onClick={() => insertMathTemplate(template.template, template.cursorOffset)}
                    className={`px-2 py-1 rounded text-xs whitespace-nowrap transition-all duration-500 ${
                      isDark
                        ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                        : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {template.label}
                  </button>
                ))}
              </div>

              <div className={`w-px h-6 ${isDark ? 'bg-neutral-800' : 'bg-neutral-300'}`} />

              <button
                onClick={() => setShowMatrixBuilder(true)}
                className={`flex items-center gap-2 px-3 py-1 rounded-lg text-xs transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Grid3x3 className="w-4 h-4" />
                <span>Matrix</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative" style={{ minHeight: 0 }}>
        <div className="h-full max-w-none">
          {showPreview ? (
            <div className={`h-full overflow-y-auto px-4 py-6 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              {content ? (
                <MarkdownContent content={content} />
              ) : (
                <p className={`text-center ${isDark ? 'text-neutral-600' : 'text-neutral-400'}`}>
                  Nothing to preview
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Split View - Edit on Left, Preview on Right */}
              <div className={`h-full flex ${enableActiveRendering ? 'flex-row' : 'flex-col'}`}>
                {/* Editor */}
                <div 
                  className={`${
                    enableActiveRendering ? 'w-1/2 border-r' : 'flex-1'
                  } flex flex-col overflow-hidden ${isDark ? 'border-neutral-800' : 'border-neutral-300'}`}
                  style={{ minHeight: 0 }}
                >
                  <div 
                    className="flex-1 overflow-y-auto" 
                    style={{ 
                      height: enableActiveRendering ? 'auto' : `${125 + (imageAttachments.length * 5)}vh`,
                      minHeight: enableActiveRendering ? '100%' : '125vh',
                    }}
                  >
                    <textarea
                      ref={textareaRef}
                      value={content}
                      onChange={(e) => handleContentChange(e.target.value)}
                      placeholder={placeholder}
                      className={`w-full h-full px-4 py-6 text-base resize-none focus:outline-none transition-all duration-500 ${
                        isDark
                          ? 'bg-black text-white placeholder-neutral-700'
                          : 'bg-white text-neutral-900 placeholder-neutral-400'
                      }`}
                      style={{
                        fontFamily: 'inherit',
                        lineHeight: '1.6',
                        minHeight: enableActiveRendering ? '100%' : '125vh',
                      }}
                    />
                  </div>
                </div>
                
                {/* Active Rendering Preview - Side by Side */}
                {enableActiveRendering && content && (
                  <div 
                    className={`w-1/2 px-4 py-6 overflow-y-auto transition-all duration-500 ${
                      isDark ? 'bg-neutral-900 text-white' : 'bg-neutral-50 text-neutral-900'
                    }`}
                    style={{ minHeight: 0 }}
                  >
                    <div className={`text-xs mb-3 flex items-center gap-1 sticky top-0 z-10 pb-2 ${
                      isDark ? 'text-neutral-500 bg-neutral-900' : 'text-neutral-600 bg-neutral-50'
                    }`}>
                      <Zap className="w-3 h-3 fill-current" />
                      <span>Live Preview</span>
                    </div>
                    <MarkdownContent content={content} />
                  </div>
                )}
              </div>

              {/* Autocomplete Dropdown */}
              {autocompleteVisible && autocompleteSuggestions.length > 0 && (
                <div className={`absolute bottom-24 left-4 max-w-xs rounded-lg shadow-xl border overflow-hidden z-50 ${
                  isDark ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-300'
                }`}>
                  <div className={`px-3 py-2 text-xs border-b ${isDark ? 'border-neutral-800 text-neutral-500' : 'border-neutral-200 text-neutral-600'}`}>
                    Press Tab or Enter to complete • Use $$ for LaTeX blocks
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {autocompleteSuggestions.map((suggestion, index) => (
                      <button
                        key={suggestion}
                        onClick={() => applyAutocomplete(suggestion)}
                        className={`w-full px-3 py-2 text-left text-sm font-mono transition-colors ${
                          index === autocompleteIndex
                            ? isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-900'
                            : isDark ? 'text-neutral-400 hover:bg-neutral-800' : 'text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className={`flex-shrink-0 border-t transition-all duration-500 ${
        isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'
      }`}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleImageSelect(e.target.files)}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Add Image</span>
              </button>
              {imageAttachments.length > 0 && (
                <span className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  {imageAttachments.length} image{imageAttachments.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={!content.trim()}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all duration-500 ${
                content.trim()
                  ? isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-black text-white hover:bg-neutral-800'
                  : isDark
                    ? 'bg-neutral-900 text-neutral-700 cursor-not-allowed'
                    : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Submit</span>
            </button>
          </div>

          {/* Image Previews */}
          {imageAttachments.length > 0 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {imageAttachments.map((img) => (
                <div
                  key={img.id}
                  className={`relative rounded-lg overflow-hidden border transition-all duration-500 ${
                    isDark ? 'border-neutral-800' : 'border-neutral-200'
                  }`}
                >
                  <ImageWithFallback
                    src={img.url}
                    alt={img.label}
                    className="w-full h-24 object-cover"
                  />
                  <button
                    onClick={() => removeImage(img.id)}
                    className={`absolute top-1 right-1 p-1 rounded-full transition-all duration-500 ${
                      isDark
                        ? 'bg-black/70 hover:bg-black text-white'
                        : 'bg-white/70 hover:bg-white text-black'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Matrix Builder Modal */}
      {showMatrixBuilder && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl transition-all duration-500 ${
            isDark ? 'bg-neutral-900' : 'bg-white'
          }`}>
            <div className={`px-6 py-4 border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                  Matrix Builder
                </h3>
                <button
                  onClick={() => setShowMatrixBuilder(false)}
                  className={`p-1 rounded-lg transition-all duration-500 ${
                    isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-600'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4 space-y-4">
              {/* Size Controls */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className={`text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    Rows:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={matrixRows}
                    onChange={(e) => updateMatrixSize(parseInt(e.target.value) || 2, matrixCols)}
                    className={`w-16 px-2 py-1 rounded border text-sm transition-all duration-500 ${
                      isDark
                        ? 'bg-neutral-800 border-neutral-700 text-white'
                        : 'bg-white border-neutral-300 text-neutral-900'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className={`text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    Cols:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={matrixCols}
                    onChange={(e) => updateMatrixSize(matrixRows, parseInt(e.target.value) || 2)}
                    className={`w-16 px-2 py-1 rounded border text-sm transition-all duration-500 ${
                      isDark
                        ? 'bg-neutral-800 border-neutral-700 text-white'
                        : 'bg-white border-neutral-300 text-neutral-900'
                    }`}
                  />
                </div>
                <span className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Max: 10×10
                </span>
              </div>

              {/* Matrix Grid */}
              <div className="space-y-2 overflow-x-auto">
                {matrixCells.map((row, i) => (
                  <div key={i} className="flex gap-2 min-w-max">
                    {row.map((cell, j) => (
                      <input
                        key={`${i}-${j}`}
                        type="text"
                        value={cell}
                        onChange={(e) => updateMatrixCell(i, j, e.target.value)}
                        placeholder="0"
                        className={`w-16 px-2 py-2 rounded border text-center text-sm transition-all duration-500 ${
                          isDark
                            ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-600'
                            : 'bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              {/* Preview */}
              <div className={`p-4 rounded-lg border text-center ${
                isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
              }`}>
                <div className={`text-xs mb-3 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Preview:
                </div>
                <div className="overflow-x-auto">
                  <MarkdownContent 
                    content={`$$\\begin{bmatrix}\n  ${matrixCells.map(row => row.map(c => c.trim() || '0').join(' & ')).join(' \\\\\n  ')}\n\\end{bmatrix}$$`} 
                  />
                </div>
              </div>
            </div>

            <div className={`px-6 py-4 border-t flex justify-end gap-3 ${
              isDark ? 'border-neutral-800' : 'border-neutral-200'
            }`}>
              <button
                onClick={() => setShowMatrixBuilder(false)}
                className={`px-4 py-2 rounded-lg transition-all duration-500 ${
                  isDark
                    ? 'hover:bg-neutral-800 text-neutral-400'
                    : 'hover:bg-neutral-100 text-neutral-600'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={buildMatrix}
                className={`px-4 py-2 rounded-lg transition-all duration-500 ${
                  isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-black text-white hover:bg-neutral-800'
                }`}
              >
                Insert Matrix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Help Modal */}
      {showQuickHelp && (
        <QuickHelpPopup 
          isOpenExternal={showQuickHelp}
          onCloseExternal={() => setShowQuickHelp(false)}
        />
      )}
    </div>
  );
}
