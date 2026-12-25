import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  Gamepad2,
  PlayCircle,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getChapterCssVars, getChapterTheme } from '@/data/chapterThemes';
import { ISLAND_BY_ID } from '@/data/chaptersIndex';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ActivityAttemptInput, ChapterMeta, StudioMode, VigyanProgress } from '@/types/vigyan';
import { BoardTrapsCarousel } from './studio/BoardTrapsCarousel';
import { DiagramAtlas } from './studio/DiagramAtlas';
import { GameStage } from './studio/GameStage';
import { LabStage } from './studio/LabStage';
import { PyqPracticeBoard } from './studio/PyqPracticeBoard';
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
  onLogAttempt?: (attempt: ActivityAttemptInput) => void;
}

const STUDIO_MODES: Array<{
  id: StudioMode;
  label: string;
  subtitle: string;
  icon: typeof BookOpen;
}> = [
  { id: 'learn', label: 'Notes & Activities', subtitle: 'Concepts, reactions & walkthroughs', icon: BookOpen },
  { id: 'lab', label: 'Interactive Lab', subtitle: 'Hands-on simulation & builder', icon: FlaskConical },
  { id: 'pyqs', label: 'Board PYQs', subtitle: 'Board Q&A & equations', icon: FileCheck2 },
  { id: 'games', label: 'Games & Quiz', subtitle: 'Puzzles, match-ups & sprints', icon: Gamepad2 },
];

