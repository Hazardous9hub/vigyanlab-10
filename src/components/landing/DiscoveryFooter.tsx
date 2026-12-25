import { useEffect, useRef } from 'react';
import { BoilFilter, DoodleIcon } from '@oreo-design/doodle-icons';
import { CHAPTER_SUMMARIES } from '@/data/chaptersIndex';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ChapterSummary } from '@/types/vigyan';

const BASE = import.meta.env.BASE_URL;

interface DiscoveryFooterProps {
  showTeacherLink?: boolean;
  onStartLearning: () => void;
  onOpenAtlas: () => void;
  onOpenMcqSprint?: () => void;
  onOpenPyqs?: () => void;
  onOpenCreator: () => void;
  onOpenPrivacy?: () => void;
  onQuickEnterChapter: (chapter: ChapterSummary) => void;
}

interface OrbBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  label: string;
  chapterId: number;
  phase: number;
}

const SCIENCE_ORBS: ReadonlyArray<{ label: string; color: string; r: number; chapterId: number }> = [
  { label: 'Chem', color: '#1D4ED8', r: 24, chapterId: 1 },
  { label: 'pH', color: '#7C3AED', r: 20, chapterId: 2 },
  { label: 'Metal', color: '#0369A1', r: 22, chapterId: 3 },
  { label: 'Carbon', color: '#4338CA', r: 19, chapterId: 4 },
  { label: 'Bio', color: '#047857', r: 25, chapterId: 5 },
  { label: 'Brain', color: '#0F766E', r: 21, chapterId: 6 },
  { label: 'Flora', color: '#BE123C', r: 20, chapterId: 7 },
  { label: 'DNA', color: '#65A30D', r: 22, chapterId: 8 },
  { label: 'Optics', color: '#D9381E', r: 25, chapterId: 9 },
  { label: 'Prism', color: '#4F46E5', r: 20, chapterId: 10 },
  { label: 'Ohm', color: '#F59E0B', r: 23, chapterId: 11 },
  { label: 'Mag', color: '#1E40AF', r: 21, chapterId: 12 },
  { label: 'Eco', color: '#15803D', r: 24, chapterId: 13 },
];

/**
 * Museum of Discovery inspired footer:
 * - Organic curved SVG top divider
 * - Playful colorful quick-action exhibit cards with Oreo Doodle Icons
 * - Clean 4-column Field Journal sitemap
 * - Full-bleed continuous 60 FPS live physics spheres along the bottommost edge (click any sphere to jump to its chapter!)
 */
