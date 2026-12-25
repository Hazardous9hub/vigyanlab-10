import { useCallback, useEffect, useRef } from 'react';
import { animate, createScope } from 'animejs';
import { ArrowUpRight, RotateCw, ShieldCheck } from 'lucide-react';
import { CHAPTER_SUMMARIES } from '@/data/chaptersIndex';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ChapterSummary } from '@/types/vigyan';

const BASE = import.meta.env.BASE_URL;

interface PhysicsFooterProps {
  showTeacherLink?: boolean;
  onStartLearning: () => void;
  onOpenAtlas: () => void;
  onOpenCreator: () => void;
  onQuickEnterChapter: (chapter: ChapterSummary) => void;
}

interface PuckSpec {
  id: string;
  label: string;
  marks: string;
  accent: string;
  chapterId: number;
}

interface PuckBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
}

const PUCK_SPECS: ReadonlyArray<PuckSpec> = [
  { id: 'chem', label: 'Ch. 1 • Chemistry', marks: '25M', accent: '#1D4ED8', chapterId: 1 },
  { id: 'bio', label: 'Ch. 5 • Life Processes', marks: '30M', accent: '#047857', chapterId: 5 },
  { id: 'optics', label: 'Ch. 9 • Ray Optics', marks: '12M', accent: '#D9381E', chapterId: 9 },
  { id: 'elec', label: 'Ch. 11 • Electricity', marks: '13M', accent: '#B91C1C', chapterId: 11 },
  { id: 'eco', label: 'Ch. 13 • Environment', marks: '5M', accent: '#B45309', chapterId: 13 },
];

