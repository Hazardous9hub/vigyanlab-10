import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowLeft } from 'lucide-react';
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
import { loadExtractedNotes } from '@/data/extracted';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type {
  ActivityAttemptInput,
  ChapterMeta,
  ExtractedChapterPayload,
  StudioMode,
  VigyanProgress,
} from '@/types/vigyan';
import { BoardTrapsCarousel } from './studio/BoardTrapsCarousel';
import { ChapterFeedbackBar } from './studio/ChapterFeedbackBar';
import { CompetitiveMcqSprint } from './studio/CompetitiveMcqSprint';
import { ExperimentsDesk } from './studio/ExperimentsDesk';
import { GameStage } from './studio/GameStage';
import { InteractiveNotesPane } from './studio/InteractiveNotesPane';
import { LabStage } from './studio/LabStage';
import { PyqQuestionBank } from './studio/PyqQuestionBank';
import { ScientistDossier } from './studio/ScientistDossier';

interface PortalHostProps {
  chapter: ChapterMeta;
  progress: VigyanProgress;
  onBack: () => void;
  onMarkSlideRead: (slideId: string) => void;
  onMarkPyqSolved?: (pyqId: string, solved: boolean) => void;
  onAwardCheckpointXp: (checkpointId: string, xpReward: number) => void;
  onAwardChapterXp: (chapterId: number, score: number, complete?: boolean) => void;
  onLogAttempt?: (attempt: ActivityAttemptInput) => void;
}

const STUDIO_MODES: Array<{
  id: StudioMode;
  label: string;
  doodle: 'notebook' | 'bolt' | 'file-text' | 'flask' | 'gamepad';
}> = [
  { id: 'learn', label: 'Notes & Experiments', doodle: 'notebook' },
  { id: 'mcq', label: 'MCQ Sprint', doodle: 'bolt' },
  { id: 'pyqs', label: 'PYQs (1M–5M)', doodle: 'file-text' },
  { id: 'lab', label: 'Interactive Lab', doodle: 'flask' },
  { id: 'games', label: 'Games', doodle: 'gamepad' },
];

