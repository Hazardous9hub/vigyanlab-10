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
        'flex min-h-[44px] w-full border border-[#E5E3DC] bg-white px-3 py-2 text-base text-[#141413] placeholder:text-[#575651]/70 focus-visible:border-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
