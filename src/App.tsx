import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Compass,
  FlaskConical,
  Home,
  LogOut,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { StudentSignInDialog } from './components/auth/StudentSignInDialog';
import { LandingHero } from './components/landing/LandingHero';
import { RewardToast } from './components/motion/EditorialPrimitives';
import { Button } from './components/ui/button';
import { CHAPTER_SUMMARIES } from './data/chaptersIndex';
import { loadChapter } from './data/loadChapter';
import { useAppRoute } from './hooks/useAppRoute';
import { useProgress } from './hooks/useProgress';
import { useStudentSession } from './hooks/useStudentSession';
import type { ChapterMeta, ChapterSummary } from './types/vigyan';

const ChapterOrbitalSelector = lazy(() =>
  import('./components/ChapterOrbitalSelector').then((m) => ({ default: m.ChapterOrbitalSelector })),
);
const PortalHost = lazy(() =>
  import('./components/PortalHost').then((m) => ({ default: m.PortalHost })),
);
const CreatorPortal = lazy(() => import('./components/creator/CreatorPortal'));

export function App() {
  const { route, navigateTo } = useAppRoute();
  const { student, isSyncing, signInStudent, continueAsGuest, signOut } = useStudentSession();
  const {
    progress,
    mergeRemoteProgress,
    markVisited,
    markSlideRead,
    awardCheckpointXp,
    awardChapterXp,
    logActivityAttempt,
    resetProgress,
  } = useProgress(student);

  const [signInOpen, setSignInOpen] = useState(false);
  const [pendingChapterId, setPendingChapterId] = useState<number | null>(null);
  const [loadedChapter, setLoadedChapter] = useState<ChapterMeta | null>(null);
  const [toast, setToast] = useState<{ message: string; xpDelta: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showReward = useCallback((message: string, xpDelta: number) => {
    if (xpDelta <= 0) return;
    setToast({ message, xpDelta });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Load full chapter payload whenever URL routes to #/chapter/:id
  useEffect(() => {
    if (route.page !== 'chapter') return;
    let cancelled = false;
    void loadChapter(route.chapterId).then((chapterData) => {
      if (!cancelled) {
        setLoadedChapter(chapterData);
        markVisited(chapterData.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [route, markVisited]);

  const handleStartLearning = () => {
    if (student) {
      navigateTo({ page: 'atlas' });
    } else {
      setPendingChapterId(null);
      setSignInOpen(true);
    }
  };

  const handlePreviewGuest = () => {
    if (!student) {
      continueAsGuest('Guest Explorer');
    }
    navigateTo({ page: 'atlas' });
  };

  const handleOpenChapter = (chapter: ChapterSummary) => {
    if (!student) {
      setPendingChapterId(chapter.id);
      setSignInOpen(true);
      return;
    }
    navigateTo({ page: 'chapter', chapterId: chapter.id });
  };

  const handleAuthComplete = () => {
    if (pendingChapterId !== null) {
      const targetId = pendingChapterId;
      setPendingChapterId(null);
      navigateTo({ page: 'chapter', chapterId: targetId });
    } else {
      navigateTo({ page: 'atlas' });
    }
  };

  const handleCheckpointAward = (checkpointId: string, xpReward: number) => {
    const already = progress.checkpointsPassedIds.includes(checkpointId);
    awardCheckpointXp(checkpointId, xpReward);
    if (!already && xpReward > 0) {
      showReward('Concept Check Verified', xpReward);
    }
  };

  const handleChapterAward = (chapterId: number, score: number, markComplete = true) => {
    const prevBest = progress.chapterBestScores[chapterId] ?? 0;
    awardChapterXp(chapterId, score, markComplete);
    const delta = Math.max(0, Math.round(score) - prevBest);
    if (delta > 0) {
      showReward(`Chapter ${chapterId} Progress Saved`, delta);
    }
  };

  const featuredChapters = CHAPTER_SUMMARIES.filter((ch) => ch.hasNativeLab || ch.engine === 'playground');
  const activeChapter =
    route.page === 'chapter' && loadedChapter?.id === route.chapterId ? loadedChapter : null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      {route.page === 'landing' ? (
        <LandingHero
          student={student}
          onStartLearning={handleStartLearning}
          onPreviewGuest={handlePreviewGuest}
          onOpenCreator={() => navigateTo({ page: 'creator' })}
          onQuickEnterChapter={handleOpenChapter}
        />
      ) : (
        <>
          {/* Studio & Atlas Top Bar */}
          <header className="border-b border-[#E5E3DC] bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo({ page: 'landing' })}
                  title="Back to Welcome Landing Page"
                  aria-label="Back to Welcome Landing Page"
                  className="hidden h-11 w-11 shrink-0 overflow-hidden border border-[#E5E3DC] bg-[#FAF9F6] hover:border-[#141413] sm:block"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}assets/vigyanlab-logo.png`}
                    alt="VigyanLab 10 emblem"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </button>
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#575651]">
                    <span>CBSE Class 10 Science (2026–27)</span>
                    <span>•</span>
                    <span>5 Units / 13 Chapters</span>
                  </div>
                  <h1 className="text-lg font-semibold tracking-tight text-[#141413] sm:text-xl">
                    VigyanLab 10 — Interactive Science Studio
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigateTo({ page: 'landing' })}>
                  <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Home</span>
                </Button>

                {(!student || student.isGuest) && (
                  <Button variant="ghost" size="sm" onClick={() => navigateTo({ page: 'creator' })}>
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Teacher</span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSignInOpen(true)}
                  title="View student profile or switch account"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={1.5} />
                  <span>{student ? student.name : 'Sign In'}</span>
                </Button>

                {student && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      resetProgress();
                      signOut();
                    }}
                    title="Log out of student session"
                    className="text-[#D9381E] hover:bg-[#D9381E]/10 hover:text-[#D9381E]"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Log Out</span>
                  </Button>
                )}

                <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs">
                  <Award className="h-3.5 w-3.5 text-[#047857]" strokeWidth={1.5} />
                  <span className="font-mono font-semibold tabular-nums">{progress.xp} XP</span>
                  <span className="text-[#E5E3DC]">|</span>
                  <span className="font-mono text-[#575651] tabular-nums">
                    {progress.completedChapters.length}/13
                  </span>
                </div>

                {(progress.xp > 0 || student) && (
                  <button
                    type="button"
                    onClick={() => {
                      resetProgress();
                      signOut();
                    }}
                    title="Reset progress and sign out"
                    aria-label="Reset progress and sign out"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#E5E3DC] bg-white text-[#575651] hover:border-[#141413] hover:text-[#141413]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-6xl min-w-0 px-4 py-6 sm:px-6">
            {route.page === 'creator' ? (
              student && !student.isGuest ? (
                <div className="mx-auto max-w-lg border border-[#141413] bg-white p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#D9381E]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                    <span>Teacher Portal Restricted</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold text-[#141413]">
                    Signed In as Student ({student.name})
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#575651]">
                    While a student session is active, the Teacher Assessment Portal is locked. Return to your chapters or sign out of your student session first if you are a teacher.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => navigateTo({ page: 'atlas' })}>
                      Back to Chapters
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        resetProgress();
                        signOut();
                      }}
                    >
                      Sign Out Student Session
                    </Button>
                  </div>
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="border border-[#E5E3DC] bg-white p-8 text-xs text-[#575651]">
                      Loading Teacher Assessment Portal…
                    </div>
                  }
                >
                  <CreatorPortal
                    localStudent={student}
                    localProgress={progress}
                    onBack={() => navigateTo({ page: 'atlas' })}
                  />
                </Suspense>
              )
            ) : route.page === 'chapter' ? (
              activeChapter ? (
                <Suspense
                  fallback={
                    <div className="border border-[#E5E3DC] bg-white p-8 text-xs text-[#575651]">
                      Opening Chapter Studio…
                    </div>
                  }
                >
                  <PortalHost
                    key={activeChapter.id}
                    chapter={activeChapter}
                    progress={progress}
                    onBack={() => navigateTo({ page: 'atlas' })}
                    onMarkSlideRead={markSlideRead}
                    onAwardCheckpointXp={handleCheckpointAward}
                    onAwardChapterXp={handleChapterAward}
                    onLogAttempt={logActivityAttempt}
                  />
                </Suspense>
              ) : (
                <div className="border border-[#E5E3DC] bg-white p-8 text-xs text-[#575651]">
                  Loading Chapter {route.chapterId} Studio…
                </div>
              )
            ) : (
              <div className="flex min-w-0 flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-[#575651]">
                    <Compass className="h-4 w-4 shrink-0 text-[#D9381E]" strokeWidth={1.5} />
                    <span>
                      <strong className="text-[#141413]">Featured Interactive Labs &amp; Games:</strong>{' '}
                      Launch directly or spin the Circular Chapter Dial below to explore all 13 chapters.
                    </span>
                  </div>
                  <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    {featuredChapters.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleOpenChapter(ch)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 border border-[#141413] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F6]"
                      >
                        <FlaskConical className="h-3 w-3 text-[#D9381E]" strokeWidth={1.5} />
                        <span>
                          Ch. {ch.id}: {ch.experienceTitle}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <Suspense
                  fallback={
                    <div className="border border-[#E5E3DC] bg-white p-8 text-xs text-[#575651]">
                      Loading Interactive Chapter Dial…
                    </div>
                  }
                >
                  <ChapterOrbitalSelector progress={progress} onEnterChapter={handleOpenChapter} />
                </Suspense>
              </div>
            )}
          </main>
        </>
      )}

      <StudentSignInDialog
        open={signInOpen}
        onOpenChange={setSignInOpen}
        student={student}
        isSyncing={isSyncing}
        onSignIn={signInStudent}
        onGuestContinue={continueAsGuest}
        onSignOut={() => {
          resetProgress();
          signOut();
        }}
        onMergeProgress={mergeRemoteProgress}
        onComplete={handleAuthComplete}
      />

      <RewardToast message={toast?.message ?? null} xpDelta={toast?.xpDelta ?? null} />
    </div>
  );
}

export default App;