export function PortalHost({
  chapter,
  progress,
  onBack,
  onMarkSlideRead,
  onMarkPyqSolved,
  onAwardChapterXp,
  onLogAttempt,
}: PortalHostProps) {
  const island = ISLAND_BY_ID[chapter.unitId];
  const theme = getChapterTheme(chapter.id);
  const themeVars = getChapterCssVars(chapter.id);
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<StudioMode>('learn');
  const [mobilePane, setMobilePane] = useState<'notes' | 'experiments'>('notes');
  const [experimentsExpanded, setExperimentsExpanded] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedChapterPayload | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const expRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    void loadExtractedNotes(chapter.id)
      .then((payload) => {
        if (!cancelled) {
          setNotesError(null);
          setExtracted(payload);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotesError(`Could not load extracted notes for Chapter ${chapter.id}. Please refresh to try again.`);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [chapter.id]);

  const activeExtracted = extracted?.chapterId === chapter.id ? extracted : null;

  const earnedScore = progress.chapterBestScores[chapter.id] ?? 0;
  const isCompleted = progress.completedChapters.includes(chapter.id);

  const handleJumpToExperiments = () => {
    setMobilePane('experiments');
    expRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      style={themeVars}
      className="flex min-w-0 max-w-full flex-col gap-5 rounded-2xl border-2 border-[var(--journal-ink)] bg-[var(--journal-paper)] p-4 shadow-[4px_4px_0_var(--journal-shadow)] transition-colors duration-300 sm:p-6"
    >
      {/* Chapter Field Journal Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-header)] p-4">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" onClick={onBack} className="rounded-full">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>All Chapters</span>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--journal-muted)]">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: theme.accent }}
              >
                Chapter {chapter.id}
              </span>
              <span>
                Unit {island.roman} ({island.marksWeight} Marks)
              </span>
              <span>•</span>
              <span>{theme.motifLabel}</span>
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--journal-ink)]">
              {chapter.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <DoodleIcon name="users" size={16} strokeWidth={3.2} />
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
            {isCompleted && <DoodleIcon name="check" size={13} strokeWidth={3.5} />}
            <span>Best: {earnedScore} XP</span>
          </Badge>
        </div>
      </div>

      {/* 5-Tab Studio Switcher (4 Core Pillars + Existing Labs & Games) */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as StudioMode)} className="flex flex-col gap-4">
        <TabsList aria-label="Chapter learning modes" className="no-print flex-nowrap gap-2 overflow-x-auto pb-1">
          {STUDIO_MODES.map((item) => {
            const active = mode === item.id;
            return (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="relative overflow-hidden rounded-full border-2 border-[var(--journal-ink)] px-4"
                style={
                  active && reducedMotion
                    ? { backgroundColor: theme.accent, borderColor: theme.accent, color: '#FFFFFF' }
                    : active
                      ? { backgroundColor: 'transparent', borderColor: theme.accent, color: '#FFFFFF' }
                      : { backgroundColor: 'var(--journal-surface)', color: 'var(--journal-ink)' }
                }
              >
                {active && !reducedMotion && (
                  <motion.span
                    layoutId={`chapter-tab-${chapter.id}`}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                    className="pointer-events-none absolute inset-0 z-0 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                )}
                <DoodleIcon name={item.doodle} size={17} strokeWidth={3.2} className="relative z-10 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Pillar 1 & 2: Side-by-Side Notes & Experiments Split Desk */}
        <TabsContent value="learn" className="flex flex-col gap-4">
          {/* Mobile Notes <-> Experiments Segmented Toggle */}
          <div className="flex gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePane('notes')}
              className={`min-h-[42px] flex-1 rounded-full border-2 border-[var(--journal-ink)] text-xs font-bold ${
                mobilePane === 'notes' ? 'text-white' : 'bg-[var(--journal-surface)] text-[var(--journal-ink)]'
              }`}
              style={mobilePane === 'notes' ? { backgroundColor: theme.accent } : undefined}
            >
              Notes ({activeExtracted?.notes.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('experiments')}
              className={`min-h-[42px] flex-1 rounded-full border-2 border-[var(--journal-ink)] text-xs font-bold ${
                mobilePane === 'experiments' ? 'text-white' : 'bg-[var(--journal-surface)] text-[var(--journal-ink)]'
              }`}
              style={mobilePane === 'experiments' ? { backgroundColor: theme.accent } : undefined}
            >
              Experiments ({(activeExtracted?.pdfExperiments.length ?? 0) + (chapter.activities?.length ?? 0)})
            </button>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Sequential Field Journal Notes */}
            <div
              className={`min-w-0 ${
                mobilePane === 'experiments' ? 'hidden lg:block' : 'block'
              } ${experimentsExpanded ? 'lg:hidden' : 'lg:col-span-7'}`}
            >
              {activeExtracted ? (
                <InteractiveNotesPane
                  chapter={chapter}
                  notes={activeExtracted.notes}
                  accent={theme.accent}
                  progress={progress}
                  onMarkNoteRead={(noteId) => {
                    const already = progress.slidesReadIds.includes(noteId);
                    onMarkSlideRead(noteId);
                    if (!already) {
                      onLogAttempt?.({
                        chapterId: chapter.id,
                        moduleType: 'notes',
                        activityKey: noteId,
                        score: 1,
                        maxScore: 1,
                        attemptsCount: 1,
                        isCorrect: true,
                      });
                    }
                  }}
                  onJumpToExperiments={handleJumpToExperiments}
                />
              ) : notesError ? (
                <div role="alert" className="journal-card border-[#DC2626] p-6 text-xs font-semibold text-[#DC2626]">
                  {notesError}
                </div>
              ) : (
                <div className="journal-card p-6 text-xs text-[var(--journal-muted)]">
                  Opening Chapter {chapter.id} field notes…
                </div>
              )}
            </div>

            {/* Experiments & Activities right beside Notes */}
            <div
              ref={expRef}
              className={`min-w-0 max-w-full lg:sticky lg:top-[calc(var(--nav-h,72px)+12px)] ${
                mobilePane === 'notes' ? 'hidden lg:block' : 'block'
              } ${experimentsExpanded ? 'lg:col-span-12' : 'lg:col-span-5'}`}
            >
              <ExperimentsDesk
                chapter={chapter}
                pdfExperiments={activeExtracted?.pdfExperiments ?? []}
                accent={theme.accent}
                expanded={experimentsExpanded}
                onToggleExpand={() => setExperimentsExpanded((p) => !p)}
                onLogActivity={(activityKey) =>
                  onLogAttempt?.({
                    chapterId: chapter.id,
                    moduleType: 'activity',
                    activityKey,
                    score: 1,
                    maxScore: 1,
                    attemptsCount: 1,
                    isCorrect: true,
                  })
                }
              />
            </div>
          </div>
        </TabsContent>

        {/* Pillar 3: 1-Minute Competitive MCQ Sprint */}
        <TabsContent value="mcq">
          <CompetitiveMcqSprint
            chapterId={chapter.id}
            accent={theme.accent}
            onAwardXp={(chId, score) => onAwardChapterXp(chId, score, true)}
            onLogQuiz={(chId, score, maxScore, isCorrect) =>
              onLogAttempt?.({
                chapterId: chId,
                moduleType: 'quiz',
                activityKey: `mcq-sprint-ch${chId}`,
                score,
                maxScore,
                attemptsCount: 1,
                isCorrect,
              })
            }
          />
        </TabsContent>

        {/* Pillar 4: Questions-Only PYQs (1M-5M) + Hidden Optional Hint */}
        <TabsContent value="pyqs" className="flex flex-col gap-5">
          <PyqQuestionBank
            chapterId={chapter.id}
            accent={theme.accent}
            onToggleSolved={(pyq, solved) => {
              onMarkPyqSolved?.(pyq.id, solved);
              if (solved) {
                onLogAttempt?.({
                  chapterId: pyq.chapterId,
                  moduleType: 'pyq',
                  activityKey: pyq.id,
                  score: pyq.marks,
                  maxScore: pyq.marks,
                  attemptsCount: 1,
                  isCorrect: true,
                });
              }
            }}
          />
          {chapter.boardTraps && chapter.boardTraps.length > 0 && (
            <div className="no-print">
              <BoardTrapsCarousel traps={chapter.boardTraps} accent={theme.accent} />
            </div>
          )}
        </TabsContent>

        {/* Preserved Existing Interactive Lab */}
        <TabsContent value="lab" className="legacy-journal-scope journal-card p-4 sm:p-6">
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

        {/* Preserved Existing Games */}
        <TabsContent value="games" className="legacy-journal-scope journal-card p-4 sm:p-6">
          <GameStage
            chapter={chapter}
            accent={theme.accent}
            onAwardXp={(score, gameKey) => {
              onAwardChapterXp(chapter.id, score, true);
              onLogAttempt?.({
                chapterId: chapter.id,
                moduleType: 'game',
                activityKey: `game-ch${chapter.id}-${gameKey ?? 'play'}`,
                score,
                maxScore: 100,
                attemptsCount: 1,
                isCorrect: score > 0,
              });
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Relocated from homepage: Chapter Clarity Star Rating & Sakuga XP Feedback */}
      <ChapterFeedbackBar
        chapterId={chapter.id}
        accent={theme.accent}
        currentBestScore={earnedScore}
        onBonusXp={(xp) => onAwardChapterXp(chapter.id, Math.max(earnedScore, xp), false)}
        onSubmitRating={(stars) =>
          onLogAttempt?.({
            chapterId: chapter.id,
            moduleType: 'feedback',
            activityKey: `clarity-rating-ch${chapter.id}`,
            score: stars,
            maxScore: 5,
            attemptsCount: 1,
            isCorrect: stars >= 3,
          })
        }
      />
    </section>
  );
}
