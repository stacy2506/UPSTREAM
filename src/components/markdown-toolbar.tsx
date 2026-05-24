import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Code, 
  List, 
  ListOrdered, 
  Quote, 
  Link, 
  Heading2,
  CheckSquare,
  AlertCircle,
  Lightbulb,
  Info
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface MarkdownToolbarProps {
  onInsert: (before: string, after?: string) => void;
}

export default function MarkdownToolbar({ onInsert }: MarkdownToolbarProps) {
  const { isDark } = useTheme();

  const tools = [
    { icon: Bold, label: 'Bold', before: '**', after: '**' },
    { icon: Italic, label: 'Italic', before: '*', after: '*' },
    { icon: Strikethrough, label: 'Strikethrough', before: '~~', after: '~~' },
    { icon: Code, label: 'Code', before: '`', after: '`' },
    { icon: Heading2, label: 'Heading', before: '## ', after: '' },
    { icon: List, label: 'Bullet List', before: '- ', after: '' },
    { icon: ListOrdered, label: 'Numbered List', before: '1. ', after: '' },
    { icon: CheckSquare, label: 'Task List', before: '- [ ] ', after: '' },
    { icon: Quote, label: 'Quote', before: '> ', after: '' },
    { icon: Link, label: 'Link', before: '[', after: '](url)' },
  ];

  const callouts = [
    { icon: Info, label: 'Info', type: 'info' },
    { icon: Lightbulb, label: 'Tip', type: 'tip' },
    { icon: AlertCircle, label: 'Warning', type: 'warning' },
  ];

  return (
    <div className={`flex items-center gap-1 p-2 border-b flex-wrap transition-colors duration-500 ${
      isDark ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-gray-50'
    }`}>
      {tools.map((tool) => (
        <button
          key={tool.label}
          type="button"
          onClick={() => onInsert(tool.before, tool.after)}
          className={`p-2 rounded transition-colors ${
            isDark
              ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
              : 'hover:bg-gray-200 text-gray-600 hover:text-gray-900'
          }`}
          title={tool.label}
        >
          <tool.icon className="w-4 h-4" />
        </button>
      ))}
      
      <div className={`w-px h-6 mx-1 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
      
      {callouts.map((callout) => (
        <button
          key={callout.label}
          type="button"
          onClick={() => onInsert(`> [!${callout.type}] ${callout.label}\n> `, '')}
          className={`p-2 rounded transition-colors ${
            isDark
              ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
              : 'hover:bg-gray-200 text-gray-600 hover:text-gray-900'
          }`}
          title={`${callout.label} Callout`}
        >
          <callout.icon className="w-4 h-4" />
        </button>
      ))}

      <button
        type="button"
        onClick={() => onInsert('```javascript\n', '\n```')}
        className={`px-3 py-2 rounded text-xs transition-colors ${
          isDark
            ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
            : 'hover:bg-gray-200 text-gray-600 hover:text-gray-900'
        }`}
        title="Code Block"
      >
        {'</>'}
      </button>
    </div>
  );
}