export function PortalHost({
  chapter,
  progress,
  onBack,
  onMarkSlideRead,
  onAwardCheckpointXp,
  onAwardChapterXp,
  onLogAttempt,
}: PortalHostProps) {
  const island = ISLAND_BY_ID[chapter.unitId];
  const theme = getChapterTheme(chapter.id);
  const themeVars = getChapterCssVars(chapter.id);
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<StudioMode>('learn');
  const [learnView, setLearnView] = useState<'slides' | 'activities'>('slides');

  const earnedScore = progress.chapterBestScores[chapter.id] ?? 0;
  const isCompleted = progress.completedChapters.includes(chapter.id);

  return (
    <section
      style={themeVars}
      className="flex min-w-0 max-w-full flex-col gap-5 border border-[#E5E3DC] bg-[var(--ch-paper)] p-4 transition-colors duration-300 sm:p-6"
    >
      {/* Chapter-Themed Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E3DC] bg-[var(--ch-surface)] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>All Chapters</span>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#575651]">
              <span style={{ color: theme.accent }} className="font-semibold">
                Unit {island.roman} ({island.marksWeight} Marks)
              </span>
              <span>/</span>
              <span>Chapter {chapter.id}</span>
              <span>/</span>
              <span>{theme.motifLabel}</span>
            </div>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-[#141413]">
              {chapter.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Pioneers ({chapter.scientists.length})</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Scientific Pioneers — Chapter {chapter.id}</DialogTitle>
                <DialogDescription>
                  Indian and global scientists behind {chapter.title}.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                <ScientistDossier chapterTitle={chapter.title} scientists={chapter.scientists} />
              </div>
            </DialogContent>
          </Dialog>

          <Badge variant={isCompleted ? 'success' : 'default'}>
            {isCompleted && <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}
            <span>Best: {earnedScore} XP</span>
          </Badge>
        </div>
      </div>

      {/* Clear "What do you want to learn?" 4-Mode Switcher */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as StudioMode)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="text-xs font-semibold text-[#575651]">
            Choose what you want to learn in Chapter {chapter.id}:
          </div>

          <TabsList aria-label="Chapter learning modes">
            {STUDIO_MODES.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="relative overflow-hidden"
                  style={
                    active && reducedMotion
                      ? { backgroundColor: theme.accent, borderColor: theme.accent, color: '#FFFFFF' }
                      : active
                        ? { backgroundColor: 'transparent', borderColor: theme.accent, color: '#FFFFFF' }
                        : undefined
                  }
                >
                  {active && !reducedMotion && (
                    <motion.span
                      layoutId={`chapter-tab-${chapter.id}`}
                      transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                      className="pointer-events-none absolute inset-0 z-0"
                      style={{ backgroundColor: theme.accent }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span className="relative z-10">{item.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Panel 1: Notes & Animated Activities */}
        <TabsContent value="learn" className="border border-[#E5E3DC] bg-[var(--ch-surface)] p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={learnView === 'slides' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLearnView('slides')}
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Board Notes &amp; Equations</span>
              </Button>
              <Button
                variant={learnView === 'activities' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLearnView('activities')}
              >
                <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Activities &amp; Video Walkthrough</span>
              </Button>
            </div>

            <span className="text-xs text-[#575651]">
              {chapter.equations.length} Key Equations • {chapter.slides.length} Concept Frames
            </span>
          </div>

          <AnimatePresence mode="wait">
            {learnView === 'slides' ? (
              <motion.div
                key={`slides-${chapter.id}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-6"
              >
                <SlideDeck
                  key={chapter.id}
                  chapter={chapter}
                  accent={theme.accent}
                  progress={progress}
                  onMarkSlideRead={onMarkSlideRead}
                  onAwardCheckpointXp={(id, xp) => {
                    onAwardCheckpointXp(id, xp);
                    onLogAttempt?.({
                      chapterId: chapter.id,
                      moduleType: 'notes',
                      activityKey: id,
                      score: xp,
                      maxScore: xp,
                      attemptsCount: 1,
                      isCorrect: true,
                    });
                  }}
                />
                <DiagramAtlas key={`diag-${chapter.id}`} chapterId={chapter.id} accent={theme.accent} />
              </motion.div>
            ) : (
              <motion.div
                key={`activities-${chapter.id}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <VideoLessonPlayer
                  key={chapter.id}
                  chapterId={chapter.id}
                  lesson={chapter.videoLesson}
                  activities={chapter.activities}
                  accent={theme.accent}
                  progress={progress}
                  onAwardCheckpointXp={(id, xp) => {
                    onAwardCheckpointXp(id, xp);
                    onLogAttempt?.({
                      chapterId: chapter.id,
                      moduleType: 'activity',
                      activityKey: id,
                      score: xp,
                      maxScore: xp,
                      attemptsCount: 1,
                      isCorrect: true,
                    });
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Panel 2: Interactive Lab */}
        <TabsContent value="lab" className="border border-[#E5E3DC] bg-[var(--ch-surface)] p-4 sm:p-6">
          <LabStage
            chapter={chapter}
            accent={theme.accent}
            bestScore={earnedScore}
            onComplete={(score) => {
              onAwardChapterXp(chapter.id, score, true);
              onLogAttempt?.({
                chapterId: chapter.id,
                moduleType: 'lab',
                activityKey: `lab-ch${chapter.id}`,
                score,
                maxScore: 100,
                attemptsCount: 1,
                isCorrect: score > 0,
              });
            }}
            onOpenSlides={() => setMode('learn')}
            onOpenGame={() => setMode('games')}
          />
        </TabsContent>

        {/* Panel 3: Interactive Board PYQs & Formula Reference */}
        <TabsContent value="pyqs" className="border border-[#E5E3DC] bg-[var(--ch-surface)] p-4 sm:p-6">
          <div className="flex flex-col gap-5">
            {chapter.boardTraps && chapter.boardTraps.length > 0 && (
              <BoardTrapsCarousel traps={chapter.boardTraps} accent={theme.accent} />
            )}
            <PyqPracticeBoard
              chapter={chapter}
              accent={theme.accent}
              onAttempt={(pyqId, score, isCorrect, attemptsCount) => {
                if (score > 0) {
                  onAwardCheckpointXp(`pyq:${pyqId}`, score);
                }
                onLogAttempt?.({
                  chapterId: chapter.id,
                  moduleType: 'pyq',
                  activityKey: pyqId,
                  score,
                  maxScore: 45,
                  attemptsCount,
                  isCorrect,
                });
              }}
            />
          </div>
        </TabsContent>

        {/* Panel 4: Games & Competitive Quiz */}
        <TabsContent value="games" className="border border-[#E5E3DC] bg-[var(--ch-surface)] p-4 sm:p-6">
          <GameStage
            chapter={chapter}
            accent={theme.accent}
            onAwardXp={(score) => {
              onAwardChapterXp(chapter.id, score, true);
              onLogAttempt?.({
                chapterId: chapter.id,
                moduleType: 'game',
                activityKey: `game-ch${chapter.id}`,
                score,
                maxScore: 100,
                attemptsCount: 1,
                isCorrect: score > 0,
              });
            }}
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}
