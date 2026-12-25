import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'default' | 'outline' | 'ghost' | 'accent';
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    'border-[var(--journal-ink)] bg-[var(--journal-ink)] text-[var(--journal-paper)] shadow-[2px_2px_0_var(--journal-shadow)] hover:opacity-92',
  outline:
    'border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]',
  ghost:
    'border-transparent bg-transparent text-[var(--journal-muted)] hover:bg-[var(--journal-wash)] hover:text-[var(--journal-ink)]',
  accent:
    'border-[var(--journal-ink)] bg-[var(--ch-accent,#1D4ED8)] text-white shadow-[2px_2px_0_var(--journal-shadow)] hover:opacity-92',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'min-h-[42px] px-4 py-2 text-xs font-bold',
  sm: 'min-h-[36px] px-3.5 py-1.5 text-xs font-bold',
  lg: 'min-h-[46px] px-6 py-2.5 text-sm font-extrabold',
  icon: 'h-10 w-10 p-0',
};

export function Button({
  variant = 'default',
  size = 'default',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border-2 transition-transform touch-manipulation active:translate-x-[1px] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--journal-ink)] disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
