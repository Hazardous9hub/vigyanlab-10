import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FlaskConical,
  Gamepad2,
  PlayCircle,
  Users,
} from 'lucide-react';
import { ISLAND_BY_ID } from '../data/curriculum';
import type { ChapterMeta, StudioTab, VigyanProgress } from '../types/vigyan';
import { GameStage } from './studio/GameStage';
import { LabStage } from './studio/LabStage';
import { ScientistDossier } from './studio/ScientistDossier';
import { SlideDeck } from './studio/SlideDeck';
import { VideoLessonPlayer } from './studio/VideoLessonPlayer';

interface PortalHostProps {
  chapter: ChapterMeta;
  progress: VigyanProgress;
  onBack: () => void;
  onMarkSlideRead: (slideId: string) => void;
  onAwardCheckpointXp: (checkpointId: string, xpReward: number) => void;
  onAwardChapterXp: (chapterId: number, score: number, complete?: boolean) => void;
}

const TABS: Array<{ id: StudioTab; label: string; icon: typeof BookOpen }> = [
  { id: 'slides', label: 'SLIDES', icon: BookOpen },
  { id: 'experiment', label: 'EXPERIMENT', icon: FlaskConical },
  { id: 'game', label: 'PUZZLE / GAME', icon: Gamepad2 },
  { id: 'video', label: 'VIDEO', icon: PlayCircle },
  { id: 'scientists', label: 'SCIENTISTS', icon: Users },
];

export function PortalHost({
  chapter,
  progress,
  onBack,
  onMarkSlideRead,
  onAwardCheckpointXp,
  onAwardChapterXp,
}: PortalHostProps) {
  const island = ISLAND_BY_ID[chapter.unitId];
  const initialTab: StudioTab = chapter.hasNativeLab
    ? 'experiment'
    : chapter.engine === 'playground'
      ? 'game'
      : 'slides';
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);

  const earnedScore = progress.chapterBestScores[chapter.id] ?? 0;
  const isCompleted = progress.completedChapters.includes(chapter.id);

  return (
    <section className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E3DC] bg-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="mt-0.5 inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>2D Atlas</span>
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#575651]">
              <span style={{ color: island.accent }}>
                Unit {island.roman} • {island.boardSection} ({island.marksWeight}M)
              </span>
              <span>/</span>
              <span>Chapter {chapter.id}</span>
            </div>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-[#141413]">
              {chapter.title}
            </h2>
          </div>
        </div>

        <div className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs text-[#141413] tabular-nums">
          Best: {earnedScore} XP {isCompleted ? '• Completed' : ''}
        </div>
      </div>

      {/* Responsive 5-Tab Studio Bar (horizontally scrollable on 390px mobile) */}
      <div
        role="tablist"
        aria-label="5-Tab Chapter Studio"
        className="flex min-w-0 max-w-full gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 border px-4 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                active
                  ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                  : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Studio Panel */}
      <div className="min-w-0 max-w-full border border-[#E5E3DC] bg-white p-4 sm:p-6">
        {activeTab === 'slides' && (
          <SlideDeck
            chapter={chapter}
            accent={island.accent}
            progress={progress}
            onMarkSlideRead={onMarkSlideRead}
            onAwardCheckpointXp={onAwardCheckpointXp}
          />
        )}

        {activeTab === 'experiment' && (
          <LabStage
            chapter={chapter}
            accent={island.accent}
            bestScore={earnedScore}
            onComplete={(score) => onAwardChapterXp(chapter.id, score, true)}
            onOpenSlides={() => setActiveTab('slides')}
            onOpenGame={() => setActiveTab('game')}
          />
        )}

        {activeTab === 'game' && (
          <GameStage
            chapter={chapter}
            accent={island.accent}
            onAwardXp={(score) => onAwardChapterXp(chapter.id, score, true)}
          />
        )}

        {activeTab === 'video' && (
          <VideoLessonPlayer
            lesson={chapter.videoLesson}
            accent={island.accent}
            progress={progress}
            onAwardCheckpointXp={onAwardCheckpointXp}
          />
        )}

        {activeTab === 'scientists' && (
          <ScientistDossier chapterTitle={chapter.title} scientists={chapter.scientists} />
        )}
      </div>
    </section>
  );
}
