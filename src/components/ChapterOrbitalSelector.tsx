import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BoilFilter, DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CHAPTER_SUMMARIES, ISLANDS, ISLAND_BY_ID } from '../data/chaptersIndex';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { BoardSection, ChapterSummary, UnitId, VigyanProgress } from '../types/vigyan';

interface ChapterOrbitalSelectorProps {
  progress: VigyanProgress;
  onEnterChapter: (chapter: ChapterSummary) => void;
}

type SectionFilter = 'all' | BoardSection;
type BrowseLayout = 'stack' | 'horizontal';

const SECTION_FILTERS: Array<{ id: SectionFilter; label: string; accent?: string }> = [
  { id: 'all', label: 'All 13 (80M)' },
  { id: 'Chemistry', label: 'Chemistry (25M)', accent: '#1D4ED8' },
  { id: 'Biology', label: 'Biology (30M)', accent: '#047857' },
  { id: 'Physics', label: 'Physics (25M)', accent: '#D9381E' },
];

const UNIT_DOODLE: Record<UnitId, 'flask' | 'leaf' | 'eye' | 'bolt' | 'globe'> = {
  chemistry: 'flask',
  biology: 'leaf',
  optics: 'eye',
  electromagnetics: 'bolt',
  environment: 'globe',
};

/**
 * Field Journal Chapter Picker — replaces the old Circular Dial & Featured Labs wall.
 * Students switch effortlessly between Layered Sticky Scroll Stack and Horizontal Scroll Shelf.
 */
