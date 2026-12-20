import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gamepad2,
  Move,
  PlayCircle,
} from 'lucide-react';
import { CHAPTERS, ISLANDS, ISLAND_BY_ID } from '../data/curriculum';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { BoardSection, ChapterMeta, VigyanProgress } from '../types/vigyan';

interface Archipelago2DProps {
  progress: VigyanProgress;
  onEnterChapter: (chapter: ChapterMeta) => void;
}

type SectionFilter = 'all' | BoardSection;

const BRIDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
];

const SECTION_FILTERS: Array<{ id: SectionFilter; label: string; accent?: string }> = [
  { id: 'all', label: 'All Units (80M)' },
  { id: 'Chemistry', label: 'Chemistry (25M)', accent: '#1D4ED8' },
  { id: 'Biology', label: 'Biology (30M)', accent: '#047857' },
  { id: 'Physics', label: 'Physics (25M)', accent: '#D9381E' },
];

export function Archipelago2D({ progress, onEnterChapter }: Archipelago2DProps) {
  const [avatar, setAvatar] = useState<{ x: number; y: number }>({ x: 50, y: 48 });
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const keysRef = useRef<Set<string>>(new Set());
  const atlasRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Keyboard navigation (WASD + Arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        setTarget(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const keys = keysRef.current;
      let vx = 0;
      let vy = 0;
      if (keys.has('w') || keys.has('arrowup')) vy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) vy += 1;
      if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
      if (keys.has('d') || keys.has('arrowright')) vx += 1;

      if (vx !== 0 || vy !== 0) {
        const len = Math.hypot(vx, vy);
        const speed = 26;
        setAvatar((prev) => ({
          x: Math.max(5, Math.min(95, prev.x + (vx / len) * speed * dt)),
          y: Math.max(6, Math.min(94, prev.y + (vy / len) * speed * dt)),
        }));
      } else if (target) {
        setAvatar((prev) => {
          const dx = target.x - prev.x;
          const dy = target.y - prev.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.7) {
            setTarget(null);
            return target;
          }
          const move = Math.min(dist, 30 * dt);
          return {
            x: prev.x + (dx / dist) * move,
            y: prev.y + (dy / dist) * move,
          };
        });
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  // Subtle animejs v5 hover scope on atlas chapter nodes
  useEffect(() => {
    if (reducedMotion || !atlasRef.current) return;
    const container = atlasRef.current;
    const scope = createScope({ root: container }).add(() => {
      const nodes = container.querySelectorAll<HTMLElement>('.atlas-node');
      const handlers: Array<{ el: HTMLElement; enter: () => void; leave: () => void }> = [];

      nodes.forEach((node) => {
        const enter = () => {
          animate(node, { scale: 1.05, duration: 180 });
        };
        const leave = () => {
          animate(node, { scale: 1, duration: 180 });
        };
        node.addEventListener('pointerenter', enter);
        node.addEventListener('pointerleave', leave);
        handlers.push({ el: node, enter, leave });
      });

      return () => {
        handlers.forEach(({ el, enter, leave }) => {
          el.removeEventListener('pointerenter', enter);
          el.removeEventListener('pointerleave', leave);
        });
      };
    });

    return () => scope.revert();
  }, [reducedMotion, sectionFilter]);

  const nearestChapter = useMemo(() => {
    let best: { chapter: ChapterMeta; dist: number } | null = null;
    for (const ch of CHAPTERS) {
      const dist = Math.hypot(ch.mapPos.x - avatar.x, ch.mapPos.y - avatar.y);
      if (dist < 8 && (!best || dist < best.dist)) {
        best = { chapter: ch, dist };
      }
    }
    return best?.chapter ?? null;
  }, [avatar]);

  useEffect(() => {
    const onEnterKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && nearestChapter) {
        onEnterChapter(nearestChapter);
      }
    };
    window.addEventListener('keydown', onEnterKey);
    return () => window.removeEventListener('keydown', onEnterKey);
  }, [nearestChapter, onEnterChapter]);

  const visibleChapters = useMemo(() => {
    if (sectionFilter === 'all') return CHAPTERS;
    return CHAPTERS.filter((ch) => ISLAND_BY_ID[ch.unitId].boardSection === sectionFilter);
  }, [sectionFilter]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!atlasRef.current) return;
    const rect = atlasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setTarget({
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(6, Math.min(94, y)),
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* CBSE 2026-27 Board Section Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {SECTION_FILTERS.map((item) => {
            const active = sectionFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSectionFilter(item.id)}
                className={`flex items-center gap-1.5 border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                    : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#575651] hover:text-[#141413]'
                }`}
              >
                {item.accent && (
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.accent }}
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#575651]">
          <Move className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Click atlas or use WASD / Arrows to explore</span>
        </div>
      </div>

      {/* 2D SVG Science Atlas */}
      <div
        ref={atlasRef}
        onClick={handleMapClick}
        role="region"
        aria-label="2D Science Atlas Map"
        className="drafting-grid relative h-[430px] sm:h-[510px] w-full overflow-hidden border border-[#E5E3DC] cursor-crosshair select-none"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {BRIDGES.map(([a, b], idx) => {
            const islA = ISLANDS[a];
            const islB = ISLANDS[b];
            return (
              <line
                key={idx}
                x1={islA.mapPos.x}
                y1={islA.mapPos.y}
                x2={islB.mapPos.x}
                y2={islB.mapPos.y}
                stroke="#C8C4B8"
                strokeWidth="0.65"
                strokeDasharray="1.5 1.2"
              />
            );
          })}

          {ISLANDS.map((island) => {
            const dimmed =
              sectionFilter !== 'all' && island.boardSection !== sectionFilter;
            return (
              <g key={island.id} opacity={dimmed ? 0.32 : 1}>
                <ellipse
                  cx={island.mapPos.x}
                  cy={island.mapPos.y + 1.3}
                  rx={14.5}
                  ry={11.5}
                  fill="#EFECE3"
                  stroke="#141413"
                  strokeWidth="0.22"
                />
                <ellipse
                  cx={island.mapPos.x}
                  cy={island.mapPos.y}
                  rx={14.5}
                  ry={11.5}
                  fill="#FFFFFF"
                  stroke={island.accent}
                  strokeWidth="0.45"
                />
              </g>
            );
          })}
        </svg>

        {/* Unit Island Labels */}
        {ISLANDS.map((island) => {
          const dimmed =
            sectionFilter !== 'all' && island.boardSection !== sectionFilter;
          return (
            <div
              key={island.id}
              style={{
                left: `${island.mapPos.x}%`,
                top: `${island.mapPos.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`pointer-events-none absolute z-10 border border-[#E5E3DC] bg-[#FAF9F6]/95 px-2 py-0.5 text-center transition-opacity ${
                dimmed ? 'opacity-25' : 'opacity-100'
              }`}
            >
              <div
                className="font-mono text-[9px] uppercase tracking-widest"
                style={{ color: island.accent }}
              >
                Unit {island.roman} • {island.marksWeight}M
              </div>
              <div className="whitespace-nowrap text-[10px] sm:text-xs font-semibold text-[#141413]">
                {island.name}
              </div>
            </div>
          );
        })}

        {/* 13 Interactive Chapter Nodes */}
        {visibleChapters.map((chapter) => {
          const island = ISLAND_BY_ID[chapter.unitId];
          const isCompleted = progress.completedChapters.includes(chapter.id);
          const isNear = nearestChapter?.id === chapter.id;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEnterChapter(chapter);
              }}
              style={{
                left: `${chapter.mapPos.x}%`,
                top: `${chapter.mapPos.y}%`,
                transform: 'translate(-50%, -50%)',
                borderColor: isCompleted ? '#047857' : isNear ? island.accent : '#141413',
              }}
              className={`atlas-node group absolute z-20 flex items-center gap-1.5 border bg-[#FAF9F6] px-2 py-1 text-left shadow-xs hover:bg-white ${
                isNear ? 'ring-2 ring-offset-1' : ''
              }`}
              title={`Ch. ${chapter.id}: ${chapter.title}`}
            >
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[11px] font-semibold text-white"
                style={{ backgroundColor: isCompleted ? '#047857' : island.accent }}
              >
                {chapter.id}
              </span>
              <span className="hidden md:inline max-w-[106px] truncate text-[11px] font-medium text-[#141413]">
                {chapter.title}
              </span>
              {isCompleted && (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#047857]" strokeWidth={1.75} />
              )}
            </button>
          );
        })}

        {/* Explorer Marker */}
        <div
          style={{
            left: `${avatar.x}%`,
            top: `${avatar.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute z-30 flex flex-col items-center"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#141413] bg-[#FAF9F6] shadow-sm">
            <Compass className="h-4 w-4 text-[#D9381E]" strokeWidth={1.75} />
          </div>
          <span className="mt-0.5 bg-[#141413] px-1.5 text-[9px] font-mono uppercase tracking-wider text-[#FAF9F6]">
            You
          </span>
        </div>

        {target && (
          <div
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute z-10 h-3 w-3 rounded-full border border-[#141413]/50 bg-[#141413]/10"
          />
        )}

        {/* Proximity Open Bar */}
        {nearestChapter && (
          <div className="absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 border border-[#141413] bg-white px-3.5 py-2 shadow-sm">
            <span className="text-xs font-medium text-[#141413] whitespace-nowrap">
              Ch. {nearestChapter.id}: <strong>{nearestChapter.title}</strong>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEnterChapter(nearestChapter);
              }}
              className="inline-flex items-center gap-1 bg-[#141413] px-2.5 py-1 text-xs font-medium text-[#FAF9F6] hover:bg-[#1D4ED8]"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>

      {/* Hairline Chapter Directory with Module Badges */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleChapters.map((chapter) => {
          const island = ISLAND_BY_ID[chapter.unitId];
          const isDone = progress.completedChapters.includes(chapter.id);
          const bestScore = progress.chapterBestScores[chapter.id] ?? 0;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onEnterChapter(chapter)}
              className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 text-left transition-colors hover:border-[#141413]"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                  <span style={{ color: island.accent }}>
                    Ch. {String(chapter.id).padStart(2, '0')} • {island.boardSection}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-[#047857]">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                      <span>{bestScore} XP</span>
                    </span>
                  ) : (
                    <span>{chapter.slides.length} Slides</span>
                  )}
                </div>

                <h2 className="mt-1 text-sm font-semibold text-[#141413]">{chapter.title}</h2>
                <p className="mt-1 text-xs text-[#575651] line-clamp-2">
                  {chapter.experienceTitle} — {chapter.experienceSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E5E3DC] pt-2.5">
                <span className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#141413]">
                  <BookOpen className="h-3 w-3" strokeWidth={1.5} />
                  Slides
                </span>
                <span
                  className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] ${
                    chapter.hasNativeLab
                      ? 'border-[#141413] bg-[#FAF9F6] text-[#141413]'
                      : 'border-[#E5E3DC] text-[#575651]'
                  }`}
                >
                  <FlaskConical className="h-3 w-3" strokeWidth={1.5} />
                  {chapter.hasNativeLab ? 'Live Lab' : 'Lab Blueprint'}
                </span>
                <span className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#141413]">
                  <Gamepad2 className="h-3 w-3" strokeWidth={1.5} />
                  {chapter.gameConfig.mode === 'iframe' ? 'Game' : 'Puzzle'}
                </span>
                <span className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#141413]">
                  <PlayCircle className="h-3 w-3" strokeWidth={1.5} />
                  Video
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
