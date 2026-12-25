import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'outline' | 'success' | 'warning';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-ink)]',
  outline: 'border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)]',
  success: 'border-[#047857] bg-[var(--marker-green)] text-[var(--journal-ink)]',
  warning: 'border-[#B45309] bg-[var(--marker-amber)] text-[var(--journal-ink)]',
};

export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums',
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
