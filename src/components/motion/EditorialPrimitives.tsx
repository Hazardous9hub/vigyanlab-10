import { useRef } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export function MaskHeadline({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: 'inset(100% 0% 0% 0%)', y: 14, opacity: 0 }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1 }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({
  children,
  className,
  accentColor = '#1D4ED8',
}: {
  children: ReactNode;
  className?: string;
  accentColor?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mx', `${x}px`);
    cardRef.current.style.setProperty('--my', `${y}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerDown={handlePointerMove}
      onPointerMove={handlePointerMove}
      style={{ '--spot-accent': accentColor } as React.CSSProperties}
      className={cn(
        'spotlight-card relative border border-[#E5E3DC] bg-white transition-colors active:border-[#141413]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function RewardToast({
  message,
  xpDelta,
}: {
  message: string | null;
  xpDelta: number | null;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 flex justify-end sm:bottom-5 sm:left-auto sm:right-5" aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full border-2 border-[#047857] bg-[var(--journal-surface)] px-4 py-2 text-xs font-bold text-[var(--journal-ink)] shadow-[3px_3px_0_var(--journal-shadow)]"
          >
            <DoodleIcon name="clipboard-check" size={18} strokeWidth={3.2} className="text-[#047857]" />
            <span>{message}</span>
            {xpDelta !== null && xpDelta > 0 && (
              <span className="rounded-full border border-[#047857] bg-[var(--marker-green)] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#047857]">
                +{xpDelta} XP
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MotionSection({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
