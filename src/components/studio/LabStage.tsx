import { Suspense, lazy, useState } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import type { ChapterMeta } from '../../types/vigyan';

export interface LabComponentProps {
  onComplete: (score: number) => void;
}

const LazyParametricLab = lazy(() => import('../../chapters/shared/ParametricLab'));
const PARAMETRIC_CHAPTER_IDS = new Set([5, 6, 7, 10, 12]);

const LAB_REGISTRY: Partial<Record<number, LazyExoticComponent<ComponentType<LabComponentProps>>>> = {
  1: lazy(() => import('../../chapters/ch01-chemical-reactions/Ch01ConservationScale')),
  2: lazy(() => import('../../chapters/ch02-acids-bases-salts/Ch02PhTitrationLab')),
  3: lazy(() => import('../../chapters/ch03-metals-nonmetals/Ch03MetalsArenaLab')),
  4: lazy(() => import('../../chapters/ch04-carbon-compounds/Ch04CarbonBuilder')),
  8: lazy(() => import('../../chapters/ch08-heredity/Ch08MendelPunnettLab')),
  9: lazy(() => import('../../chapters/ch09-light-reflection-refraction/Ch09OpticalBench')),
  11: lazy(() => import('../../chapters/ch11-electricity/Ch11OhmCircuitLab')),
  13: lazy(() => import('../../chapters/ch13-our-environment/Ch13EcosystemBuilder')),
};

interface LabStageProps {
  chapter: ChapterMeta;
  accent: string;
  bestScore: number;
  onComplete: (score: number) => void;
  onOpenSlides: () => void;
  onOpenGame: () => void;
}

export function LabStage({
  chapter,
  accent,
  bestScore,
  onComplete,
  onOpenSlides,
  onOpenGame,
}: LabStageProps) {
  const [resetKey, setResetKey] = useState(0);
  const LabComponent = LAB_REGISTRY[chapter.id];
  const isParametric = !LabComponent && PARAMETRIC_CHAPTER_IDS.has(chapter.id);
  const hasAnyLab = Boolean(LabComponent) || isParametric;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-header)] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: accent }}>
            <DoodleIcon name="flask" size={16} strokeWidth={3.2} />
            <span>{hasAnyLab ? 'Live 2D Animated Lab' : 'Experiment Blueprint'}</span>
          </div>
          <div className="mt-0.5 text-sm font-extrabold text-[var(--journal-ink)]">{chapter.experienceTitle}</div>
          <p className="text-xs text-[var(--journal-muted)]">{chapter.experienceSummary}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] px-3 py-1 font-mono text-[11px] font-bold tabular-nums text-[var(--journal-ink)]">
            Best: {bestScore} XP
          </span>
          {hasAnyLab && (
            <button
              type="button"
              onClick={() => setResetKey((k) => k + 1)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
            >
              <DoodleIcon name="refresh-cw" size={15} strokeWidth={3.2} />
              <span>Reset Lab</span>
            </button>
          )}
        </div>
      </div>

      {hasAnyLab ? (
        <div className="min-w-0 overflow-x-auto rounded-2xl border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] p-2 sm:p-3">
          <Suspense
            fallback={
              <div className="p-8 text-xs font-medium text-[var(--journal-muted)]">
                Loading interactive experiment…
              </div>
            }
          >
            {LabComponent ? (
              <LabComponent key={`${chapter.id}-${resetKey}`} onComplete={onComplete} />
            ) : (
              <LazyParametricLab
                key={`${chapter.id}-${resetKey}`}
                chapterId={chapter.id}
                onComplete={onComplete}
              />
            )}
          </Suspense>
        </div>
      ) : (
        <div className="journal-card p-6">
          <h3 className="text-base font-extrabold text-[var(--journal-ink)]">
            {chapter.experienceTitle}
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--journal-muted)]">{chapter.experienceSummary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenSlides}
              className="rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-ink)] px-4 py-2 text-xs font-bold text-[var(--journal-paper)]"
            >
              Study Notes &amp; Activities
            </button>
            <button
              type="button"
              onClick={onOpenGame}
              className="rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-4 py-2 text-xs font-bold text-[var(--journal-ink)]"
            >
              Launch Chapter Games
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
