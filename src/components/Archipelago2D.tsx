import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Sparkles, CheckCircle2, ArrowUpRight, Move } from 'lucide-react';
import { CHAPTERS, ISLANDS, ISLAND_BY_ID } from '../data/curriculum';
import type { ChapterMeta, VigyanProgress } from '../types/vigyan';

interface Archipelago2DProps {
  progress: VigyanProgress;
  onEnterPortal: (chapter: ChapterMeta) => void;
}

const BRIDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
];

export function Archipelago2D({ progress, onEnterPortal }: Archipelago2DProps) {
  const [avatar, setAvatar] = useState<{ x: number; y: number }>({ x: 50, y: 48 });
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const keysRef = useRef<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard movement (WASD + Arrow keys) and Enter to enter nearby portal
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
        const speed = 26; // percentage units per second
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

  const nearestPortal = useMemo(() => {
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
      if (e.key === 'Enter' && nearestPortal) {
        onEnterPortal(nearestPortal);
      }
    };
    window.addEventListener('keydown', onEnterKey);
    return () => window.removeEventListener('keydown', onEnterKey);
  }, [nearestPortal, onEnterPortal]);

  const visibleChapters = useMemo(() => {
    if (selectedUnit === 'all') return CHAPTERS;
    return CHAPTERS.filter((c) => c.unitId === selectedUnit);
  }, [selectedUnit]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setTarget({
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(6, Math.min(94, y)),
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Unit Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedUnit('all')}
            className={`px-3 py-1 text-xs font-medium tracking-wide uppercase transition-colors border ${
              selectedUnit === 'all'
                ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                : 'bg-[#FAF9F6] text-[#575651] border-[#E5E3DC] hover:text-[#141413]'
            }`}
          >
            All 5 Units (13)
          </button>
          {ISLANDS.map((island) => (
            <button
              key={island.id}
              type="button"
              onClick={() => setSelectedUnit(island.id)}
              className={`px-3 py-1 text-xs font-medium transition-colors border flex items-center gap-1.5 ${
                selectedUnit === island.id
                  ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                  : 'bg-[#FAF9F6] text-[#575651] border-[#E5E3DC] hover:text-[#141413]'
              }`}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: island.accent }}
              />
              <span>Unit {island.roman}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#575651]">
          <Move className="h-3.5 w-3.5" />
          <span>Click map or use WASD / Arrows to walk</span>
        </div>
      </div>

      {/* Interactive 2D Isometric/Drafting Archipelago Canvas */}
      <div
        ref={containerRef}
        onClick={handleMapClick}
        role="region"
        aria-label="2D Science Archipelago Map"
        className="drafting-grid relative h-[460px] sm:h-[540px] w-full overflow-hidden border border-[#E5E3DC] cursor-crosshair select-none"
      >
        {/* SVG Island Plates & Bridges */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Bridges */}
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
                strokeWidth="0.7"
                strokeDasharray="1.5 1.2"
              />
            );
          })}

          {/* Island architectural footprints */}
          {ISLANDS.map((island) => {
            const dimmed = selectedUnit !== 'all' && selectedUnit !== island.id;
            return (
              <g key={island.id} opacity={dimmed ? 0.35 : 1}>
                <ellipse
                  cx={island.mapPos.x}
                  cy={island.mapPos.y + 1.4}
                  rx={14}
                  ry={11}
                  fill="#ECE9DF"
                  stroke="#141413"
                  strokeWidth="0.25"
                />
                <ellipse
                  cx={island.mapPos.x}
                  cy={island.mapPos.y}
                  rx={14}
                  ry={11}
                  fill="#FFFFFF"
                  stroke={island.accent}
                  strokeWidth="0.45"
                />
              </g>
            );
          })}
        </svg>

        {/* Island Labels */}
        {ISLANDS.map((island) => {
          const dimmed = selectedUnit !== 'all' && selectedUnit !== island.id;
          return (
            <div
              key={island.id}
              style={{
                left: `${island.mapPos.x}%`,
                top: `${island.mapPos.y - 4.5}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`pointer-events-none absolute z-10 bg-white/85 px-1.5 py-0.5 text-center transition-opacity ${
                dimmed ? 'opacity-30' : 'opacity-100'
              }`}
            >
              <div
                className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest"
                style={{ color: island.accent }}
              >
                Island {island.roman}
              </div>
              <div className="text-[10px] sm:text-xs font-semibold text-[#141413] whitespace-nowrap">
                {island.name}
              </div>
            </div>
          );
        })}

        {/* 13 Chapter Portals */}
        {visibleChapters.map((chapter) => {
          const island = ISLAND_BY_ID[chapter.unitId];
          const isCompleted = progress.completedChapters.includes(chapter.id);
          const isNear = nearestPortal?.id === chapter.id;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEnterPortal(chapter);
              }}
              style={{
                left: `${chapter.mapPos.x}%`,
                top: `${chapter.mapPos.y}%`,
                transform: 'translate(-50%, -50%)',
                borderColor: isNear ? island.accent : '#141413',
              }}
              className={`group absolute z-20 flex items-center gap-1.5 border bg-[#FAF9F6] px-2 py-1 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:bg-white ${
                isNear ? 'ring-2 ring-offset-1' : ''
              }`}
              title={`Ch. ${chapter.id}: ${chapter.title}`}
            >
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[11px] font-semibold text-white"
                style={{ backgroundColor: island.accent }}
              >
                {chapter.id}
              </span>
              <span className="hidden md:inline max-w-[104px] truncate text-[11px] font-medium text-[#141413]">
                {chapter.title}
              </span>
              {isCompleted ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />
              ) : chapter.phase1Ready ? (
                <Sparkles className="h-3 w-3 text-[#D9381E]" />
              ) : null}
            </button>
          );
        })}

        {/* Explorer Avatar */}
        <div
          style={{
            left: `${avatar.x}%`,
            top: `${avatar.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute z-30 flex flex-col items-center"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#141413] bg-[#FAF9F6] shadow-sm">
            <Compass className="h-4 w-4 text-[#D9381E]" />
          </div>
          <span className="mt-0.5 bg-[#141413] px-1.5 py-0.2 text-[9px] font-mono uppercase tracking-wider text-[#FAF9F6]">
            You
          </span>
        </div>

        {/* Target marker */}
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

        {/* Proximity Prompt */}
        {nearestPortal && (
          <div className="absolute bottom-3 left-1/2 z-40 -translate-x-1/2 border border-[#141413] bg-white px-4 py-2 shadow-sm flex items-center gap-3">
            <span className="text-xs font-medium text-[#141413]">
              Near Portal {nearestPortal.id}: <strong>{nearestPortal.title}</strong>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEnterPortal(nearestPortal);
              }}
              className="inline-flex items-center gap-1 bg-[#141413] px-2.5 py-1 text-xs font-medium text-[#FAF9F6] hover:bg-[#1D4ED8]"
            >
              <span>Open Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Quick Chapter Directory below Map for zero-friction mobile tap */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {visibleChapters.map((chapter) => {
          const island = ISLAND_BY_ID[chapter.unitId];
          const isDone = progress.completedChapters.includes(chapter.id);
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onEnterPortal(chapter)}
              className="flex items-start justify-between gap-3 border border-[#E5E3DC] bg-white p-3.5 text-left transition-colors hover:border-[#141413]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#575651]">
                  <span style={{ color: island.accent }}>Ch. {chapter.id}</span>
                  <span>•</span>
                  <span className="truncate">{island.name}</span>
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[#141413] truncate">
                  {chapter.title}
                </div>
                <div className="mt-1 text-xs text-[#575651] line-clamp-1">
                  {chapter.experienceTitle}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {chapter.phase1Ready ? (
                  <span className="border border-[#141413] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#141413]">
                    {chapter.engine === 'playground' ? 'Playground' : 'Playable'}
                  </span>
                ) : (
                  <span className="border border-[#E5E3DC] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#575651]">
                    Theory + Seed
                  </span>
                )}
                {isDone && (
                  <span className="font-mono text-[10px] text-[#047857]">✓ Completed</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
