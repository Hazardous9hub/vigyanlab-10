import { Suspense, lazy, useState } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';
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
      {/* Uniform Instrument Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
            <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{hasAnyLab ? 'Live 2D Animated Experiment' : 'Experiment Blueprint'}</span>
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[#141413]">{chapter.experienceTitle}</div>
          <p className="text-xs text-[#575651]">{chapter.experienceSummary}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-[11px] tabular-nums text-[#141413]">
            Best: {bestScore} XP
          </span>
          {hasAnyLab && (
            <button
              type="button"
              onClick={() => setResetKey((k) => k + 1)}
              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Reset Lab</span>
            </button>
          )}
        </div>
      </div>

      {hasAnyLab ? (
        <Suspense
          fallback={
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-8 text-xs text-[#575651]">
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
      ) : (
        <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-6">
          <h3 className="text-base font-semibold text-[#141413]">
            {chapter.experienceTitle} — Interactive Blueprint
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-[#575651]">{chapter.experienceSummary}</p>
          <p className="mt-3 text-xs text-[#575651]">
            Live interactive native experiments are currently active for Chapters 1, 2, 4, 8, 9, 11, and 13. Data-driven interactive labs for Chapters 3, 5, 6, 7, 10, and 12 expand in Phase 4—meanwhile use the Concept Slides, Activity Stepper, and Video Checkpoints above to earn XP.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenSlides}
              className="border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-medium text-[#FAF9F6]"
            >
              Study Concept Slides
            </button>
            <button
              type="button"
              onClick={onOpenGame}
              className="border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              Launch Chapter Puzzle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