export function PhysicsFooter({
  showTeacherLink = true,
  onStartLearning,
  onOpenAtlas,
  onOpenCreator,
  onQuickEnterChapter,
}: PhysicsFooterProps) {
  const reducedMotion = useReducedMotion();
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const dropBtnRef = useRef<HTMLButtonElement | null>(null);
  const puckRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bodiesRef = useRef<PuckBody[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const suppressClickRef = useRef<boolean>(false);
  const dropScopeRef = useRef<ReturnType<typeof createScope> | null>(null);
  const dragRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
  } | null>(null);

  useEffect(() => {
    const scopeEl = dropBtnRef.current;
    if (!scopeEl || reducedMotion) return;
    const scope = createScope({ root: scopeEl }).add((self) => {
      self?.add('pulse', () => {
        animate(scopeEl, {
          scale: [0.94, 1.04, 1],
          duration: 320,
        });
      });
    });
    dropScopeRef.current = scope;
    return () => {
      dropScopeRef.current = null;
      scope.revert();
    };
  }, [reducedMotion]);

  const launchDrop = useCallback(() => {
    const arena = arenaRef.current;
    if (!arena || reducedMotion) return;
    const arenaWidth = Math.max(arena.clientWidth, 320);

    bodiesRef.current.forEach((b, i) => {
      const slot = ((i + 0.5) / PUCK_SPECS.length) * (arenaWidth - 160) + 16;
      b.x = Math.max(12, Math.min(arenaWidth - b.w - 12, slot + (i % 2 === 0 ? -10 : 10)));
      b.y = 8 + (i % 3) * 18;
      b.vx = (i % 2 === 0 ? 1 : -1) * (55 + i * 24);
      b.vy = -120 - (i % 2) * 80;
    });

    (dropScopeRef.current?.methods as { pulse?: () => void } | undefined)?.pulse?.();
  }, [reducedMotion]);

  // Continuous 2D rigid-pill footer physics + pointer repulsion without React re-renders
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena || reducedMotion) return;

    const initBodies = () => {
      const arenaWidth = Math.max(arena.clientWidth, 320);
      bodiesRef.current = PUCK_SPECS.map((_, i) => {
        const el = puckRefs.current[i];
        const w = el ? Math.max(el.offsetWidth, 132) : 148;
        const h = el ? Math.max(el.offsetHeight, 38) : 40;
        const step = Math.max(40, (arenaWidth - w - 24) / Math.max(1, PUCK_SPECS.length - 1));
        return {
          x: Math.min(arenaWidth - w - 12, 12 + i * step),
          y: 22 + (i % 2) * 24,
          vx: (i % 2 === 0 ? 1 : -1) * 42,
          vy: 0,
          w,
          h,
          angle: 0,
        };
      });
    };

    initBodies();

    // Gentle animejs v5 mount settle via createScope
    const mountScope = createScope({ root: arena }).add(() => {
      const targets = puckRefs.current.filter((el): el is HTMLButtonElement => el !== null);
      if (targets.length > 0) {
        animate(targets, {
          opacity: [0, 1],
          duration: 420,
        });
      }
    });

    let rafId = 0;
    let lastTime = performance.now();

    const stepPhysics = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const width = Math.max(arena.clientWidth, 320);
      const height = Math.max(arena.clientHeight, 168);
      const bodies = bodiesRef.current;
      const pointer = pointerRef.current;
      const dragging = dragRef.current;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (!b) continue;

        if (dragging && dragging.index === i) {
          b.angle *= 0.85;
          continue;
        }

        // Gravity & gentle air damping
        b.vy += 520 * dt;
        b.vx *= 0.992;

        // Pointer radial bump field
        if (pointer.active) {
          const cx = b.x + b.w * 0.5;
          const cy = b.y + b.h * 0.5;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 115) {
            const push = ((115 - dist) / 115) * 980 * dt;
            b.vx += (dx / dist) * push;
            b.vy += (dy / dist) * push * 0.7 - 90 * dt;
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Floor, ceiling, and side walls
        const maxX = Math.max(12, width - b.w - 10);
        const maxY = Math.max(12, height - b.h - 10);

        if (b.x < 10) {
          b.x = 10;
          b.vx = Math.abs(b.vx) * 0.68;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx) * 0.68;
        }

        if (b.y < 8) {
          b.y = 8;
          b.vy = Math.abs(b.vy) * 0.5;
        } else if (b.y >= maxY) {
          b.y = maxY;
          if (Math.abs(b.vy) > 45) {
            b.vy = -Math.abs(b.vy) * 0.54;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.96;
        }

        b.angle = Math.max(-9, Math.min(9, b.vx * 0.025));
      }

      // Pairwise AABB-ish horizontal separation so pucks stack or bump without hiding each other
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          if (!a || !b) continue;
          const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapY < overlapX) {
              const shift = overlapY * 0.5 + 0.5;
              if (a.y + a.h * 0.5 < b.y + b.h * 0.5) {
                a.y -= shift;
                b.y += shift;
              } else {
                a.y += shift;
                b.y -= shift;
              }
              const avgVy = (a.vy + b.vy) * 0.5;
              a.vy = avgVy - 28;
              b.vy = avgVy + 28;
            } else {
              const shift = overlapX * 0.5 + 0.5;
              if (a.x + a.w * 0.5 < b.x + b.w * 0.5) {
                a.x -= shift;
                b.x += shift;
              } else {
                a.x += shift;
                b.x -= shift;
              }
              const swap = a.vx;
              a.vx = b.vx * 0.85;
              b.vx = swap * 0.85;
            }
          }
        }
      }

      // Apply transforms
      for (let i = 0; i < bodies.length; i++) {
        const el = puckRefs.current[i];
        const b = bodies[i];
        if (!el || !b) continue;
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(stepPhysics);
    };

    rafId = requestAnimationFrame(stepPhysics);

    return () => {
      cancelAnimationFrame(rafId);
      mountScope.revert();
    };
  }, [reducedMotion]);

  const openChapterById = (chapterId: number) => {
    const chapter = CHAPTER_SUMMARIES.find((c) => c.id === chapterId);
    if (chapter) onQuickEnterChapter(chapter);
  };

  return (
    <footer className="border-t border-[#E5E3DC] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {/* Live Physics Unit Dock (footer.design inspired) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div>
            <div className="text-xs font-semibold text-[#1D4ED8]">
              Interactive Physics Unit Dock
            </div>
            <p className="mt-0.5 text-xs text-[#575651]">
              Nudge, flick, or drop the unit pucks below — click any puck to jump directly into that chapter studio.
            </p>
          </div>
          {!reducedMotion ? (
            <button
              ref={dropBtnRef}
              type="button"
              onClick={launchDrop}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413]"
            >
              <RotateCw className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={1.5} />
              <span>Drop Pucks</span>
            </button>
          ) : null}
        </div>

        {reducedMotion ? (
          <div className="flex flex-wrap items-center gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4">
            {PUCK_SPECS.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => openChapterById(spec.chapterId)}
                className="inline-flex items-center gap-2 border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#141413] hover:border-[#141413]"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: spec.accent }}
                />
                <span>{spec.label}</span>
                <span className="font-mono text-[11px] text-[#575651]">{spec.marks}</span>
              </button>
            ))}
          </div>
        ) : (
          <div
            ref={arenaRef}
            onPointerMove={(e) => {
              const arena = arenaRef.current;
              if (!arena) return;
              const rect = arena.getBoundingClientRect();
              const px = e.clientX - rect.left;
              const py = e.clientY - rect.top;
              pointerRef.current = { x: px, y: py, active: true };

              const dragging = dragRef.current;
              if (dragging) {
                const b = bodiesRef.current[dragging.index];
                if (b) {
                  const nx = Math.max(10, Math.min(rect.width - b.w - 10, px - dragging.offsetX));
                  const ny = Math.max(8, Math.min(rect.height - b.h - 10, py - dragging.offsetY));
                  b.vx = (nx - b.x) * 18;
                  b.vy = (ny - b.y) * 18;
                  b.x = nx;
                  b.y = ny;
                  if (Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY) > 7) {
                    suppressClickRef.current = true;
                  }
                }
              }
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
              dragRef.current = null;
            }}
            onPointerUp={(e) => {
              dragRef.current = null;
              if (e.pointerType !== 'mouse') pointerRef.current.active = false;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
              pointerRef.current.active = false;
            }}
            className="drafting-grid relative h-64 w-full overflow-hidden border border-[#E5E3DC] select-none sm:h-44"
          >
            <div className="pointer-events-none absolute top-2.5 right-3 font-mono text-[11px] text-[#575651]">
              Elastic Collision Arena • 60 FPS
            </div>

            {PUCK_SPECS.map((spec, index) => (
              <button
                key={spec.id}
                ref={(el) => {
                  puckRefs.current[index] = el;
                }}
                type="button"
                onPointerDown={(e) => {
                  const b = bodiesRef.current[index];
                  const arena = arenaRef.current;
                  if (!b || !arena) return;
                  const rect = arena.getBoundingClientRect();
                  suppressClickRef.current = false;
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  dragRef.current = {
                    index,
                    startX: e.clientX,
                    startY: e.clientY,
                    offsetX: e.clientX - rect.left - b.x,
                    offsetY: e.clientY - rect.top - b.y,
                  };
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
                onClick={() => {
                  if (suppressClickRef.current) {
                    suppressClickRef.current = false;
                    return;
                  }
                  openChapterById(spec.chapterId);
                }}
                className="absolute top-0 left-0 inline-flex min-h-[38px] touch-none cursor-grab items-center gap-1.5 border border-[#141413] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141413] shadow-[3px_3px_0px_#E5E3DC] active:cursor-grabbing sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: spec.accent }}
                />
                <span className="whitespace-nowrap">{spec.label}</span>
                <span className="font-mono text-[11px] text-[#575651]">{spec.marks}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#575651]" strokeWidth={1.5} />
              </button>
            ))}
          </div>
        )}

        {/* Architectural Sitemap & Curriculum Notice */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E5E3DC] pt-8 md:grid-cols-12">
          <div className="flex items-start gap-3 md:col-span-5">
            <img
              src={`${BASE}assets/vigyanlab-logo.png`}
              alt="VigyanLab 10 logo"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 border border-[#E5E3DC] bg-[#FAF9F6] object-contain"
            />
            <div>
              <div className="text-sm font-semibold text-[#141413]">VigyanLab 10</div>
              <p className="mt-1 max-w-[44ch] text-xs leading-relaxed text-[#575651]">
                Class 10 Science interactive workbook built on archival paper aesthetics, KaTeX scientific typography, and real-time student progress analytics.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-4">
            <button
              type="button"
              onClick={onStartLearning}
              className="h-fit border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              Student Sign In
            </button>
            <button
              type="button"
              onClick={onOpenAtlas}
              className="h-fit border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              13-Chapter 2D Atlas
            </button>
            {showTeacherLink && (
              <button
                type="button"
                onClick={onOpenCreator}
                className="inline-flex h-fit items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={1.5} />
                <span>Teacher Assessment Portal</span>
              </button>
            )}
          </div>

          <div className="text-[11px] leading-relaxed text-[#575651] md:col-span-3">
            CBSE 2026–27 Compliant: 13 Chapters across 5 Units (excludes Ch. 8 Evolution, Ch. 10 sunrise/sunset colour, and Ch. 12 motor/EMI).
          </div>
        </div>
      </div>
    </footer>
  );
}
