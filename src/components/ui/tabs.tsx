import * as TabsPrimitive from '@radix-ui/react-tabs';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn('flex min-w-0 max-w-full items-center gap-2 overflow-x-auto pb-1.5', className)}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-4 py-2 text-xs font-bold tracking-wide text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] transition-colors hover:bg-[var(--journal-wash)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--journal-ink)] data-[state=active]:bg-[var(--journal-ink)] data-[state=active]:text-[var(--journal-paper)]',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn('min-w-0 focus:outline-none', className)} {...props} />;
}
