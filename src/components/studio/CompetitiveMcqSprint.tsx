import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import {
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHAPTER_SUMMARIES } from '@/data/chaptersIndex';
import { loadSampleMcqs } from '@/data/extracted';
import { loadChapter } from '@/data/loadChapter';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatChemicalText } from '@/lib/formatChemicalMath';
import { soundFX } from '@/lib/sound';
import { supabase } from '@/lib/supabase';
import type { CompetitiveMcqItem } from '@/types/vigyan';
import { RichTextWithMath } from '../KatexFormula';
import { DoodleMarginCue } from './DoodleMarginCue';

type TimerMode = 'per-question' | 'total-sprint';
type SourceMode = 'verified' | 'board-pdf';

interface SprintQuestion {
  id: string;
  chapterId: number;
  sourceLabel: string;
  questionType: 'standard' | 'assertion-reason' | 'case-mcq';
  question: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
}

interface LeaderboardRow {
  student_name: string;
  xp: number;
  completed_count: number;
}

interface CompetitiveMcqSprintProps {
  /** Omit to run All-Chapters global arena. */
  chapterId?: number;
  accent?: string;
  onAwardXp: (chapterId: number, score: number) => void;
  onLogQuiz?: (chapterId: number, score: number, maxScore: number, isCorrect: boolean) => void;
}

