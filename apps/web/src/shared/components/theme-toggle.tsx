import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { useSidebar } from '@ui/sidebar';

import { cn } from '@lib/utils';

const THEMES = [
  { value: 'light', icon: Sun, label: 'Light' },
  { value: 'dark', icon: Moon, label: 'Dark' },
  { value: 'system', icon: Monitor, label: 'System' },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { state } = useSidebar();
  const isExpanded = state === 'expanded';

  return (
    <div
      className={cn(
        'gap-2 px-1',
        isExpanded ? 'flex items-center justify-between' : 'flex flex-col items-center'
      )}
    >
      {isExpanded && <span className="text-muted-foreground text-xs font-medium">Theme</span>}
      <div
        className={cn(
          'items-center gap-1 rounded-lg border border-[--sidebar-border] bg-[--sidebar-accent] p-0.5',
          isExpanded ? 'flex' : 'flex flex-col'
        )}
      >
        {THEMES.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            onClick={() => setTheme(value)}
            aria-label={label}
            title={label}
            className={`flex size-9 items-center justify-center rounded-md transition-colors ${
              theme === value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="size-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
