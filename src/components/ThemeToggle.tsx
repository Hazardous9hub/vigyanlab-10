import { DoodleIcon } from '@oreo-design/doodle-icons';
import type { ThemeMode } from '@/hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light Field Journal Mode' : 'Dark Chalkboard Mode'}
      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1.5 text-xs font-bold text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
    >
      <DoodleIcon
        name={isDark ? 'sun' : 'moon-stars'}
        size={17}
        strokeWidth={3.2}
        className={isDark ? 'shrink-0 text-[#F59E0B]' : 'shrink-0 text-[#1D4ED8]'}
      />
      <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
