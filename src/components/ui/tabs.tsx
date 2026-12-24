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
      className={cn('flex min-w-0 max-w-full items-center gap-2 overflow-x-auto pb-1', className)}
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
        'inline-flex min-h-[44px] shrink-0 items-center gap-2 border border-[#E5E3DC] bg-white px-4 py-2 text-xs font-semibold tracking-wide text-[#141413] transition-colors hover:border-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] data-[state=active]:border-[#141413] data-[state=active]:bg-[#141413] data-[state=active]:text-[#FAF9F6]',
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