export function CompetitiveMcqSprint({
  chapterId,
  accent = '#1D4ED8',
  onAwardXp,
  onLogQuiz,
}: CompetitiveMcqSprintProps) {
  const reducedMotion = useReducedMotion();
  const [sourceMode, setSourceMode] = useState<SourceMode>('board-pdf');
  const [timerMode, setTimerMode] = useState<TimerMode>('per-question');
  const [soundOn, setSoundOn] = useState(true);
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<number | 'all'>(chapterId ?? 'all');

  const [pdfPool, setPdfPool] = useState<CompetitiveMcqItem[]>([]);
  const [verifiedPool, setVerifiedPool] = useState<SprintQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredIds, setAnsweredIds] = useState<Array<{ q: SprintQuestion; picked: number; timedOut?: boolean }>>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const advanceTimerRef = useRef<number | null>(null);
  const timeoutHandledRef = useRef(false);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  useEffect(() => {
    let cancelled = false;
    const targetIds = chapterId ? [chapterId] : CHAPTER_SUMMARIES.map((c) => c.id);

    void Promise.all([
      loadSampleMcqs(),
      Promise.all(targetIds.map((id) => loadChapter(id))),
    ])
      .then(([mcqs, chapters]) => {
        if (cancelled) return;
        setPdfPool(mcqs);

        const vList: SprintQuestion[] = [];
        for (const ch of chapters) {
          for (const p of ch.pyqs ?? []) {
            if (p.options && p.options.length >= 4 && p.correctIndex !== undefined) {
              vList.push({
                id: `v-${p.id}`,
                chapterId: ch.id,
                sourceLabel: `Verified NCERT • ${p.year}`,
                questionType: p.question.toLowerCase().includes('assertion') ? 'assertion-reason' : 'standard',
                question: p.question,
                options: p.options.slice(0, 4),
                correctIndex: p.correctIndex,
                explanation: p.answer,
              });
            }
          }
          for (const s of ch.games?.sprintQuestions ?? []) {
            if (s.options.length >= 4) {
              vList.push({
                id: `s-${ch.id}-${s.id}`,
                chapterId: ch.id,
                sourceLabel: `Verified NCERT • Ch. ${ch.id}`,
                questionType: 'standard',
                question: s.prompt,
                options: s.options.slice(0, 4),
                correctIndex: s.correctIndex,
              });
            }
          }
        }
        setVerifiedPool(vList);
        setLoadError(null);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError('Could not load the MCQ question bank. Please refresh and try again.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [chapterId]);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    void supabase
      .rpc('get_public_leaderboard', { p_limit: 5 })
      .then(
        ({ data, error }) => {
          if (cancelled || error) return;
          if (Array.isArray(data)) {
            setLeaderboard(data as LeaderboardRow[]);
          }
        },
        () => {
          // non-blocking leaderboard failure
        },
      );
    return () => {
      cancelled = true;
    };
  }, [finished]);

  const activePool: SprintQuestion[] = useMemo(() => {
    const chFilter = chapterId ?? selectedChapterFilter;
    if (sourceMode === 'verified') {
      return chFilter === 'all' ? verifiedPool : verifiedPool.filter((q) => q.chapterId === chFilter);
    }
    const filtered = chFilter === 'all' ? pdfPool : pdfPool.filter((q) => q.chapterId === chFilter);
    return filtered.map((m) => ({
      id: m.id,
      chapterId: m.chapterId,
      sourceLabel: m.paperCode,
      questionType: m.questionType,
      question: m.question,
      options: m.options,
      correctIndex: m.correctIndex,
      explanation: m.explanation,
    }));
  }, [sourceMode, pdfPool, verifiedPool, chapterId, selectedChapterFilter]);

  const current = activePool[qIdx];

  const finishRound = useCallback(
    (finalScore: number, totalRight: number, totalAnswered: number) => {
      clearAdvanceTimer();
      setRunning(false);
      setFinished(true);
      if (soundOn) soundFX.victory();
      const targetCh = chapterId ?? (selectedChapterFilter === 'all' ? 1 : selectedChapterFilter);
      const awardedXp = Math.min(100, finalScore);
      if (awardedXp > 0) {
        onAwardXp(targetCh, awardedXp);
      }
      onLogQuiz?.(targetCh, awardedXp, Math.max(100, totalAnswered * 15), totalRight > 0);
    },
    [clearAdvanceTimer, chapterId, selectedChapterFilter, soundOn, onAwardXp, onLogQuiz],
  );

  const secondsLeftRef = useRef(secondsLeft);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  // Countdown tick — handles timeout outside state updater & outside effect body
  useEffect(() => {
    if (!running || finished || !current) return;
    if (sourceMode === 'verified' && pickedIdx !== null && timerMode === 'per-question') return;

    const timer = window.setInterval(() => {
      if (secondsLeftRef.current <= 1) {
        if (timeoutHandledRef.current) return;
        timeoutHandledRef.current = true;
        if (soundOn) soundFX.wrong();
        if (timerMode === 'total-sprint') {
          setSecondsLeft(0);
          finishRound(score, correctCount, answeredIds.length);
          return;
        }
        setAnsweredIds((list) => [...list, { q: current, picked: -1, timedOut: true }]);
        setStreak(0);
        if (qIdx + 1 >= activePool.length) {
          setSecondsLeft(0);
          finishRound(score, correctCount, answeredIds.length + 1);
          return;
        }
        setQIdx((i) => i + 1);
        setPickedIdx(null);
        secondsLeftRef.current = 60;
        timeoutHandledRef.current = false;
        setSecondsLeft(60);
        return;
      }
      const next = secondsLeftRef.current - 1;
      secondsLeftRef.current = next;
      setSecondsLeft(next);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, finished, current, sourceMode, pickedIdx, timerMode, soundOn, qIdx, activePool.length, score, correctCount, answeredIds.length, finishRound]);

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (!current || !running || finished || pickedIdx !== null) return;
      setPickedIdx(optIdx);
      const hasKey = current.correctIndex !== undefined;

      if (hasKey) {
        const isRight = optIdx === current.correctIndex;
        const speedBonus = timerMode === 'per-question' ? Math.round(secondsLeft / 12) : 2;
        if (isRight) {
          const nextStreak = streak + 1;
          const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
          const pts = (10 + speedBonus) * mult;
          setStreak(nextStreak);
          setCorrectCount((c) => c + 1);
          setScore((s) => s + pts);
          if (soundOn) soundFX.correct();
        } else {
          setStreak(0);
          if (soundOn) soundFX.wrong();
        }
        setAnsweredIds((prev) => [...prev, { q: current, picked: optIdx }]);
      } else {
        // Board PDF practice arena (no embedded official answer key) — award honest lock-in speed XP
        setScore((s) => s + 5);
        setAnsweredIds((prev) => [...prev, { q: current, picked: optIdx }]);
        if (soundOn) soundFX.click();
        clearAdvanceTimer();
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          if (qIdx + 1 >= activePool.length) {
            finishRound(score + 5, correctCount, answeredIds.length + 1);
          } else {
            setQIdx((i) => i + 1);
            setPickedIdx(null);
            if (timerMode === 'per-question') setSecondsLeft(60);
          }
        }, 280);
      }
    },
    [current, running, finished, pickedIdx, timerMode, secondsLeft, streak, soundOn, clearAdvanceTimer, qIdx, activePool.length, score, correctCount, answeredIds.length, finishRound],
  );

  // Keyboard shortcuts 1–4 / A–D (ignoring modifiers & focused form controls)
  useEffect(() => {
    if (!running || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (['1', '2', '3', '4'].includes(e.key)) handleSelectOption(Number(e.key) - 1);
      const low = e.key.toLowerCase();
      if (low === 'a') handleSelectOption(0);
      if (low === 'b') handleSelectOption(1);
      if (low === 'c') handleSelectOption(2);
      if (low === 'd') handleSelectOption(3);
      if (e.key === 'Enter' && pickedIdx !== null && sourceMode === 'verified') {
        if (qIdx + 1 >= activePool.length) {
          finishRound(score, correctCount, answeredIds.length);
        } else {
          setQIdx((i) => i + 1);
          setPickedIdx(null);
          if (timerMode === 'per-question') setSecondsLeft(60);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, finished, pickedIdx, sourceMode, qIdx, activePool.length, score, correctCount, answeredIds.length, timerMode, handleSelectOption, finishRound]);

  const resetRoundState = () => {
    clearAdvanceTimer();
    timeoutHandledRef.current = false;
    secondsLeftRef.current = 60;
    setRunning(false);
    setFinished(false);
    setSecondsLeft(60);
    setQIdx(0);
    setPickedIdx(null);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setAnsweredIds([]);
  };

  const startRound = () => {
    clearAdvanceTimer();
    timeoutHandledRef.current = false;
    secondsLeftRef.current = 60;
    setRunning(true);
    setFinished(false);
    setSecondsLeft(60);
    setQIdx(0);
    setPickedIdx(null);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setAnsweredIds([]);
  };

  const dashOffset = 138 * (1 - secondsLeft / 60);
  const timerColor = secondsLeft <= 5 ? '#DC2626' : secondsLeft <= 15 ? '#D97706' : accent;

  return (
    <div className="journal-lined flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-[var(--journal-ink)] p-4 sm:p-5">
      {/* Arena Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
        <div className="flex items-center gap-2.5">
          <DoodleMarginCue kind="spark" color={accent} className="h-7 w-7" />
          <div>
            <h3 className="text-base font-bold text-[var(--journal-ink)]">
              <span className="marker-amber">Competitive MCQ Sprint</span>
              {chapterId ? ` — Ch. ${chapterId}` : ' — All 13 Chapters'}
            </h3>
            <p className="text-xs text-[var(--journal-muted)]">
              1-minute timer challenge using real CBSE Sample &amp; Board Paper MCQs (SQP 2023–27 &amp; Sets 31/1–31/6).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-semibold text-[var(--journal-ink)]"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>{soundOn ? 'SFX On' : 'Muted'}</span>
        </button>
      </div>

      {/* Controls: Source + Timer Mode + Chapter Filter */}
      {!running && (
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap gap-1 rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] p-1">
            <button
              type="button"
              onClick={() => {
                setSourceMode('board-pdf');
                resetRoundState();
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                sourceMode === 'board-pdf' ? 'text-white' : 'text-[var(--journal-ink)]'
              }`}
              style={sourceMode === 'board-pdf' ? { backgroundColor: accent } : undefined}
            >
              Board Paper Arena ({pdfPool.filter((m) => (chapterId ?? selectedChapterFilter) === 'all' || m.chapterId === (chapterId ?? selectedChapterFilter)).length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode('verified');
                resetRoundState();
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                sourceMode === 'verified' ? 'text-white' : 'text-[var(--journal-ink)]'
              }`}
              style={sourceMode === 'verified' ? { backgroundColor: accent } : undefined}
            >
              Graded NCERT Sprint ({verifiedPool.filter((m) => (chapterId ?? selectedChapterFilter) === 'all' || m.chapterId === (chapterId ?? selectedChapterFilter)).length})
            </button>
          </div>

          <div className="flex gap-1 rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] p-1">
            <button
              type="button"
              onClick={() => setTimerMode('per-question')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                timerMode === 'per-question' ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]' : 'text-[var(--journal-ink)]'
              }`}
            >
              <Timer className="h-3 w-3" /> 60s / Question
            </button>
            <button
              type="button"
              onClick={() => setTimerMode('total-sprint')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                timerMode === 'total-sprint' ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]' : 'text-[var(--journal-ink)]'
              }`}
            >
              <DoodleIcon name="bolt" size={14} strokeWidth={3.2} /> 60s Total Sprint
            </button>
          </div>

          {!chapterId && (
            <select
              aria-label="Filter MCQ Sprint by chapter"
              value={String(selectedChapterFilter)}
              onChange={(e) => {
                setSelectedChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value));
                resetRoundState();
              }}
              className="min-h-[38px] rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-semibold text-[var(--journal-ink)]"
            >
              <option value="all">All 13 Chapters</option>
              {CHAPTER_SUMMARIES.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  Ch. {c.id}: {c.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Main Arena Stage */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <div className="journal-card p-6 text-xs text-[var(--journal-muted)]">Loading MCQ question bank…</div>
          ) : loadError ? (
            <div role="alert" className="journal-card border-[#DC2626] p-6 text-xs font-semibold text-[#DC2626]">
              {loadError}
            </div>
          ) : !running && !finished ? (
            <div className="journal-card flex flex-col items-start gap-3 p-5 sm:p-6">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[var(--marker-blue)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--journal-ink)]">
                  {activePool.length} Questions Queued
                </span>
                <span className="rounded-full bg-[var(--marker-green)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--journal-ink)]">
                  {timerMode === 'per-question' ? '60s per question' : '60s total race'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--journal-muted)]">
                {sourceMode === 'board-pdf'
                  ? 'Practice authentic 1-mark MCQs & Assertion-Reason questions straight from CBSE Board Sets (31/1–31/3) and Sample Question Papers (2024–27). Official question PDFs omit answer keys, so lock your choice before the timer hits zero to earn speed-practice XP and review your responses afterward.'
                  : 'Instant right/wrong grading with verified NCERT answer keys, streak multipliers (2x/3x), speed bonuses, and leaderboard XP. Use keys 1–4 or A–D to answer fast!'}
              </p>
              <button
                type="button"
                disabled={activePool.length === 0}
                onClick={startRound}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] px-6 py-2 text-sm font-bold text-white shadow-[3px_3px_0_var(--journal-shadow)] transition-transform active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-40"
                style={{ backgroundColor: accent }}
              >
                <DoodleIcon name="bolt" size={17} strokeWidth={3.2} />
                <span>Start 1-Minute Challenge</span>
              </button>
            </div>
          ) : finished ? (
            <div className="journal-card flex flex-col gap-3 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-base font-bold text-[#047857]">
                <DoodleIcon name="clipboard-check" size={22} strokeWidth={3.2} className="text-[#047857]" />
                <span>
                  Sprint Complete — {score} Points ({Math.min(100, score)} XP Logged)
                </span>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                <span className="rounded-full bg-[var(--journal-wash)] px-3 py-1 font-bold">
                  Attempted: {answeredIds.length}/{activePool.length}
                </span>
                {sourceMode === 'verified' && (
                  <span className="rounded-full bg-[var(--marker-green)] px-3 py-1 font-bold text-[#065F46]">
                    Accuracy: {answeredIds.length > 0 ? Math.round((correctCount / answeredIds.length) * 100) : 0}% ({correctCount} correct)
                  </span>
                )}
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {answeredIds.map((entry, idx) => (
                  <div key={`${entry.q.id}-${idx}`} className="rounded-xl border border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-xs">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--journal-muted)]">
                      <span>Q{idx + 1} • {entry.q.sourceLabel}</span>
                      {entry.timedOut ? (
                        <span className="font-bold text-[#DC2626]">Time Up</span>
                      ) : entry.q.correctIndex !== undefined ? (
                        entry.picked === entry.q.correctIndex ? (
                          <span className="font-bold text-[#047857]">Correct</span>
                        ) : (
                          <span className="font-bold text-[#DC2626]">Missed</span>
                        )
                      ) : (
                        <span className="font-bold text-[#1D4ED8]">Locked: {['A', 'B', 'C', 'D'][entry.picked]}</span>
                      )}
                    </div>
                    <p className="mt-1 font-medium text-[var(--journal-ink)]">
                      <RichTextWithMath text={formatChemicalText(entry.q.question)} />
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={startRound}
                className="inline-flex min-h-[42px] w-fit items-center gap-1.5 rounded-full bg-[var(--journal-ink)] px-5 py-2 text-xs font-bold text-[var(--journal-paper)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Play Again
              </button>
            </div>
          ) : current ? (
            <motion.div
              key={current.id}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="journal-card flex flex-col gap-4 p-4 sm:p-5"
            >
              {/* Top live stats + radial SVG timer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[var(--journal-border)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white" style={{ backgroundColor: accent }}>
                    Q{qIdx + 1}/{activePool.length}
                  </span>
                  <span className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--journal-ink)]">
                    {current.sourceLabel}
                  </span>
                  {current.questionType === 'assertion-reason' && (
                    <span className="rounded-full bg-[var(--marker-amber)] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                      Assertion-Reason
                    </span>
                  )}
                  {streak >= 2 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                      <DoodleIcon name="fire" size={13} strokeWidth={3.2} /> {streak}x Streak
                    </span>
                  )}
                </div>

                {/* Radial 60s Timer */}
                <div className="flex items-center gap-2.5" aria-live="polite">
                  <div className="text-right font-mono text-xs">
                    <div className="font-bold text-[var(--journal-ink)] tabular-nums">{score} XP</div>
                    <div className="text-[10px] text-[var(--journal-muted)]">
                      {timerMode === 'per-question' ? 'This Q' : 'Sprint'}
                    </div>
                  </div>
                  <svg className="h-12 w-12 shrink-0" viewBox="0 0 52 52" aria-label={`${secondsLeft} seconds remaining`}>
                    <circle cx="26" cy="26" r="22" fill="none" stroke="var(--journal-rule)" strokeWidth="4.5" />
                    <circle
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke={timerColor}
                      strokeWidth="4.5"
                      strokeDasharray="138"
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 26 26)"
                      strokeLinecap="round"
                      className="transition-[stroke-dashoffset] duration-1000 linear"
                    />
                    <text
                      x="26"
                      y="30"
                      textAnchor="middle"
                      fontSize="13"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill="var(--journal-ink)"
                    >
                      {secondsLeft}
                    </text>
                  </svg>
                </div>
              </div>

              {/* Question Stem */}
              <p className="text-sm font-bold leading-relaxed text-[var(--journal-ink)]">
                <RichTextWithMath text={formatChemicalText(current.question)} />
              </p>

              {/* 4 Options */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {current.options.map((opt, oIdx) => {
                  const chosen = pickedIdx === oIdx;
                  const isRight = current.correctIndex === oIdx;
                  let cls = 'border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] hover:bg-[var(--journal-wash)]';
                  if (pickedIdx !== null && current.correctIndex !== undefined) {
                    if (isRight) cls = 'border-[#047857] bg-[#ECFDF5] text-[#065F46] font-bold';
                    else if (chosen) cls = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                  } else if (chosen) {
                    cls = 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A] font-bold';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={pickedIdx !== null}
                      onClick={() => handleSelectOption(oIdx)}
                      className={`flex min-h-[48px] items-start gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left text-xs leading-snug transition-transform active:scale-[0.99] ${cls}`}
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current font-mono text-[10px] font-bold">
                        {['A', 'B', 'C', 'D'][oIdx]}
                      </span>
                      <span className="min-w-0">
                        <RichTextWithMath text={formatChemicalText(opt)} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Verified feedback & Next */}
              {pickedIdx !== null && current.correctIndex !== undefined && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold">
                    {pickedIdx === current.correctIndex ? (
                      <>
                        <DoodleIcon name="check" size={16} strokeWidth={3.5} className="text-[#047857]" />
                        <span className="text-[#047857]">Spot on! Streak active.</span>
                      </>
                    ) : (
                      <>
                        <DoodleIcon name="close" size={16} strokeWidth={3.5} className="text-[#DC2626]" />
                        <span className="text-[#DC2626]">
                          Correct option: {['A', 'B', 'C', 'D'][current.correctIndex]}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (qIdx + 1 >= activePool.length) {
                        finishRound(score, correctCount, answeredIds.length);
                      } else {
                        setQIdx((i) => i + 1);
                        setPickedIdx(null);
                        if (timerMode === 'per-question') setSecondsLeft(60);
                      }
                    }}
                    className="rounded-full bg-[var(--journal-ink)] px-4 py-1.5 text-xs font-bold text-[var(--journal-paper)]"
                  >
                    {qIdx + 1 >= activePool.length ? 'Finish Round' : 'Next Question →'}
                  </button>
                </div>
              )}
            </motion.div>
          ) : null}
        </div>

        {/* Live Leaderboard Sidebar */}
        <aside className="journal-card flex flex-col gap-2.5 p-4 lg:col-span-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--journal-ink)]">
            <DoodleIcon name="flag" size={18} strokeWidth={3.2} className="text-[#B45309]" />
            <span className="marker-amber">Top Sprint Leaders</span>
          </div>
          {leaderboard.length > 0 ? (
            <ol className="space-y-2">
              {leaderboard.map((row, idx) => (
                <li
                  key={`${row.student_name}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--journal-rule)] bg-[var(--journal-wash)] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-[var(--journal-ink)]">
                    <span className="font-mono text-[11px] font-bold" style={{ color: accent }}>
                      #{idx + 1}
                    </span>
                    <span className="truncate">{row.student_name}</span>
                  </span>
                  <span className="font-mono font-bold text-[#047857] tabular-nums">{row.xp} XP</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-xs leading-relaxed text-[var(--journal-muted)]">
              Finish a round while signed in to appear on the live Supabase leaderboard! Guest scores save automatically in local storage.
            </p>
          )}
          <div className="mt-auto border-t border-dashed border-[var(--journal-border)] pt-2 text-[11px] text-[var(--journal-muted)]">
            Shortcuts: Press <strong>1–4</strong> or <strong>A–D</strong> to answer instantly.
          </div>
        </aside>
      </div>
    </div>
  );
}
