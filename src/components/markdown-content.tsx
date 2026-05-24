import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import { useTheme } from '../contexts/ThemeContext';
import { AlertCircle, AlertTriangle, Info, Lightbulb, CheckCircle, HelpCircle, Quote, Code2 } from 'lucide-react';
import SafeLink from './SafeLink';

interface MarkdownContentProps {
  content: string;
  className?: string;
  compact?: boolean;
}

export default function MarkdownContent({ content, className = '', compact = false }: MarkdownContentProps) {
  const { isDark } = useTheme();

  if (!content) {
    return null;
  }

  // Decode HTML entities to prevent double-encoding issues with LaTeX
  // This fixes issues where & becomes &amp; in math equations
  const decodeHTMLEntities = (text: string): string => {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
  };

  // Decode the content first to handle any pre-encoded entities
  const decodedContent = decodeHTMLEntities(content);

  // Simple math symbol map for quick rendering (without LaTeX)
  const simpleSymbols: Record<string, string> = {
    // Greek letters
    'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'delta': 'δ', 'epsilon': 'ε',
    'zeta': 'ζ', 'eta': 'η', 'theta': 'θ', 'iota': 'ι', 'kappa': 'κ',
    'lambda': 'λ', 'mu': 'μ', 'nu': 'ν', 'xi': 'ξ', 'pi': 'π',
    'rho': 'ρ', 'sigma': 'σ', 'tau': 'τ', 'upsilon': 'υ', 'phi': 'φ',
    'chi': 'χ', 'psi': 'ψ', 'omega': 'ω',
    'Gamma': 'Γ', 'Delta': 'Δ', 'Theta': 'Θ', 'Lambda': 'Λ', 'Xi': 'Ξ',
    'Pi': 'Π', 'Sigma': 'Σ', 'Phi': 'Φ', 'Psi': 'Ψ', 'Omega': 'Ω',
    // Common operators
    'pm': '±', 'mp': '∓', 'times': '×', 'div': '÷', 'cdot': '·',
    'neq': '≠', 'leq': '≤', 'geq': '≥', 'approx': '≈', 'equiv': '≡',
    'sim': '∼', 'propto': '∝', 'parallel': '∥', 'perp': '⊥',
    // Arrows
    'rightarrow': '→', 'leftarrow': '←', 'leftrightarrow': '↔',
    'Rightarrow': '⇒', 'Leftarrow': '⇐', 'Leftrightarrow': '⇔',
    'uparrow': '↑', 'downarrow': '↓', 'to': '→',
    // Calculus & sets
    'int': '∫', 'sum': '∑', 'prod': '∏', 'partial': '∂', 'nabla': '∇',
    'infty': '∞', 'in': '∈', 'notin': '∉', 'subset': '⊂', 'supset': '⊃',
    'cup': '∪', 'cap': '∩', 'emptyset': '∅', 'forall': '∀', 'exists': '∃',
    'neg': '¬', 'land': '∧', 'lor': '∨',
  };

  // Process callouts and highlights before rendering
  const processedContent = decodedContent
    // Convert ==highlight== to <mark>
    .replace(/==(.*?)==/g, '<mark>$1</mark>')
    // Convert simple math symbols: &m-s&{symbolName} -> symbol
    .replace(/&m-s&\{\\?(\w+)\}/g, (match, symbolName) => {
      const cleanName = symbolName.replace(/^\\+/, ''); // Remove leading backslash if present
      return simpleSymbols[cleanName] || match;
    })
    // Process callouts [!note], [!tip], etc. - fixed regex
    .replace(/^> \[!(note|tip|info|warning|danger|success|question|quote|example)\]\s*(.*?)$/gim, (match, type, text) => {
      return `<callout type="${type}">${text}</callout>`;
    });

  // Custom callout renderer
  const renderCallout = (type: string, children: React.ReactNode) => {
    const icons: Record<string, any> = {
      note: Info,
      tip: Lightbulb,
      info: Info,
      warning: AlertTriangle,
      danger: AlertCircle,
      success: CheckCircle,
      question: HelpCircle,
      quote: Quote,
      example: Code2,
    };

    const Icon = icons[type] || Info;

    const colors = {
      note: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      tip: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      info: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      warning: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      danger: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      success: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      question: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      quote: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
      example: isDark ? 'bg-slate-950/30 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-800',
    };

    const colorClass = colors[type as keyof typeof colors] || colors.note;

    return (
      <div className={`flex gap-3 p-3 my-3 rounded-lg border-l-4 ${colorClass}`}>
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1 text-sm">{children}</div>
      </div>
    );
  };

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Headings
          h1: ({ node, ...props }) => (
            <h1 className={`${compact ? 'text-lg' : 'text-xl'} font-bold mb-3 mt-4 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className={`${compact ? 'text-base' : 'text-lg'} font-bold mb-2 mt-3 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className={`${compact ? 'text-sm' : 'text-base'} font-bold mb-2 mt-3 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          h4: ({ node, ...props }) => (
            <h4 className={`${compact ? 'text-sm' : 'text-base'} font-semibold mb-2 mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          h5: ({ node, ...props }) => (
            <h5 className={`${compact ? 'text-xs' : 'text-sm'} font-semibold mb-1 mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          h6: ({ node, ...props }) => (
            <h6 className={`${compact ? 'text-xs' : 'text-sm'} font-semibold mb-1 mt-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props} />
          ),
          
          // Paragraphs
          p: ({ node, children, ...props }) => {
            // Check if this is a callout or contains block-level elements
            const childArray = Array.isArray(children) ? children : [children];
            const hasCallout = childArray.some(child => 
              typeof child === 'object' && child !== null && 'props' in child && 
              child.props?.className?.includes('callout')
            );

            // Check if paragraph contains code blocks or other block elements (prevents nesting warnings)
            const hasBlockElement = childArray.some(child => {
              if (typeof child === 'object' && child !== null) {
                // Check for type property
                if ('type' in child && (child.type === 'div' || child.type === 'pre' || child.type === 'code')) {
                  return true;
                }
                // Check for props with className that indicates a block element
                if ('props' in child && child.props) {
                  const className = child.props.className || '';
                  if (className.includes('my-3') || className.includes('block')) {
                    return true;
                  }
                  // Check if it's a code element with no inline prop (block code)
                  if (child.props.inline === false) {
                    return true;
                  }
                }
              }
              return false;
            });

            if (hasCallout || hasBlockElement) {
              return <div className={`${compact ? 'text-xs' : 'text-sm'} mb-3 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{children}</div>;
            }

            return (
              <p className={`${compact ? 'text-xs' : 'text-sm'} mb-3 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props}>
                {children}
              </p>
            );
          },
          
          // Lists
          ul: ({ node, ...props }) => (
            <ul className={`list-disc list-outside ml-5 ${compact ? 'text-xs' : 'text-sm'} mb-3 space-y-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className={`list-decimal list-outside ml-5 ${compact ? 'text-xs' : 'text-sm'} mb-3 space-y-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props} />
          ),
          li: ({ node, children, ...props }) => {
            // Check for task list items
            const text = children?.toString() || '';
            if (text.startsWith('[ ] ')) {
              return (
                <li className="list-none -ml-5" {...props}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" disabled className="w-4 h-4" />
                    <span>{text.replace('[ ] ', '')}</span>
                  </label>
                </li>
              );
            }
            if (text.startsWith('[x] ') || text.startsWith('[X] ')) {
              return (
                <li className="list-none -ml-5" {...props}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" disabled checked className="w-4 h-4" />
                    <span className="line-through opacity-60">{text.replace(/\[[xX]\] /, '')}</span>
                  </label>
                </li>
              );
            }
            return <li className={`${compact ? 'text-xs' : 'text-sm'}`} {...props}>{children}</li>;
          },
          
          // Tables
          table: ({ node, ...props }) => (
            <div className={`overflow-x-auto my-4 rounded-lg border ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
              <table className={`min-w-full border-collapse ${compact ? 'text-xs' : 'text-sm'}`} {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className={`${isDark ? 'bg-neutral-900' : 'bg-neutral-100'}`} {...props} />
          ),
          tbody: ({ node, ...props }) => (
            <tbody className={`${isDark ? 'bg-neutral-950' : 'bg-white'}`} {...props} />
          ),
          tr: ({ node, ...props }) => (
            <tr className={`border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`} {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className={`px-4 py-3 text-left font-semibold ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`} {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className={`px-4 py-3 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`} {...props} />
          ),
          
          // Code blocks
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';

            if (inline) {
              return (
                <code
                  className={`px-1.5 py-0.5 rounded ${compact ? 'text-xs' : 'text-xs'} font-mono ${
                    isDark 
                      ? 'bg-neutral-900 text-emerald-400 border border-neutral-800' 
                      : 'bg-neutral-100 text-rose-600 border border-neutral-200'
                  }`}
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="my-3">
                {language && (
                  <div className={`px-3 py-1 text-xs font-mono rounded-t-lg border-x border-t ${
                    isDark ? 'bg-neutral-900 text-neutral-500 border-neutral-800' : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                  }`}>
                    {language}
                  </div>
                )}
                <pre
                  className={`${language ? 'rounded-t-none' : 'rounded-lg'} overflow-x-auto`}
                  style={{ margin: 0 }}
                >
                  <code
                    className={`block p-4 ${compact ? 'text-xs' : 'text-sm'} font-mono ${
                      isDark 
                        ? 'bg-black text-gray-300' 
                        : 'bg-neutral-50 text-gray-800'
                    } ${language ? 'border-x border-b rounded-b-lg' : 'border rounded-lg'} ${
                      isDark ? 'border-neutral-800' : 'border-neutral-200'
                    }`}
                    {...props}
                  >
                    {children}
                  </code>
                </pre>
              </div>
            );
          },
          
          pre: ({ node, children, ...props }) => {
            // Let the code component handle the pre tag
            return <>{children}</>;
          },
          
          // Links
          a: ({ node, href, children, ...props }: any) => (
            <SafeLink
              href={href || ''}
              className={`${compact ? 'text-xs' : 'text-sm'}`}
            >
              {children}
            </SafeLink>
          ),
          
          // Blockquotes
          blockquote: ({ node, children, ...props }) => {
            // Check if it's a callout
            const childText = children?.toString() || '';
            const calloutMatch = childText.match(/\[!(note|tip|info|warning|danger|success|question|quote|example)\]/i);
            
            if (calloutMatch) {
              const type = calloutMatch[1].toLowerCase();
              const content = childText.replace(/\[!.*?\]\s*/, '');
              return renderCallout(type, content);
            }

            return (
              <blockquote
                className={`border-l-4 pl-4 py-2 my-3 italic ${
                  isDark 
                    ? 'border-gray-700 text-gray-400 bg-neutral-900/50' 
                    : 'border-gray-300 text-gray-600 bg-gray-50'
                } rounded-r`}
                {...props}
              >
                {children}
              </blockquote>
            );
          },
          
          // Horizontal rule
          hr: ({ node, ...props }) => (
            <hr className={`my-6 border-t-2 ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`} {...props} />
          ),
          
          // Strong/Bold
          strong: ({ node, ...props }) => (
            <strong className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />
          ),
          
          // Em/Italic
          em: ({ node, ...props }) => (
            <em className="italic" {...props} />
          ),

          // Strike through
          del: ({ node, ...props }) => (
            <del className="line-through opacity-70" {...props} />
          ),

          // Highlight (via mark tag from processed content)
          mark: ({ node, ...props }) => (
            <mark className={`${isDark ? 'bg-yellow-900/40 text-yellow-300' : 'bg-yellow-200 text-yellow-900'} px-1 rounded`} {...props} />
          ),

          // Custom div for callouts (from processed content)
          div: ({ node, className, children, ...props }: any) => {
            if (className?.includes('callout')) {
              const type = className.replace('callout callout-', '');
              return renderCallout(type, children);
            }
            return <div className={className} {...props}>{children}</div>;
          },

          // Custom callout tag handler
          callout: ({ node, ...props }: any) => {
            const type = props.type || 'note';
            const { children } = props;
            return renderCallout(type, children);
          },
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}