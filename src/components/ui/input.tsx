import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/utils';

export function Input({
  ref,
  className,
  type = 'text',
  ...props
}: ComponentPropsWithRef<'input'>) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex min-h-[44px] w-full rounded-xl border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] px-3.5 py-2 text-base text-[var(--journal-ink)] placeholder:text-[var(--journal-muted)]/70 focus-visible:border-[var(--journal-ink)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
