import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

const THEMES = [
  { value: 'light', icon: Sun, label: 'Light' },
  { value: 'dark', icon: Moon, label: 'Dark' },
  { value: 'system', icon: Monitor, label: 'System' },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <span className="text-muted-foreground text-xs font-medium">Theme</span>
      <div className="flex items-center gap-1 rounded-lg border border-[--sidebar-border] bg-[--sidebar-accent] p-0.5">
        {THEMES.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            onClick={() => setTheme(value)}
            aria-label={label}
            title={label}
            className={`flex size-7 items-center justify-center rounded-md transition-colors ${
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
