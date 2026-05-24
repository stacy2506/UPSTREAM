import { ChevronRight, FolderOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactNode;
}

interface MindboardBreadcrumbProps {
  items: BreadcrumbItem[];
  currentFilter?: string;
  currentTag?: string;
}

export default function MindboardBreadcrumb({ items, currentFilter, currentTag }: MindboardBreadcrumbProps) {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  return (
    <nav className={`flex items-center gap-2 text-sm transition-all duration-300 ${ 
      isDark ? 'text-neutral-400' : 'text-neutral-600'
    }`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        
        return (
          <div key={index} className="flex items-center gap-2">
            {item.path ? (
              <button
                onClick={() => navigate(item.path!)}
                className={`flex items-center gap-1.5 transition-colors hover:underline ${ 
                  isDark 
                    ? 'hover:text-white' 
                    : 'hover:text-neutral-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ) : (
              <div className={`flex items-center gap-1.5 ${ 
                isLast 
                  ? isDark ? 'text-white' : 'text-neutral-900' 
                  : ''
              }`}>
                {item.icon}
                <span>{item.label}</span>
              </div>
            )}
            
            {!isLast && (
              <ChevronRight className={`w-4 h-4 ${ 
                isDark ? 'text-neutral-600' : 'text-neutral-400'
              }`} />
            )}
          </div>
        );
      })}

      {/* Active Filters */}
      {(currentFilter || currentTag) && (
        <>
          <ChevronRight className={`w-4 h-4 ${ 
            isDark ? 'text-neutral-600' : 'text-neutral-400'
          }`} />
          <div className={`flex items-center gap-2 text-xs px-2 py-1 rounded-md ${ 
            isDark 
              ? 'bg-neutral-800 text-neutral-300' 
              : 'bg-neutral-200 text-neutral-700'
          }`}>
            {currentFilter && <span>Sort: {currentFilter}</span>}
            {currentFilter && currentTag && <span>•</span>}
            {currentTag && <span>Tag: {currentTag}</span>}
          </div>
        </>
      )}
    </nav>
  );
}