import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ThemeToggle } from './components/ThemeToggle';
import { StudentSignInDialog } from './components/auth/StudentSignInDialog';
import { DiscoveryFooter } from './components/landing/DiscoveryFooter';
import { LandingHero } from './components/landing/LandingHero';
import { RewardToast } from './components/motion/EditorialPrimitives';
import { Button } from './components/ui/button';
import { loadChapter } from './data/loadChapter';
import { useAppRoute } from './hooks/useAppRoute';
import { useProgress } from './hooks/useProgress';
import { useStudentSession } from './hooks/useStudentSession';
import { useTheme } from './hooks/useTheme';
import type { ChapterMeta, ChapterSummary } from './types/vigyan';

const ChapterOrbitalSelector = lazy(() =>
  import('./components/ChapterOrbitalSelector').then((m) => ({ default: m.ChapterOrbitalSelector })),
);
const PortalHost = lazy(() =>
  import('./components/PortalHost').then((m) => ({ default: m.PortalHost })),
);
const CreatorPortal = lazy(() => import('./components/creator/CreatorPortal'));
const CompetitiveMcqSprint = lazy(() =>
  import('./components/studio/CompetitiveMcqSprint').then((m) => ({ default: m.CompetitiveMcqSprint })),
);
const PyqQuestionBank = lazy(() =>
  import('./components/studio/PyqQuestionBank').then((m) => ({ default: m.PyqQuestionBank })),
);
const PrivacyPolicyPage = lazy(() => import('./components/PrivacyPolicyPage'));

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { route, navigateTo } = useAppRoute();
  const { student, isSyncing, signInStudent, continueAsGuest, signOut } = useStudentSession();
  const {
    progress,
    mergeRemoteProgress,
    replaceProgress,
    markVisited,
    markSlideRead,
    markPyqSolved,
    awardCheckpointXp,
    awardChapterXp,
    logActivityAttempt,
    resetProgress,
  } = useProgress(student);

  const [signInOpen, setSignInOpen] = useState(false);
  const [pendingChapterId, setPendingChapterId] = useState<number | null>(null);
  const [loadedChapter, setLoadedChapter] = useState<ChapterMeta | null>(null);
  const [chapterLoadError, setChapterLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; xpDelta: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const syncNavHeight = () => {
      document.documentElement.style.setProperty('--nav-h', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    };
    syncNavHeight();
    const ro = new ResizeObserver(syncNavHeight);
    ro.observe(header);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty('--nav-h');
    };
  }, [route.page, student]);

  const showReward = useCallback((message: string, xpDelta: number) => {
    if (xpDelta <= 0) return;
    setToast({ message, xpDelta });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    if (route.page !== 'chapter') return;
    let cancelled = false;
    void loadChapter(route.chapterId)
      .then((chapterData) => {
        if (!cancelled) {
          setChapterLoadError(null);
          setLoadedChapter(chapterData);
          markVisited(chapterData.id);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setChapterLoadError(`Could not load Chapter ${route.chapterId}. Please refresh or choose another chapter.`);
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

  const activeChapter =
    route.page === 'chapter' && loadedChapter?.id === route.chapterId ? loadedChapter : null;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--journal-bg)] text-[var(--journal-ink)]">
      {route.page === 'landing' ? (
        <LandingHero
          student={student}
          theme={theme}
          onToggleTheme={toggleTheme}
          onStartLearning={handleStartLearning}
          onPreviewGuest={handlePreviewGuest}
          onOpenMcqSprint={() => navigateTo({ page: 'mcq-sprint' })}
          onOpenPyqs={() => navigateTo({ page: 'pyqs' })}
          onOpenCreator={() => navigateTo({ page: 'creator' })}
          onOpenPrivacy={() => navigateTo({ page: 'privacy' })}
          onQuickEnterChapter={handleOpenChapter}
        />
      ) : (
        <>
          {/* Unified Field Journal Top Bar (matches Homepage 100%) */}
          <header
            ref={headerRef}
            className="sticky top-0 z-30 border-b-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-header)]/95 backdrop-blur-xs"
          >
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo({ page: 'landing' })}
                  title="Back to Home"
                  aria-label="Back to Home"
                  className="hidden h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] shadow-[2px_2px_0_var(--journal-shadow)] sm:block"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}assets/vigyanlab-logo.png`}
                    alt="VigyanLab 10 emblem"
                    width={40}
                    height={40}
                    className="h-full w-full object-contain"
                  />
                </button>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
                    CBSE 2026–27 • 13 Chapters
                  </div>
                  <h1 className="text-sm font-extrabold tracking-tight text-[var(--journal-ink)] sm:text-base">
                    VigyanLab 10 — Field Journal
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigateTo({ page: 'landing' })}>
                  <DoodleIcon name="home" size={16} strokeWidth={3.2} />
                  <span className="hidden sm:inline">Home</span>
                </Button>

                <Button
                  variant={route.page === 'atlas' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => navigateTo({ page: 'atlas' })}
                >
                  <DoodleIcon name="library" size={16} strokeWidth={3.2} />
                  <span>Chapters</span>
                </Button>

                <Button
                  variant={route.page === 'mcq-sprint' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => navigateTo({ page: 'mcq-sprint' })}
                >
                  <DoodleIcon name="bolt" size={16} strokeWidth={3.2} className="text-[#B45309]" />
                  <span>MCQ Sprint</span>
                </Button>

                <Button
                  variant={route.page === 'pyqs' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => navigateTo({ page: 'pyqs' })}
                >
                  <DoodleIcon name="file-text" size={16} strokeWidth={3.2} className="text-[#1D4ED8]" />
                  <span>PYQs</span>
                </Button>

                <ThemeToggle theme={theme} onToggle={toggleTheme} />

                {(!student || student.isGuest) && (
                  <Button variant="ghost" size="sm" onClick={() => navigateTo({ page: 'creator' })}>
                    <DoodleIcon name="shield-check" size={16} strokeWidth={3.2} className="text-[#047857]" />
                    <span className="hidden md:inline">Teacher</span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSignInOpen(true)}
                  title="View student profile or switch account"
                >
                  <DoodleIcon name="user" size={16} strokeWidth={3.2} className="text-[#1D4ED8]" />
                  <span className="max-w-[96px] truncate">{student ? student.name : 'Sign In'}</span>
                </Button>

                {student && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resetProgress();
                      signOut();
                    }}
                    title="Log out of student session"
                    className="border-[#D9381E] text-[#D9381E] hover:bg-[#D9381E]/10"
                  >
                    <DoodleIcon name="log-out" size={15} strokeWidth={3.2} />
                    <span className="hidden sm:inline">Log Out</span>
                  </Button>
                )}

                <div className="inline-flex min-h-[36px] items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--marker-green)] px-3 py-1 font-mono text-xs font-bold text-[var(--journal-ink)]">
                  <DoodleIcon name="bookmark" size={15} strokeWidth={3.2} className="text-[#047857]" />
                  <span className="tabular-nums">{progress.xp} XP</span>
                  <span className="opacity-40">|</span>
                  <span className="tabular-nums">{progress.completedChapters.length}/13</span>
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-6 sm:px-6">
            {route.page === 'creator' ? (
              student && !student.isGuest ? (
                <div className="journal-card mx-auto max-w-lg p-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D9381E]">
                    <DoodleIcon name="shield-check" size={18} strokeWidth={3.2} />
                    <span>Teacher Portal Restricted</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-[var(--journal-ink)]">
                    Signed In as Student ({student.name})
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--journal-muted)]">
                    While a student session is active, the Teacher Assessment Portal is locked. Return to your chapters or sign out first.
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
                    <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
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
            ) : route.page === 'privacy' ? (
              <Suspense
                fallback={
                  <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
                    Loading Privacy Policy…
                  </div>
                }
              >
                <PrivacyPolicyPage onBack={() => navigateTo({ page: student ? 'atlas' : 'landing' })} />
              </Suspense>
            ) : route.page === 'mcq-sprint' ? (
              <Suspense
                fallback={
                  <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
                    Loading Competitive MCQ Arena…
                  </div>
                }
              >
                <CompetitiveMcqSprint
                  accent="#D9381E"
                  onAwardXp={(chId, score) => handleChapterAward(chId, score, false)}
                  onLogQuiz={(chId, score, maxScore, isCorrect) =>
                    logActivityAttempt({
                      chapterId: chId,
                      moduleType: 'quiz',
                      activityKey: `mcq-sprint-global-ch${chId}`,
                      score,
                      maxScore,
                      attemptsCount: 1,
                      isCorrect,
                    })
                  }
                />
              </Suspense>
            ) : route.page === 'pyqs' ? (
              <Suspense
                fallback={
                  <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
                    Loading Board &amp; Sample Paper PYQ Bank…
                  </div>
                }
              >
                <PyqQuestionBank
                  accent="#1D4ED8"
                  onToggleSolved={(pyq, solved) => {
                    markPyqSolved(pyq.id, solved);
                    if (solved) {
                      logActivityAttempt({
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
              </Suspense>
            ) : route.page === 'chapter' ? (
              activeChapter ? (
                <Suspense
                  fallback={
                    <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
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
                    onMarkPyqSolved={markPyqSolved}
                    onAwardCheckpointXp={handleCheckpointAward}
                    onAwardChapterXp={handleChapterAward}
                    onLogAttempt={logActivityAttempt}
                  />
                </Suspense>
              ) : chapterLoadError ? (
                <div role="alert" className="journal-card border-[#DC2626] p-6 text-xs font-semibold text-[#DC2626]">
                  {chapterLoadError}
                </div>
              ) : (
                <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
                  Loading Chapter {route.chapterId} Studio…
                </div>
              )
            ) : (
              <Suspense
                fallback={
                  <div className="journal-card p-8 text-xs text-[var(--journal-muted)]">
                    Loading Chapter Picker…
                  </div>
                }
              >
                <ChapterOrbitalSelector progress={progress} onEnterChapter={handleOpenChapter} />
              </Suspense>
            )}
          </main>

          {/* Same cohesive Museum-of-Discovery Footer on EVERY route! */}
          <DiscoveryFooter
            showTeacherLink={!student || student.isGuest}
            onStartLearning={handleStartLearning}
            onOpenAtlas={() => navigateTo({ page: 'atlas' })}
            onOpenMcqSprint={() => navigateTo({ page: 'mcq-sprint' })}
            onOpenPyqs={() => navigateTo({ page: 'pyqs' })}
            onOpenCreator={() => navigateTo({ page: 'creator' })}
            onOpenPrivacy={() => navigateTo({ page: 'privacy' })}
            onQuickEnterChapter={handleOpenChapter}
          />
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
        onReplaceProgress={replaceProgress}
        onOpenPrivacy={() => navigateTo({ page: 'privacy' })}
        onComplete={handleAuthComplete}
      />

      <RewardToast message={toast?.message ?? null} xpDelta={toast?.xpDelta ?? null} />
    </div>
  );
}

export default App;