export function ChapterOrbitalSelector({ progress, onEnterChapter }: ChapterOrbitalSelectorProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [layout, setLayout] = useState<BrowseLayout>('stack');
  const railRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const boilRef = reducedMotion ? undefined : 'atlas-boil';

  const visibleIslands = useMemo(() => {
    if (sectionFilter === 'all') return ISLANDS;
    return ISLANDS.filter((i) => i.boardSection === sectionFilter);
  }, [sectionFilter]);

  const visibleChapters = useMemo(() => {
    if (sectionFilter === 'all') return CHAPTER_SUMMARIES;
    return CHAPTER_SUMMARIES.filter((ch) => ISLAND_BY_ID[ch.unitId]?.boardSection === sectionFilter);
  }, [sectionFilter]);

  const scrollRail = (dx: number) => {
    railRef.current?.scrollBy({ left: dx, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <BoilFilter id="atlas-boil" amplitude={1.5} duration="0.5s" frequency={0.04} frames={3} />

      {/* Clean Field Journal Filter & Layout Switcher */}
      <div className="journal-card flex flex-wrap items-center justify-between gap-4 bg-[var(--journal-header)] p-4 sm:p-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
            <DoodleIcon name="library" size={18} strokeWidth={3.2} boilId={boilRef} className="text-[#1D4ED8]" />
            <span>Class 10 Science Chapters</span>
          </div>
          <h2 className="mt-0.5 text-lg font-extrabold text-[var(--journal-ink)]">
            Pick a Chapter to Open Your <span className="marker-amber">Field Journal</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Unit Filter Pills */}
          <div
            className="flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="group"
            aria-label="Filter chapters by science unit"
          >
            {SECTION_FILTERS.map((f) => {
              const active = sectionFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSectionFilter(f.id)}
                  className="relative shrink-0 rounded-full border-2 border-[var(--journal-ink)] px-3 py-1.5 text-xs font-bold transition-colors"
                  style={
                    active
                      ? { backgroundColor: f.accent ?? 'var(--journal-ink)', color: '#FFFFFF' }
                      : { backgroundColor: 'var(--journal-surface)', color: 'var(--journal-ink)' }
                  }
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

          {/* Layout Toggle: Layered Scroll vs Horizontal Shelf */}
          <div className="flex gap-1 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] p-0.5">
            <button
              type="button"
              aria-pressed={layout === 'stack'}
              onClick={() => setLayout('stack')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                layout === 'stack'
                  ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                  : 'text-[var(--journal-ink)]'
              }`}
            >
              Layered Scroll
            </button>
            <button
              type="button"
              aria-pressed={layout === 'horizontal'}
              onClick={() => setLayout('horizontal')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                layout === 'horizontal'
                  ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                  : 'text-[var(--journal-ink)]'
              }`}
            >
              Horizontal Shelf
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Layered Sticky Scroll Stack (Unit-by-Unit) */}
      {layout === 'stack' ? (
        <div className="journal-lined flex flex-col gap-5 rounded-2xl border-2 border-dashed border-[var(--journal-border)] p-4 sm:p-5">
          {visibleIslands.map((island, idx) => {
            const unitChapters = CHAPTER_SUMMARIES.filter((ch) => ch.unitId === island.id);
            const doodleName = UNIT_DOODLE[island.id];
            return (
              <motion.section
                key={island.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.36, delay: Math.min(idx * 0.05, 0.2), ease: [0.16, 1, 0.3, 1] }}
                style={{ top: `calc(var(--nav-h, 72px) + ${12 + idx * 14}px)`, borderLeftWidth: '6px', borderLeftColor: island.accent }}
                className="journal-card p-5 lg:sticky"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: island.accent }}
                    >
                      <DoodleIcon name={doodleName} size={20} strokeWidth={3.2} boilId={boilRef} className="text-white" />
                    </span>
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: island.accent }}>
                        Unit {island.roman} • {island.boardSection}
                      </div>
                      <h3 className="text-base font-extrabold text-[var(--journal-ink)]">{island.name}</h3>
                    </div>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: island.accent }}
                  >
                    {island.marksWeight} Marks • {unitChapters.length} Ch.
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {unitChapters.map((ch) => {
                    const done = progress.completedChapters.includes(ch.id);
                    const xp = progress.chapterBestScores[ch.id] ?? 0;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => onEnterChapter(ch)}
                        className="group flex flex-col justify-between gap-2 rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-solid hover:border-[var(--journal-ink)] hover:bg-[var(--journal-surface)]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-white"
                              style={{ backgroundColor: island.accent }}
                            >
                              CH {String(ch.id).padStart(2, '0')}
                            </span>
                            {done ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-green)] px-2 py-0.5 font-mono text-[10px] font-bold text-[#065F46]">
                                <DoodleIcon name="check" size={12} strokeWidth={3.5} /> Done ({xp} XP)
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] font-semibold text-[var(--journal-muted)]">
                                {xp} XP
                              </span>
                            )}
                          </div>
                          <div className="mt-2 text-sm font-extrabold leading-snug text-[var(--journal-ink)]">
                            {ch.title}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--journal-muted)]">
                            Notes, experiments, 1-min MCQ sprint, PYQs &amp; {ch.experienceTitle}.
                          </p>
                        </div>

                        <div
                          className="inline-flex items-center gap-1 text-xs font-extrabold group-hover:underline"
                          style={{ color: island.accent }}
                        >
                          <span>Open Chapter Studio</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      ) : (
        /* Mode 2: Horizontal Snap-Scroll Shelf */
        <div className="journal-lined rounded-2xl border-2 border-dashed border-[var(--journal-border)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--journal-muted)]">
              Swipe or scroll horizontally across {visibleChapters.length} chapters
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Scroll chapters left"
                onClick={() => scrollRail(-320)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll chapters right"
                onClick={() => scrollRail(320)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={railRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
          >
            {visibleChapters.map((ch) => {
              const island = ISLAND_BY_ID[ch.unitId];
              const accent = island?.accent ?? '#1D4ED8';
              const done = progress.completedChapters.includes(ch.id);
              const xp = progress.chapterBestScores[ch.id] ?? 0;
              return (
                <article
                  key={ch.id}
                  className="journal-card flex w-[270px] shrink-0 snap-center flex-col justify-between gap-4 p-5 sm:w-[295px]"
                  style={{ borderTopWidth: '6px', borderTopColor: accent }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white"
                        style={{ backgroundColor: accent }}
                      >
                        <DoodleIcon name={UNIT_DOODLE[ch.unitId]} size={14} strokeWidth={3.2} className="text-white" />
                        <span>CH {String(ch.id).padStart(2, '0')}</span>
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[var(--journal-muted)]">
                        {done ? `Done • ${xp} XP` : `${island?.marksWeight ?? 0}M Unit`}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-extrabold leading-snug text-[var(--journal-ink)]">
                      {ch.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--journal-muted)]">
                      {ch.experienceSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEnterChapter(ch)}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] px-4 text-xs font-extrabold text-white shadow-[2px_2px_0_var(--journal-shadow)] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
                    style={{ backgroundColor: accent }}
                  >
                    <span>Open Chapter {ch.id}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
