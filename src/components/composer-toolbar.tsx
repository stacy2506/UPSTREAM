import { Bold, Italic, Code, Link as LinkIcon, List, ListOrdered, Quote, Minus, Info, Lightbulb, AlertTriangle, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ComposerToolbarProps {
  onFormat: (before: string, after?: string, placeholder?: string) => void;
}

export default function ComposerToolbar({ onFormat }: ComposerToolbarProps) {
  const { isDark } = useTheme();

  const tools = [
    {
      icon: Bold,
      label: 'Bold',
      action: () => onFormat('**', '**', 'bold text'),
    },
    {
      icon: Italic,
      label: 'Italic',
      action: () => onFormat('*', '*', 'italic text'),
    },
    {
      icon: Code,
      label: 'Inline Code',
      action: () => onFormat('`', '`', 'code'),
    },
    {
      icon: LinkIcon,
      label: 'Link',
      action: () => onFormat('[', '](https://example.com)', 'link text'),
    },
    {
      icon: List,
      label: 'Bullet List',
      action: () => onFormat('- ', '', 'list item'),
    },
    {
      icon: ListOrdered,
      label: 'Numbered List',
      action: () => onFormat('1. ', '', 'list item'),
    },
    {
      icon: Quote,
      label: 'Quote',
      action: () => onFormat('> ', '', 'quote text'),
    },
    {
      icon: Minus,
      label: 'Horizontal Rule',
      action: () => onFormat('\n---\n', '', ''),
    },
  ];

  const calloutTypes = [
    { icon: Info, label: 'Note', type: 'note' },
    { icon: Lightbulb, label: 'Tip', type: 'tip' },
    { icon: AlertTriangle, label: 'Warning', type: 'warning' },
    { icon: XCircle, label: 'Danger', type: 'danger' },
    { icon: CheckCircle, label: 'Success', type: 'success' },
    { icon: HelpCircle, label: 'Help', type: 'question' },
  ];

  return (
    <div className={`flex flex-wrap items-center gap-1 p-2 rounded-lg border ${
      isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
    }`}>
      {/* Basic Formatting */}
      <div className="flex gap-1">
        {tools.map((tool, idx) => (
          <button
            key={idx}
            onClick={tool.action}
            className={`p-2 rounded transition-colors ${
              isDark
                ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
            }`}
            title={tool.label}
          >
            <tool.icon className="w-4 h-4" />
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className={`h-6 w-px ${isDark ? 'bg-neutral-800' : 'bg-neutral-300'}`} />

      {/* Code Block - Default JavaScript */}
      <button
        onClick={() => onFormat('```javascript\n', '\n```', 'code here')}
        className={`px-3 py-2 rounded text-xs flex items-center gap-1 transition-colors ${
          isDark
            ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
            : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
        }`}
        title="Insert Code Block (JavaScript)"
      >
        <Code className="w-4 h-4" />
        <span>Code Block</span>
      </button>

      {/* Divider */}
      <div className={`h-6 w-px ${isDark ? 'bg-neutral-800' : 'bg-neutral-300'}`} />

      {/* Callout Dropdown */}
      <div className="relative group">
        <button
          className={`px-3 py-2 rounded text-xs flex items-center gap-1 transition-colors ${
            isDark
              ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
              : 'hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
          }`}
          title="Insert Callout"
        >
          <Info className="w-4 h-4" />
          <span>Callout</span>
        </button>
        <div className={`absolute top-full left-0 mt-1 rounded-lg shadow-lg border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 ${
          isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
        }`}>
          {calloutTypes.map((callout) => (
            <button
              key={callout.type}
              onClick={() => onFormat(`> [!${callout.type}] `, '\n', '')}
              className={`flex items-center gap-2 w-full text-left px-4 py-2 text-xs whitespace-nowrap transition-colors ${
                isDark
                  ? 'hover:bg-neutral-800 text-neutral-300'
                  : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <callout.icon className="w-3 h-3" />
              {callout.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
