import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'outline' | 'success' | 'warning';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413]',
  outline: 'border-[#141413] bg-white text-[#141413]',
  success: 'border-[#047857] bg-[#047857]/10 text-[#047857]',
  warning: 'border-[#B45309] bg-[#B45309]/10 text-[#B45309]',
};

export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums',
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