export function DiscoveryFooter({
  showTeacherLink = true,
  onStartLearning,
  onOpenAtlas,
  onOpenMcqSprint,
  onOpenPyqs,
  onOpenCreator,
  onOpenPrivacy,
  onQuickEnterChapter,
}: DiscoveryFooterProps) {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbsRef = useRef<OrbBody[]>([]);
  const ptrRef = useRef<{ x: number; y: number; active: boolean }>({ x: -999, y: -999, active: false });
  const impulseRef = useRef<{ x: number; y: number; seq: number }>({ x: 0, y: 0, seq: 0 });
  const lastSeqRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const H = 148;
    let W = 800;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(300, Math.floor(rect.width));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (orbsRef.current.length === 0) {
        orbsRef.current = SCIENCE_ORBS.map((s, i) => ({
          x: 34 + (i / (SCIENCE_ORBS.length - 1)) * Math.max(120, W - 68),
          y: H - s.r - 6 - (i % 3) * 28,
          vx: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 7),
          vy: (i % 3 === 0 ? -1 : 1) * 10,
          r: W < 540 ? Math.max(15, s.r - 6) : s.r,
          color: s.color,
          label: s.label,
          chapterId: s.chapterId,
          phase: i * 0.7,
        }));
      }
    };

    resize();
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.03, Math.max(0.004, (now - last) / 1000));
      last = now;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const ink = isDark ? '#F4F1EA' : '#141413';
      const orbs = orbsRef.current;
      const ptr = ptrRef.current;

      if (impulseRef.current.seq !== lastSeqRef.current) {
        lastSeqRef.current = impulseRef.current.seq;
        const { x: mx, y: my } = impulseRef.current;
        for (const b of orbs) {
          const dx = b.x - mx;
          const dist = Math.max(24, Math.hypot(dx, b.y - my));
          b.vy -= 170 + ((b.chapterId * 37) % 90);
          b.vx += (dx / dist) * 140;
        }
      }

      ctx.clearRect(0, 0, W, H);

      // Subtle playful bottom shelf hairline
      ctx.strokeStyle = isDark ? 'rgba(244,241,234,0.16)' : 'rgba(20,20,19,0.14)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, H - 4);
      ctx.lineTo(W, H - 4);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const b of orbs) {
        if (!reducedMotion) {
          // Gentle buoyancy + low gravity so balls always stay lively along the bottom floor
          b.vy += 170 * dt;
          b.vx += Math.sin(now * 0.001 + b.phase) * 8 * dt;
          b.vx *= 0.996;
          b.vy *= 0.995;

          if (ptr.active) {
            const dx = b.x - ptr.x;
            const dy = b.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 96) {
              const force = ((96 - dist) / 96) * 520 * dt;
              b.vx += (dx / dist) * force;
              b.vy += (dy / dist) * force - 160 * dt;
            }
          }

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < b.r + 6) {
            b.x = b.r + 6;
            b.vx = Math.abs(b.vx) * 0.85;
          } else if (b.x > W - b.r - 6) {
            b.x = W - b.r - 6;
            b.vx = -Math.abs(b.vx) * 0.85;
          }

          if (b.y > H - b.r - 5) {
            b.y = H - b.r - 5;
            b.vy = -Math.max(48, Math.abs(b.vy) * 0.72);
          } else if (b.y < b.r + 6) {
            b.y = b.r + 6;
            b.vy = Math.abs(b.vy) * 0.7;
          }
        }
      }

      // Elastic pairwise sphere collisions
      if (!reducedMotion) {
        for (let i = 0; i < orbs.length; i++) {
          for (let j = i + 1; j < orbs.length; j++) {
            const a = orbs[i]!;
            const b = orbs[j]!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            const minD = a.r + b.r + 2;
            if (d > 0 && d < minD) {
              const nx = dx / d;
              const ny = dy / d;
              const ov = (minD - d) * 0.5;
              a.x -= nx * ov;
              a.y -= ny * ov;
              b.x += nx * ov;
              b.y += ny * ov;
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rel < 0) {
                a.vx += rel * nx * 0.9;
                a.vy += rel * ny * 0.9;
                b.vx -= rel * nx * 0.9;
                b.vy -= rel * ny * 0.9;
              }
            }
          }
        }
      }

      // Render crisp illustrated museum spheres
      for (const b of orbs) {
        // Hard offset cartoon shadow
        ctx.beginPath();
        ctx.arc(b.x + 2, b.y + 3, b.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(20,20,19,0.16)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        ctx.stroke();

        // Playful chalk shine arc
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.25, b.y - b.r * 0.25, b.r * 0.5, Math.PI * 1.08, Math.PI * 1.62);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${b.r < 19 ? 9 : 10.5}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, b.x, b.y + 0.5);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);

    const onResize = () => {
      resize();
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(step);
      }
    };
    window.addEventListener('resize', onResize);

    const themeObserver = new MutationObserver(() => {
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(step);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      themeObserver.disconnect();
    };
  }, [reducedMotion]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Click directly on a sphere -> open its chapter!
    for (const b of orbsRef.current) {
      if (Math.hypot(mx - b.x, my - b.y) <= b.r + 3) {
        const ch = CHAPTER_SUMMARIES.find((c) => c.id === b.chapterId);
        if (ch) {
          onQuickEnterChapter(ch);
          return;
        }
      }
    }

    // Clicking empty space sends a playful physics bounce impulse via ref queue
    impulseRef.current = { x: mx, y: my, seq: impulseRef.current.seq + 1 };
  };

  const boilRef = reducedMotion ? undefined : 'footer-boil';

  return (
    <footer className="relative overflow-hidden bg-[var(--journal-header)] text-[var(--journal-ink)]">
      <BoilFilter id="footer-boil" amplitude={1.6} duration="0.5s" frequency={0.04} frames={3} />

      {/* Organic curved top divider inspired by Museum of Discovery */}
      <div className="w-full overflow-hidden leading-none bg-[var(--journal-bg)]" aria-hidden="true">
        <svg viewBox="0 0 1440 54" preserveAspectRatio="none" className="block h-9 w-full sm:h-12">
          <path
            d="M0,28 C220,58 420,-4 720,24 C1020,52 1220,0 1440,30 L1440,54 L0,54 Z"
            fill="var(--journal-header)"
          />
        </svg>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-4 sm:px-6">
        {/* Museum-inspired Playful Quick-Action Exhibit Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={onOpenAtlas}
            className="group flex items-center gap-3 rounded-2xl border-2 border-[var(--journal-ink)] bg-[#1D4ED8] p-4 text-left text-white shadow-[3px_3px_0_var(--journal-shadow)] transition-transform hover:-translate-y-0.5"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/40 bg-white/15">
              <DoodleIcon name="flask" size={24} strokeWidth={3.2} boilId={boilRef} className="text-white" />
            </span>
            <div>
              <div className="text-sm font-extrabold">Explore 13 Chapters</div>
              <div className="text-xs text-white/85">Field notes + live experiments</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenMcqSprint ?? onStartLearning}
            className="group flex items-center gap-3 rounded-2xl border-2 border-[var(--journal-ink)] bg-[#047857] p-4 text-left text-white shadow-[3px_3px_0_var(--journal-shadow)] transition-transform hover:-translate-y-0.5"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/40 bg-white/15">
              <DoodleIcon name="bolt" size={24} strokeWidth={3.2} boilId={boilRef} className="text-white" />
            </span>
            <div>
              <div className="text-sm font-extrabold">1-Min MCQ Sprint</div>
              <div className="text-xs text-white/85">137 real CBSE &amp; SQP MCQs</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenPyqs ?? onStartLearning}
            className="group flex items-center gap-3 rounded-2xl border-2 border-[var(--journal-ink)] bg-[#D9381E] p-4 text-left text-white shadow-[3px_3px_0_var(--journal-shadow)] transition-transform hover:-translate-y-0.5"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/40 bg-white/15">
              <DoodleIcon name="file-text" size={24} strokeWidth={3.2} boilId={boilRef} className="text-white" />
            </span>
            <div>
              <div className="text-sm font-extrabold">335 Board PYQs</div>
              <div className="text-xs text-white/85">1M–5M questions + hints</div>
            </div>
          </button>
        </div>

        {/* Clean 4-Column Museum of Discovery Sitemap */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t-2 border-dashed border-[var(--journal-border)] pt-7 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src={`${BASE}assets/vigyanlab-logo.png`}
                alt="VigyanLab 10 logo"
                width={38}
                height={38}
                className="h-9.5 w-9.5 rounded-xl border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] object-contain"
              />
              <div>
                <div className="text-sm font-extrabold">VigyanLab 10</div>
                <div className="text-[11px] font-medium text-[var(--journal-muted)]">Class 10 Science Discovery Studio</div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[var(--journal-muted)]">
              CBSE 2026–27 syllabus across 5 units &amp; 13 chapters. Built in Illustrated Field Journal style with watermark-free notes, KaTeX equations, and hands-on discovery.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-extrabold text-[var(--journal-ink)]">Discovery Zones</div>
            <ul className="space-y-1.5 font-medium text-[var(--journal-muted)]">
              <li><button type="button" onClick={() => onQuickEnterChapter(CHAPTER_SUMMARIES[0]!)} className="hover:text-[var(--journal-ink)] hover:underline">Chemical Reactions &amp; Salts (25M)</button></li>
              <li><button type="button" onClick={() => onQuickEnterChapter(CHAPTER_SUMMARIES[4]!)} className="hover:text-[var(--journal-ink)] hover:underline">Life Processes &amp; Heredity (25M)</button></li>
              <li><button type="button" onClick={() => onQuickEnterChapter(CHAPTER_SUMMARIES[8]!)} className="hover:text-[var(--journal-ink)] hover:underline">Light &amp; Human Eye (12M)</button></li>
              <li><button type="button" onClick={() => onQuickEnterChapter(CHAPTER_SUMMARIES[10]!)} className="hover:text-[var(--journal-ink)] hover:underline">Electricity &amp; Magnetism (13M)</button></li>
              <li><button type="button" onClick={() => onQuickEnterChapter(CHAPTER_SUMMARIES[12]!)} className="hover:text-[var(--journal-ink)] hover:underline">Our Environment (5M)</button></li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-extrabold text-[var(--journal-ink)]">Study Tools</div>
            <ul className="space-y-1.5 font-medium text-[var(--journal-muted)]">
              <li><button type="button" onClick={onOpenAtlas} className="hover:text-[var(--journal-ink)] hover:underline">13-Chapter Science Atlas</button></li>
              <li><button type="button" onClick={onOpenMcqSprint ?? onStartLearning} className="hover:text-[var(--journal-ink)] hover:underline">Competitive 1-Min MCQ Sprint</button></li>
              <li><button type="button" onClick={onOpenPyqs ?? onStartLearning} className="hover:text-[var(--journal-ink)] hover:underline">Mark-Wise PYQ Bank (1M–5M)</button></li>
              <li><button type="button" onClick={onStartLearning} className="hover:text-[var(--journal-ink)] hover:underline">Student Sign In &amp; XP Sync</button></li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-extrabold text-[var(--journal-ink)]">Educator &amp; Syllabus</div>
            <p className="text-[var(--journal-muted)] leading-relaxed">
              Independent study tool aligned to CBSE 2026–27 (excludes Ch. 8 Evolution, Ch. 10 sunrise/sunset colour, and Ch. 12 motor/EMI). Not affiliated with NCERT or CBSE.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {showTeacherLink && (
                <button
                  type="button"
                  onClick={onOpenCreator}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)]"
                >
                  <DoodleIcon name="shield-check" size={16} strokeWidth={3.2} className="text-[#1D4ED8]" />
                  <span>Teacher Portal</span>
                </button>
              )}
              {onOpenPrivacy && (
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-semibold text-[var(--journal-muted)] hover:border-[var(--journal-ink)] hover:text-[var(--journal-ink)]"
                >
                  Privacy Policy
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottommost Live Continuous Physics Spheres Band (no rectangular drop-box!) */}
      <div className="relative mt-2 w-full">
        <div className="pointer-events-none mx-auto flex max-w-[1440px] items-center justify-between px-4 pb-1 font-mono text-[11px] font-semibold text-[var(--journal-muted)] sm:px-6">
          <span>Interactive Physics Floor • Live 60 FPS</span>
          <span className="hidden sm:inline">Sweep cursor or click any sphere to jump to its chapter!</span>
        </div>
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            ptrRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
          }}
          onPointerLeave={() => {
            ptrRef.current.active = false;
          }}
          onClick={handleCanvasClick}
          className="block h-[148px] w-full cursor-pointer select-none"
          aria-label="Interactive rolling physics chapter spheres — click any sphere to open that chapter"
        />
      </div>
    </footer>
  );
}
