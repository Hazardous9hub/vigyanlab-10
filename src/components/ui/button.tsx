import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'default' | 'outline' | 'ghost' | 'accent';
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default: 'border-[#141413] bg-[#141413] text-[#FAF9F6] hover:bg-[#2a2a28]',
  outline: 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]',
  ghost: 'border-transparent bg-transparent text-[#575651] hover:bg-[#F3F1EB] hover:text-[#141413]',
  accent: 'border-transparent bg-[var(--ch-accent,#1D4ED8)] text-white hover:opacity-90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'min-h-[44px] px-4 py-2 text-xs font-semibold',
  sm: 'min-h-[36px] px-3 py-1.5 text-xs font-medium',
  lg: 'min-h-[48px] px-6 py-3 text-sm font-semibold',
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
        'inline-flex items-center justify-center gap-2 border transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
