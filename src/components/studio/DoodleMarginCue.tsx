import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { DoodleKey } from '@/types/vigyan';

gsap.registerPlugin(DrawSVGPlugin);

interface DoodleMarginCueProps {
  kind?: DoodleKey;
  color?: string;
  className?: string;
}

/** Crisp hand-drawn inline doodle accents animated once with GSAP DrawSVGPlugin. */
export function DoodleMarginCue({ kind = 'spark', color = 'currentColor', className = 'h-6 w-6' }: DoodleMarginCueProps) {
  const ref = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const svg = ref.current;
    if (!svg || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.doodle-stroke', {
        drawSVG: '0%',
        duration: 0.55,
        stagger: 0.05,
        ease: 'power2.out',
      });
    }, svg);
    return () => ctx.revert();
  }, [kind, reducedMotion]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 28 28"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {kind === 'flask' && (
        <>
          <path className="doodle-stroke" d="M10 4h8M11 4v6l-6 11a2 2 0 0 0 1.8 3h14.4a2 2 0 0 0 1.8-3l-6-11V4" />
          <path className="doodle-stroke" d="M7.5 18h13" strokeDasharray="2 2" />
          <circle className="doodle-stroke" cx="13" cy="14" r="1" />
        </>
      )}
      {kind === 'atom' && (
        <>
          <ellipse className="doodle-stroke" cx="14" cy="14" rx="10" ry="4.5" transform="rotate(-30 14 14)" />
          <ellipse className="doodle-stroke" cx="14" cy="14" rx="10" ry="4.5" transform="rotate(30 14 14)" />
          <circle className="doodle-stroke" cx="14" cy="14" r="1.8" />
        </>
      )}
      {kind === 'leaf' && (
        <>
          <path className="doodle-stroke" d="M5 23C5 13 11 5 23 5c0 12-8 18-18 18Z" />
          <path className="doodle-stroke" d="M5 23L17 11" />
          <path className="doodle-stroke" d="M11 17h4M13 15v-4" />
        </>
      )}
      {kind === 'dna' && (
        <>
          <path className="doodle-stroke" d="M8 4c0 6 12 6 12 10S8 18 8 24" />
          <path className="doodle-stroke" d="M20 4c0 6-12 6-12 10s12 4 12 10" />
          <path className="doodle-stroke" d="M10 8h8M10 20h8M11 14h6" />
        </>
      )}
      {kind === 'prism' && (
        <>
          <path className="doodle-stroke" d="M14 4L4 22h20L14 4Z" />
          <path className="doodle-stroke" d="M2 14l8-1" />
          <path className="doodle-stroke" d="M19 13l7-2M19 15l7 1M19 17l7 3" />
        </>
      )}
      {kind === 'bulb' && (
        <>
          <path className="doodle-stroke" d="M14 4a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 14 4Z" />
          <path className="doodle-stroke" d="M11 22h6M12 25h4" />
          <path className="doodle-stroke" d="M14 1v1M4 11H3M25 11h-1" />
        </>
      )}
      {kind === 'magnet' && (
        <>
          <path className="doodle-stroke" d="M7 5v10a7 7 0 0 0 14 0V5" />
          <path className="doodle-stroke" d="M5 5h4v4H5zM19 5h4v4h-4z" />
        </>
      )}
      {kind === 'globe' && (
        <>
          <circle className="doodle-stroke" cx="14" cy="14" r="9.5" />
          <path className="doodle-stroke" d="M4.5 14h19M14 4.5c3 3 3 16 0 19M14 4.5c-3 3-3 16 0 19" />
        </>
      )}
      {kind === 'spark' && (
        <>
          <path className="doodle-stroke" d="M16 3L6 15h7l-1 10 10-12h-7l1-10Z" />
        </>
      )}
      {kind === 'note' && (
        <>
          <rect className="doodle-stroke" x="5" y="4" width="18" height="20" rx="2.5" />
          <path className="doodle-stroke" d="M9 9h10M9 13.5h10M9 18h6" />
        </>
      )}
    </svg>
  );
}
