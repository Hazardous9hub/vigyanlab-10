import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Gamepad2,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { CHAPTER_SUMMARIES, ISLAND_BY_ID } from '../data/chaptersIndex';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { BoardSection, ChapterSummary, VigyanProgress } from '../types/vigyan';

interface ChapterOrbitalSelectorProps {
  progress: VigyanProgress;
  onEnterChapter: (chapter: ChapterSummary) => void;
}

type SectionFilter = 'all' | BoardSection;

const SECTION_FILTERS: Array<{ id: SectionFilter; label: string; accent?: string }> = [
  { id: 'all', label: 'All 13 Chapters (80M)' },
  { id: 'Chemistry', label: 'Chemistry (25M)', accent: '#1D4ED8' },
  { id: 'Biology', label: 'Biology (30M)', accent: '#047857' },
  { id: 'Physics', label: 'Physics (25M)', accent: '#D9381E' },
];

export function ChapterOrbitalSelector({ progress, onEnterChapter }: ChapterOrbitalSelectorProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const wheelLockRef = useRef<number>(0);
  const dialRingRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{ active: boolean; lastAngle: number | null; moved: boolean }>({
    active: false,
    lastAngle: null,
    moved: false,
  });
  const stripRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const visibleChapters = useMemo(() => {
    if (sectionFilter === 'all') return CHAPTER_SUMMARIES;
    return CHAPTER_SUMMARIES.filter((ch) => ISLAND_BY_ID[ch.unitId]?.boardSection === sectionFilter);
  }, [sectionFilter]);

  const activeIdx = useMemo(() => {
    const idx = visibleChapters.findIndex((c) => c.id === activeChapterId);
    return idx >= 0 ? idx : 0;
  }, [visibleChapters, activeChapterId]);

  const activeChapter = visibleChapters[activeIdx] ?? visibleChapters[0];
  const activeIsland = activeChapter ? ISLAND_BY_ID[activeChapter.unitId] : undefined;
  const activeAccent = activeIsland?.accent ?? '#1D4ED8';

  const stepChapter = (delta: number) => {
    if (visibleChapters.length === 0) return;
    const nextIdx = (activeIdx + delta + visibleChapters.length) % visibleChapters.length;
    const next = visibleChapters[nextIdx];
    if (next) setActiveChapterId(next.id);
  };

  // Sync horizontal strip scroll when activeChapter changes
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || !activeChapter) return;
    const card = strip.querySelector(`[data-ch-card="${activeChapter.id}"]`) as HTMLElement | null;
    if (card) {
      card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeChapter, reducedMotion]);

  const handleDialWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 160) return;
    if (Math.abs(e.deltaY) < 8 && Math.abs(e.deltaX) < 8) return;
    wheelLockRef.current = now;
    const dir = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) > 0 ? 1 : -1;
    stepChapter(dir);
  };

  const getPointerAngle = (clientX: number, clientY: number): number | null => {
    const el = dialRingRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const count = Math.max(1, visibleChapters.length);
  const stepDeg = 360 / count;
  const dialRotation = -activeIdx * stepDeg;

  const isCompleted = activeChapter ? progress.completedChapters.includes(activeChapter.id) : false;
  const earnedXp = activeChapter ? progress.chapterBestScores[activeChapter.id] ?? 0 : 0;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Unit Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white px-4 py-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#575651]">
            Interactive Chapter Dial • Scroll, Click, or Use Arrow Keys
          </div>
          <h2 className="font-display mt-0.5 text-base font-semibold text-[#141413]">
            Select Any NCERT Class 10 Science Chapter
          </h2>
        </div>

        <div
          className="flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="tablist"
          aria-label="Filter chapters by science unit"
        >
          {SECTION_FILTERS.map((f) => {
            const active = sectionFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSectionFilter(f.id);
                  const first =
                    f.id === 'all'
                      ? CHAPTER_SUMMARIES[0]
                      : CHAPTER_SUMMARIES.find((c) => ISLAND_BY_ID[c.unitId]?.boardSection === f.id);
                  if (first) setActiveChapterId(first.id);
                }}
                className={`relative shrink-0 border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#141413] bg-[#141413] text-white'
                    : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#575651] hover:border-[#141413] hover:text-[#141413]'
                }`}
              >
                {f.accent && !active && (
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: f.accent }}
                  />
                )}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Circular Orbital Dial + Active Chapter Dossier */}
      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Circular Dial */}
        <div
          tabIndex={0}
          onWheel={handleDialWheel}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              stepChapter(1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              stepChapter(-1);
            } else if (e.key === 'Enter' && activeChapter) {
              onEnterChapter(activeChapter);
            }
          }}
          aria-label="Circular Chapter Selector Dial"
          className="drafting-grid relative flex min-w-0 flex-col items-center justify-center overflow-hidden border border-[#141413] bg-[#FAF9F6] p-4 outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] sm:p-6 lg:col-span-7"
        >
          {/* Top Focal Indicator */}
          <div className="mb-2 flex w-full items-center justify-between text-xs">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#575651]">
              {activeIdx + 1} / {visibleChapters.length} • Scroll, Swipe, or Tap Node
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepChapter(-1)}
                aria-label="Previous chapter"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#141413] bg-white text-[#141413] hover:bg-[#141413] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepChapter(1)}
                aria-label="Next chapter"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#141413] bg-white text-[#141413] hover:bg-[#141413] hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Orbital Ring Container (touch-none captures finger rotation directly) */}
          <div
            ref={dialRingRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              const angle = getPointerAngle(e.clientX, e.clientY);
              dragStateRef.current = { active: true, lastAngle: angle, moved: false };
            }}
            onPointerMove={(e) => {
              if (!dragStateRef.current.active || dragStateRef.current.lastAngle === null) return;
              const angle = getPointerAngle(e.clientX, e.clientY);
              if (angle === null) return;
              let diff = angle - dragStateRef.current.lastAngle;
              if (diff > 180) diff -= 360;
              if (diff < -180) diff += 360;
              const threshold = Math.max(16, stepDeg * 0.65);
              if (Math.abs(diff) >= threshold) {
                const steps = Math.trunc(diff / threshold);
                dragStateRef.current.moved = true;
                dragStateRef.current.lastAngle = angle;
                // Dragging clockwise (positive angle) brings previous chapter to 12 o'clock
                stepChapter(-steps);
              }
            }}
            onPointerUp={() => {
              dragStateRef.current = { active: false, lastAngle: null, moved: false };
            }}
            onPointerCancel={() => {
              dragStateRef.current = { active: false, lastAngle: null, moved: false };
            }}
            className="relative my-2 aspect-square w-full max-w-[380px] touch-none select-none"
          >
            {/* Static Concentric Drafting Rings & Focal Needle at 12 o'clock */}
            <svg viewBox="0 0 380 380" className="pointer-events-none absolute inset-0 h-full w-full">
              <circle cx={190} cy={190} r={146} fill="none" stroke="#E5E3DC" strokeWidth={1.5} />
              <circle
                cx={190}
                cy={190}
                r={146}
                fill="none"
                stroke={activeAccent}
                strokeWidth={1.2}
                strokeDasharray="6 6"
                strokeOpacity={0.45}
              />
              <circle cx={190} cy={190} r={78} fill="#FFFFFF" stroke="#141413" strokeWidth={1.5} />
              {/* 12 o'clock Focal Marker */}
              <polygon points="190,14 184,4 196,4" fill={activeAccent} />
            </svg>

            {/* Rotating Ring of Chapter Nodes */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              animate={{ rotate: dialRotation }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 110, damping: 18 }
              }
            >
              {visibleChapters.map((ch, idx) => {
                const angleRad = ((idx * stepDeg - 90) * Math.PI) / 180;
                const radiusPct = 38.4; // 146 / 380
                const leftPct = 50 + radiusPct * Math.cos(angleRad);
                const topPct = 50 + radiusPct * Math.sin(angleRad);
                const isSelected = ch.id === activeChapter?.id;
                const chDone = progress.completedChapters.includes(ch.id);
                const chAccent = ISLAND_BY_ID[ch.unitId]?.accent ?? '#1D4ED8';

                return (
                  <motion.button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      if (dragStateRef.current.moved) {
                        dragStateRef.current.moved = false;
                        return;
                      }
                      setActiveChapterId(ch.id);
                    }}
                    aria-label={`Select Chapter ${ch.id}: ${ch.title}`}
                    animate={{ rotate: -dialRotation }}
                    transition={
                      reducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 110, damping: 18 }
                    }
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      x: '-50%',
                      y: '-50%',
                      borderColor: isSelected ? '#141413' : chAccent,
                      backgroundColor: isSelected ? chAccent : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#141413',
                    }}
                    className={`pointer-events-auto absolute flex h-10 w-10 flex-col items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold transition-shadow sm:h-11 sm:w-11 sm:text-xs ${
                      isSelected ? 'z-20 scale-115 shadow-md' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <span>{String(ch.id).padStart(2, '0')}</span>
                    {chDone && (
                      <span
                        className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[#047857] text-[9px] text-white"
                        title="Completed"
                      >
                        ✓
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Center Hub Readout */}
            {activeChapter && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="pointer-events-auto flex w-[118px] flex-col items-center text-center sm:w-[136px]">
                  <span
                    className="font-mono text-[10px] font-semibold uppercase tracking-widest"
                    style={{ color: activeAccent }}
                  >
                    Chapter {String(activeChapter.id).padStart(2, '0')}
                  </span>
                  <div className="font-display mt-0.5 line-clamp-2 text-xs font-semibold leading-tight text-[#141413]">
                    {activeChapter.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterChapter(activeChapter)}
                    style={{ backgroundColor: activeAccent }}
                    className="mt-2 inline-flex min-h-[36px] items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90"
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Chapter Preview Dossier */}
        {activeChapter && (
          <div className="flex min-w-0 flex-col justify-between border border-[#141413] bg-white p-5 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
                  <span
                    className="border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                    style={{ borderColor: activeAccent, color: activeAccent }}
                  >
                    {activeIsland?.name} • {activeIsland?.marksWeight} Marks
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#047857]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Completed ({earnedXp} XP)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#575651]">
                      <Award className="h-3.5 w-3.5" />
                      <span>{earnedXp} XP Earned</span>
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#575651]">
                    NCERT Chapter {activeChapter.id}
                  </div>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#141413]">
                    {activeChapter.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#575651]">
                    {activeChapter.experienceSummary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
                      <BookOpen className="h-3.5 w-3.5" style={{ color: activeAccent }} />
                      <span>Board Notes</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#575651]">Equations, ions &amp; slides</p>
                  </div>
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
                      <PlayCircle className="h-3.5 w-3.5" style={{ color: activeAccent }} />
                      <span>Video &amp; Activities</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#575651]">Real video + step lab</p>
                  </div>
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
                      <FlaskConical className="h-3.5 w-3.5" style={{ color: activeAccent }} />
                      <span>Interactive Lab</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#575651]">{activeChapter.experienceTitle}</p>
                  </div>
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
                      <Gamepad2 className="h-3.5 w-3.5" style={{ color: activeAccent }} />
                      <span>6 Games + PYQs</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#575651]">Crossword, match &amp; sprint</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => onEnterChapter(activeChapter)}
              style={{ backgroundColor: activeAccent }}
              className="mt-5 flex w-full items-center justify-center gap-2 border border-[#141413] px-4 py-3 text-sm font-semibold text-white transition-transform hover:translate-y-[-1px]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Enter Chapter {activeChapter.id} Studio</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Horizontal Chapter Strip */}
      <div className="border border-[#E5E3DC] bg-white p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#575651]">
            Scrollable Quick-Jump Strip
          </span>
          <span className="font-mono text-[10px] text-[#575651]">
            {visibleChapters.length} chapters
          </span>
        </div>
        <div
          ref={stripRef}
          className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2"
        >
          {visibleChapters.map((ch) => {
            const active = ch.id === activeChapter?.id;
            const chAccent = ISLAND_BY_ID[ch.unitId]?.accent ?? '#1D4ED8';
            const done = progress.completedChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                data-ch-card={ch.id}
                onClick={() => setActiveChapterId(ch.id)}
                onDoubleClick={() => onEnterChapter(ch)}
                style={active ? { borderColor: chAccent, backgroundColor: '#FAF9F6' } : undefined}
                className={`w-48 shrink-0 snap-center border p-3 text-left transition-colors ${
                  active ? 'border-2' : 'border-[#E5E3DC] bg-white hover:border-[#141413]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-semibold" style={{ color: chAccent }}>
                    CH {String(ch.id).padStart(2, '0')}
                  </span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />}
                </div>
                <div className="mt-1 line-clamp-2 text-xs font-semibold text-[#141413]">
                  {ch.title}
                </div>
                <div className="mt-1 truncate text-[10px] text-[#575651]">
                  {ch.experienceTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
