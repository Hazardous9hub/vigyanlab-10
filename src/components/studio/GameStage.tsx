import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Compass,
  Gamepad2,
  Grid3X3,
  Layers,
  ListOrdered,
  Maximize2,
  Minimize2,
  Puzzle,
  RotateCcw,
  SpellCheck2,
  Tags,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatChemicalText } from '../../lib/formatChemicalMath';
import { soundFX } from '../../lib/sound';
import type { CategorySortData, ChapterMeta, PlaygroundXpMessage } from '../../types/vigyan';
import { RichTextWithMath } from '../KatexFormula';

interface GameStageProps {
  chapter: ChapterMeta;
  accent: string;
  onAwardXp: (score: number, gameKey?: string) => void;
}

type ArcadeGame = 'match' | 'crossword' | 'wordle' | 'sort' | 'sequence' | 'fill' | 'treasure' | 'sprint';

function isValidPlaygroundMessage(data: unknown): data is PlaygroundXpMessage {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    candidate.type === 'VIGYAN_XP' &&
    typeof candidate.chapterId === 'number' &&
    Number.isFinite(candidate.chapterId) &&
    typeof candidate.score === 'number' &&
    Number.isFinite(candidate.score)
  );
}

/* ───────────────────────── GAME 1: MATCH THE FOLLOWING ───────────────────────── */
function MatchGame({
  chapter,
  accent,
  onWin,
}: {
  chapter: ChapterMeta;
  accent: string;
  onWin: (xp: number) => void;
}) {
  const pairs = useMemo(() => chapter.games?.matchPairs ?? [], [chapter.games?.matchPairs]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [mistakeMsg, setMistakeMsg] = useState<string | null>(null);

  // Deterministic scramble so render stays pure without Math.random()
  const rightColumn = useMemo(() => {
    if (pairs.length <= 1) return pairs;
    const rotated = [...pairs];
    const first = rotated.shift();
    if (first) rotated.push(first);
    return rotated.reverse();
  }, [pairs]);

  const handleRightPick = (rightId: string) => {
    if (!selectedLeft || matchedIds[rightId]) return;
    if (selectedLeft === rightId) {
      const next = { ...matchedIds, [rightId]: true };
      setMatchedIds(next);
      setSelectedLeft(null);
      setMistakeMsg('Matched cleanly!');
      if (Object.values(next).filter(Boolean).length === pairs.length) {
        onWin(40);
      }
    } else {
      setMistakeMsg('Not a match — check definitions carefully and try another pair.');
    }
  };

  if (pairs.length === 0) return null;
  const solvedCount = Object.values(matchedIds).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">Match the Following</h4>
          <p className="text-xs text-[#575651]">
            Select a prompt on the left, then click its matching formula or concept on the right.
          </p>
        </div>
        <span className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-xs text-[#047857]">
          {solvedCount}/{pairs.length} Matched
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          {pairs.map((p) => {
            const matched = Boolean(matchedIds[p.id]);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  setSelectedLeft(p.id);
                  setMistakeMsg(null);
                }}
                style={active ? { borderColor: accent, backgroundColor: '#FFFFFF' } : undefined}
                className={`border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                  matched
                    ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                    : active
                      ? 'border-2 text-[#141413]'
                      : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                }`}
              >
                <RichTextWithMath text={p.prompt} />
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          {rightColumn.map((p) => {
            const matched = Boolean(matchedIds[p.id]);
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched || !selectedLeft}
                onClick={() => handleRightPick(p.id)}
                className={`border px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:opacity-65 ${
                  matched
                    ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                }`}
              >
                <RichTextWithMath text={p.match} />
              </button>
            );
          })}
        </div>
      </div>

      {mistakeMsg && (
        <div className="text-xs text-[#575651]">{mistakeMsg}</div>
      )}
    </div>
  );
}

/* ───────────────────────── GAME 2: FILL THE BLOCKS ───────────────────────── */
function FillBlocksGame({
  chapter,
  onWin,
}: {
  chapter: ChapterMeta;
  onWin: (xp: number) => void;
}) {
  const blocks = chapter.games?.fillBlocks ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  if (blocks.length === 0) return null;
  const active = blocks[idx % blocks.length]!;
  const isRight = picked === active.answer;

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">Fill the Missing Concept Block</h4>
          <p className="text-xs text-[#575651]">
            Complete each board statement by clicking the right missing scientific block.
          </p>
        </div>
        <span className="font-mono text-xs text-[#047857]">
          Block {idx + 1}/{blocks.length} • Solved {Object.values(solved).filter(Boolean).length}
        </span>
      </div>

      <div className="border border-[#141413] bg-white p-4">
        <p className="text-sm font-medium leading-relaxed text-[#141413]">
          <RichTextWithMath text={active.prompt} />
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {active.options.map((opt) => {
            const chosen = picked === opt;
            const right = opt === active.answer;
            let cls = 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]';
            if (chosen && right) cls = 'border-[#047857] bg-[#ECFDF5] text-[#047857] font-semibold';
            else if (chosen && !right) cls = 'border-[#D9381E] bg-[#FEF2F2] text-[#D9381E]';

            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setPicked(opt);
                  if (right) {
                    const next = { ...solved, [active.id]: true };
                    setSolved(next);
                    onWin(Math.min(100, Object.values(next).filter(Boolean).length * 35));
                  }
                }}
                className={`border px-3 py-2.5 text-center text-xs transition-colors ${cls}`}
              >
                <RichTextWithMath text={opt} />
              </button>
            );
          })}
        </div>

        {picked && (
          <div className="mt-3 border-t border-[#E5E3DC] pt-2.5 text-xs text-[#575651]">
            {isRight ? (
              <span className="font-medium text-[#047857]">Block locked cleanly (+35 XP)!</span>
            ) : (
              <span className="text-[#D9381E]">
                Try again — Hint: <RichTextWithMath text={active.hint} />
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex justify-between">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => {
              setIdx((i) => Math.max(0, i - 1));
              setPicked(null);
            }}
            className="border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs disabled:opacity-40"
          >
            Previous Block
          </button>
          <button
            type="button"
            disabled={idx === blocks.length - 1}
            onClick={() => {
              setIdx((i) => Math.min(blocks.length - 1, i + 1));
              setPicked(null);
            }}
            className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs text-white disabled:opacity-40"
          >
            Next Block
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── GAME 3: CLUE TREASURE HUNT ───────────────────────── */
function TreasureHuntGame({
  chapter,
  onWin,
}: {
  chapter: ChapterMeta;
  onWin: (xp: number) => void;
}) {
  const clues = chapter.games?.treasureClues ?? [];
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [unlockedCount, setUnlockedCount] = useState(0);

  if (clues.length === 0) return null;
  const active = clues[step % clues.length]!;
  const isRight = picked === active.answer;

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">Science Clue Treasure Hunt</h4>
          <p className="text-xs text-[#575651]">
            Crack each board clue in sequence to unlock all checkpoints in Chapter {chapter.id}.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 border border-[#B45309]/40 bg-white px-2.5 py-1 font-mono text-xs text-[#B45309]">
          <Trophy className="h-3.5 w-3.5" /> Clues Unlocked: {unlockedCount}/{clues.length}
        </span>
      </div>

      <div className="border border-[#141413] bg-white p-4">
        <div className="font-mono text-[10px] uppercase text-[#575651]">
          Clue Trail {step + 1} of {clues.length}
        </div>
        <p className="mt-1.5 text-sm font-semibold text-[#141413]">
          <RichTextWithMath text={active.clue} />
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {active.options.map((opt) => {
            const chosen = picked === opt;
            const right = opt === active.answer;
            let cls = 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]';
            if (chosen && right) cls = 'border-[#047857] bg-[#ECFDF5] text-[#047857] font-semibold';
            else if (chosen && !right) cls = 'border-[#D9381E] bg-[#FEF2F2] text-[#D9381E]';

            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setPicked(opt);
                  if (right && unlockedCount <= step) {
                    const nextU = unlockedCount + 1;
                    setUnlockedCount(nextU);
                    onWin(Math.min(100, nextU * 35));
                  }
                }}
                className={`border px-3.5 py-2 text-xs transition-colors ${cls}`}
              >
                <RichTextWithMath text={opt} />
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E5E3DC] pt-3">
          <span className="text-xs text-[#575651]">
            {isRight
              ? 'Clue cracked! Advance to the next vault lock.'
              : picked
                ? 'Locked — test another candidate from the clue options.'
                : 'Select the matching term or equation.'}
          </span>
          {step < clues.length - 1 && (
            <button
              type="button"
              onClick={() => {
                setStep((s) => s + 1);
                setPicked(null);
              }}
              className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-white"
            >
              Next Clue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── GAME 4: COMPETITIVE TIMED SPRINT ───────────────────────── */
function CompetitiveSprint({
  chapter,
  onWin,
}: {
  chapter: ChapterMeta;
  onWin: (xp: number) => void;
}) {
  const sprintItems = useMemo(() => {
    if (chapter.games?.sprintQuestions && chapter.games.sprintQuestions.length > 0) {
      return chapter.games.sprintQuestions.map((s) => ({
        q: s.prompt,
        options: s.options,
        answerIdx: s.correctIndex,
      }));
    }
    const pyqMcqs = (chapter.pyqs ?? [])
      .filter((p) => p.options && p.correctIndex !== undefined)
      .map((p) => ({
        q: p.question,
        options: p.options!,
        answerIdx: p.correctIndex!,
      }));
    const blockQs = (chapter.games?.fillBlocks ?? []).map((b) => ({
      q: b.prompt,
      options: b.options,
      answerIdx: Math.max(0, b.options.indexOf(b.answer)),
    }));
    const combined = [...pyqMcqs, ...blockQs];
    if (combined.length > 0) return combined;
    return chapter.whyDrawers.map((w) => ({
      q: w.question,
      options: [w.answer, 'Energy is lost completely without conservation', 'Temperature has no role'],
      answerIdx: 0,
    }));
  }, [chapter]);

  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, finished]);

  const current = sprintItems[qIdx % Math.max(1, sprintItems.length)];

  const handleAnswer = (optIdx: number) => {
    if (!current || !running || finished) return;
    const right = optIdx === current.answerIdx;
    if (right) {
      const nextStreak = streak + 1;
      const nextScore = Math.min(100, score + 20 + (nextStreak > 1 ? 5 : 0));
      setStreak(nextStreak);
      setScore(nextScore);
      if (qIdx + 1 >= sprintItems.length) {
        setRunning(false);
        setFinished(true);
        onWin(nextScore);
      } else {
        setQIdx((i) => i + 1);
      }
    } else {
      setStreak(0);
      if (qIdx + 1 >= sprintItems.length) {
        setRunning(false);
        setFinished(true);
        if (score > 0) onWin(score);
      } else {
        setQIdx((i) => i + 1);
      }
    }
  };

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">Competitive 45-Second Chapter Sprint</h4>
          <p className="text-xs text-[#575651]">
            Race the timer across rapid board checks — build streaks for bonus XP.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1">
            <Timer className="h-3.5 w-3.5 text-[#D9381E]" /> {secondsLeft}s
          </span>
          <span className="border border-[#047857]/40 bg-[#ECFDF5] px-2.5 py-1 text-[#047857]">
            Score: {score} XP
          </span>
        </div>
      </div>

      {!running && !finished ? (
        <div className="flex flex-col items-start gap-3 border border-[#141413] bg-white p-5">
          <p className="text-xs text-[#575651]">
            {sprintItems.length} rapid questions queued from Chapter {chapter.id}. Click Start when ready!
          </p>
          <button
            type="button"
            onClick={() => {
              setRunning(true);
              setFinished(false);
              setSecondsLeft(45);
              setQIdx(0);
              setScore(0);
              setStreak(0);
            }}
            className="border border-[#141413] bg-[#141413] px-4 py-2 text-xs font-semibold text-white"
          >
            Start Timed Sprint
          </button>
        </div>
      ) : finished || !current ? (
        <div className="flex flex-col items-start gap-3 border border-[#047857] bg-white p-5">
          <div className="text-sm font-semibold text-[#047857]">Sprint Complete — Final Score: {score} XP</div>
          <p className="text-xs text-[#575651]">
            Review any missed items in Board PYQs and retry anytime to improve your chapter best score!
          </p>
          <button
            type="button"
            onClick={() => {
              setRunning(true);
              setFinished(false);
              setSecondsLeft(45);
              setQIdx(0);
              setScore(0);
              setStreak(0);
            }}
            className="inline-flex items-center gap-1 border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Play Sprint Again
          </button>
        </div>
      ) : (
        <div className="border border-[#141413] bg-white p-4">
          <div className="flex justify-between font-mono text-[10px] text-[#575651]">
            <span>Question {qIdx + 1} of {sprintItems.length}</span>
            <span>Streak: {streak}x</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#141413]">
            <RichTextWithMath text={current.q} />
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.options.map((opt, oIdx) => (
              <button
                key={oIdx}
                type="button"
                onClick={() => handleAnswer(oIdx)}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-left text-xs hover:border-[#141413]"
              >
                <RichTextWithMath text={opt} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── GAME 5: 2D INTERSECTING CROSSWORD ───────────────────────── */
function CrosswordGame({
  chapter,
  accent,
  onWin,
}: {
  chapter: ChapterMeta;
  accent: string;
  onWin: (xp: number) => void;
}) {
  const cw = chapter.games?.crossword;
  const [entries, setEntries] = useState<Record<string, string>>({});
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const gridModel = useMemo(() => {
    if (!cw) return null;
    const cells = new Map<
      string,
      { expected: string; number?: number; acrossIdx?: number; downIdx?: number }
    >();
    cw.clues.forEach((cl, clueIdx) => {
      const word = cl.answer.toUpperCase();
      for (let i = 0; i < word.length; i++) {
        const r = cl.direction === 'across' ? cl.row : cl.row + i;
        const c = cl.direction === 'across' ? cl.col + i : cl.col;
        const key = `${r}-${c}`;
        const existing = cells.get(key) ?? { expected: word[i]! };
        if (i === 0) existing.number = existing.number ?? cl.number;
        if (cl.direction === 'across') existing.acrossIdx = clueIdx;
        else existing.downIdx = clueIdx;
        cells.set(key, existing);
      }
    });
    return { rows: cw.rows, cols: cw.cols, cells, clues: cw.clues };
  }, [cw]);

  if (!gridModel) {
    return (
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-5 text-xs text-[#575651]">
        Crossword data loading for Chapter {chapter.id}.
      </div>
    );
  }

  const focusCell = (r: number, c: number) => {
    const key = `${r}-${c}`;
    setSelectedCell({ r, c });
    inputRefs.current[key]?.focus();
  };

  const handleCellChange = (r: number, c: number, rawVal: string) => {
    const char = rawVal.replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase();
    const key = `${r}-${c}`;
    setChecked(false);
    setEntries((prev) => ({ ...prev, [key]: char }));

    if (char) {
      const nr = direction === 'down' ? r + 1 : r;
      const nc = direction === 'across' ? c + 1 : c;
      if (gridModel.cells.has(`${nr}-${nc}`)) {
        focusCell(nr, nc);
      }
    }
  };

  const handleKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !entries[`${r}-${c}`]) {
      const pr = direction === 'down' ? r - 1 : r;
      const pc = direction === 'across' ? c - 1 : c;
      if (gridModel.cells.has(`${pr}-${pc}`)) {
        e.preventDefault();
        focusCell(pr, pc);
      }
    } else if (e.key === 'ArrowRight' && gridModel.cells.has(`${r}-${c + 1}`)) {
      setDirection('across');
      focusCell(r, c + 1);
    } else if (e.key === 'ArrowLeft' && gridModel.cells.has(`${r}-${c - 1}`)) {
      setDirection('across');
      focusCell(r, c - 1);
    } else if (e.key === 'ArrowDown' && gridModel.cells.has(`${r + 1}-${c}`)) {
      setDirection('down');
      focusCell(r + 1, c);
    } else if (e.key === 'ArrowUp' && gridModel.cells.has(`${r - 1}-${c}`)) {
      setDirection('down');
      focusCell(r - 1, c);
    }
  };

  const checkAll = () => {
    setChecked(true);
    let allRight = true;
    gridModel.cells.forEach((cell, key) => {
      if ((entries[key] ?? '') !== cell.expected) {
        allRight = false;
      }
    });
    if (allRight && !solved) {
      setSolved(true);
      onWin(45);
    }
  };

  const revealHintLetter = () => {
    const targetEntry = Array.from(gridModel.cells.entries()).find(
      ([key, cell]) => (entries[key] ?? '') !== cell.expected
    );
    if (!targetEntry) return;
    const [key, cell] = targetEntry;
    setChecked(false);
    setEntries((prev) => ({ ...prev, [key]: cell.expected }));
  };

  const totalCells = gridModel.cells.size;
  const correctCells = Array.from(gridModel.cells.entries()).filter(
    ([key, cell]) => (entries[key] ?? '') === cell.expected
  ).length;

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">Chapter {chapter.id} Science Crossword</h4>
          <p className="text-xs text-[#575651]">
            Click any numbered clue or white square and type letters (click a square twice to flip Across / Down).
          </p>
        </div>
        <span className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-xs text-[#047857]">
          {checked || solved ? `${correctCells}/${totalCells} Correct` : `${totalCells} Squares`}
        </span>
      </div>

      <div className="flex flex-col gap-5">
        {/* Interactive Full-Width 2D Grid — ALL columns fit simultaneously, zero horizontal scroll */}
        <div className="flex min-w-0 flex-col items-center gap-3 rounded-2xl border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] p-3 sm:p-5">
          <div
            className="grid w-full max-w-[1040px] gap-[2px] sm:gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${gridModel.cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: gridModel.rows }).map((_, r) =>
              Array.from({ length: gridModel.cols }).map((__, c) => {
                const key = `${r}-${c}`;
                const cell = gridModel.cells.get(key);
                if (!cell) {
                  return <div key={key} className="aspect-square w-full rounded-[2px] bg-[var(--journal-ink)]/10" />;
                }

                const val = entries[key] ?? '';
                const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                const isRight = checked && val === cell.expected;
                const isWrong = checked && val !== '' && val !== cell.expected;

                return (
                  <div key={key} className="relative aspect-square w-full min-w-0">
                    {cell.number !== undefined && (
                      <span className="pointer-events-none absolute top-[1px] left-[2px] z-10 font-mono text-[clamp(6px,0.65vw,9px)] font-bold leading-none text-[var(--journal-muted)]">
                        {cell.number}
                      </span>
                    )}
                    <input
                      ref={(el) => {
                        inputRefs.current[key] = el;
                      }}
                      aria-label={`Crossword row ${r + 1} col ${c + 1}`}
                      maxLength={2}
                      value={val}
                      onClick={() => {
                        if (isSelected) {
                          setDirection((d) => (d === 'across' ? 'down' : 'across'));
                        } else {
                          setSelectedCell({ r, c });
                          if (cell.acrossIdx !== undefined && cell.downIdx === undefined) setDirection('across');
                          else if (cell.downIdx !== undefined && cell.acrossIdx === undefined) setDirection('down');
                        }
                      }}
                      onChange={(e) => handleCellChange(r, c, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(r, c, e)}
                      style={isSelected ? { borderColor: accent } : undefined}
                      className={`h-full w-full min-w-0 rounded-[2px] border p-0 text-center font-mono text-[clamp(9px,1.05vw,14px)] font-bold uppercase focus:outline-none ${
                        isRight
                          ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                          : isWrong
                            ? 'border-[#D9381E] bg-[#FEF2F2] text-[#D9381E]'
                            : isSelected
                              ? 'border-2 bg-[var(--journal-wash)] text-[var(--journal-ink)]'
                              : 'border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)]'
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={checkAll}
              className="rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-ink)] px-4 py-1.5 text-xs font-bold text-[var(--journal-paper)]"
            >
              Check Crossword
            </button>
            <button
              type="button"
              onClick={revealHintLetter}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--journal-border)] bg-[var(--journal-wash)] px-3.5 py-1.5 text-xs font-bold text-[var(--journal-ink)] hover:border-[var(--journal-ink)]"
            >
              <DoodleIcon name="bulb" size={14} strokeWidth={3.2} className="text-[#B45309]" />
              <span>Hint (1 Letter)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEntries({});
                setChecked(false);
                setSolved(false);
              }}
              className="rounded-full border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--journal-muted)] hover:border-[var(--journal-ink)]"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Across & Down Clues (clean 2-column layout beneath full-width grid) */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border-2 border-[var(--journal-border)] bg-[var(--journal-surface)] p-4 md:grid-cols-2">
          {(['across', 'down'] as const).map((dir) => (
            <div key={dir}>
              <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                {dir}
              </div>
              <div className="flex flex-col gap-1.5">
                {gridModel.clues
                  .filter((cl) => cl.direction === dir)
                  .map((cl) => (
                    <button
                      key={`${dir}-${cl.number}`}
                      type="button"
                      onClick={() => {
                        setDirection(dir);
                        focusCell(cl.row, cl.col);
                      }}
                      className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-2 text-left text-xs leading-snug text-[#141413] hover:border-[#141413]"
                    >
                      <strong className="font-mono">{cl.number}. </strong>
                      <RichTextWithMath text={formatChemicalText(cl.clue)} /> <span className="font-mono text-[10px] text-[#575651]">({cl.answer.length})</span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── GAME 6: PROCESS SEQUENCE SORTER ───────────────────────── */
function SequencePuzzleGame({
  chapter,
  onWin,
}: {
  chapter: ChapterMeta;
  onWin: (xp: number) => void;
}) {
  const puzzle = chapter.games?.sequencePuzzle;
  const [ordered, setOrdered] = useState<string[]>(() => {
    if (!puzzle) return [];
    const copy = [...puzzle.steps];
    if (copy.length >= 2) {
      const last = copy.pop();
      if (last) copy.unshift(last);
      copy.reverse();
    }
    return copy;
  });
  const [checked, setChecked] = useState(false);

  if (!puzzle) return null;

  const swap = (i: number, j: number) => {
    setChecked(false);
    setOrdered((prev) => {
      const next = [...prev];
      const tmp = next[i]!;
      next[i] = next[j]!;
      next[j] = tmp;
      return next;
    });
  };

  const correctPositions = ordered.filter((s, i) => s === puzzle.steps[i]).length;
  const allMatch = correctPositions === puzzle.steps.length;

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">{puzzle.title}</h4>
          <p className="text-xs text-[#575651]">
            Arrange the four NCERT process steps into exact chronological or logical order (Step 1 → Step {puzzle.steps.length}).
          </p>
        </div>
        <span className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-xs text-[#047857]">
          {checked ? `${correctPositions}/${puzzle.steps.length} In Place` : 'Reorder Cards'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {ordered.map((stepText, idx) => {
          const isInPlace = checked && stepText === puzzle.steps[idx];
          return (
            <div
              key={stepText}
              className={`flex items-center justify-between gap-3 border p-3 text-xs ${
                isInPlace ? 'border-[#047857] bg-[#ECFDF5]' : 'border-[#E5E3DC] bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-[#141413] font-mono text-[11px] font-bold">
                  {idx + 1}
                </span>
                <span className="font-medium text-[#141413]">
                  <RichTextWithMath text={stepText} />
                </span>
              </div>

              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label={`Move step ${idx + 1} up`}
                  onClick={() => swap(idx, idx - 1)}
                  className="border border-[#E5E3DC] bg-[#FAF9F6] p-1.5 disabled:opacity-35 hover:border-[#141413]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === ordered.length - 1}
                  aria-label={`Move step ${idx + 1} down`}
                  onClick={() => swap(idx, idx + 1)}
                  className="border border-[#E5E3DC] bg-[#FAF9F6] p-1.5 disabled:opacity-35 hover:border-[#141413]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setChecked(true);
            if (ordered.every((s, i) => s === puzzle.steps[i])) {
              onWin(35);
            }
          }}
          className="border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-medium text-white"
        >
          Verify Order
        </button>

        {checked && (
          <span className="text-xs text-[#575651]">
            {allMatch ? (
              <strong className="text-[#047857]">Exact NCERT sequence verified (+35 XP)!</strong>
            ) : (
              <span className="text-[#D9381E]">Hint: {puzzle.hint}</span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── 7. SCIWORDLE (GUESS THE NCERT TERM) ───────────────────────── */
const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

function SciWordleGame({
  chapter,
  accent,
  onWin,
}: {
  chapter: ChapterMeta;
  accent: string;
  onWin: (score: number) => void;
}) {
  const words = useMemo(() => {
    if (chapter.games?.wordleWords && chapter.games.wordleWords.length > 0) {
      return chapter.games.wordleWords;
    }
    return [
      {
        word: 'REACT',
        hint: `Core Chapter ${chapter.id} scientific action.`,
        boardFact: 'Every NCERT equation must obey conservation of mass and state symbols.',
      },
    ];
  }, [chapter]);

  const [wordIdx, setWordIdx] = useState(0);
  const active = words[wordIdx % words.length]!;
  const target = active.word.toUpperCase();
  const maxRows = 6;

  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const submitGuess = () => {
    if (status !== 'playing' || currentGuess.length !== target.length) return;
    const next = [...guesses, currentGuess];
    setGuesses(next);
    setCurrentGuess('');
    if (currentGuess === target) {
      setStatus('won');
      soundFX.victory();
      onWin(45);
    } else if (next.length >= maxRows) {
      setStatus('lost');
      soundFX.wrong();
    } else {
      soundFX.click();
    }
  };

  const handleKey = (key: string) => {
    if (status !== 'playing') return;
    if (key === 'ENTER') {
      submitGuess();
    } else if (key === 'DEL' || key === 'BACKSPACE') {
      setCurrentGuess((g) => g.slice(0, -1));
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < target.length) {
      soundFX.click();
      setCurrentGuess((g) => g + key);
    }
  };

  const resetPuzzle = (nextIdx = wordIdx) => {
    setWordIdx(nextIdx);
    setGuesses([]);
    setCurrentGuess('');
    setStatus('playing');
  };

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">
            SciWordle ({target.length}-Letter NCERT Term • Word {(wordIdx % words.length) + 1}/{words.length})
          </h4>
          <p className="text-xs text-[#575651]">
            <strong style={{ color: accent }}>Clue:</strong> <RichTextWithMath text={formatChemicalText(active.hint)} />
          </p>
        </div>
        {words.length > 1 && (
          <button
            type="button"
            onClick={() => resetPuzzle((wordIdx + 1) % words.length)}
            className="border border-[#141413] bg-white px-2.5 py-1 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white"
          >
            Next Word
          </button>
        )}
      </div>

      <div className="mx-auto flex max-w-full flex-col gap-1.5 overflow-x-auto">
        {Array.from({ length: maxRows }).map((_, rIdx) => {
          const submitted = guesses[rIdx];
          const isCurrent = rIdx === guesses.length && status === 'playing';
          const rowStr = submitted ?? (isCurrent ? currentGuess.padEnd(target.length, ' ') : ''.padEnd(target.length, ' '));
          return (
            <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
              {Array.from({ length: target.length }).map((__, cIdx) => {
                const ch = rowStr[cIdx]?.trim() ?? '';
                let bg = 'bg-white text-[#141413] border-[#E5E3DC]';
                if (submitted) {
                  if (ch === target[cIdx]) bg = 'bg-[#047857] text-white border-[#047857]';
                  else if (target.includes(ch)) bg = 'bg-[#D97706] text-white border-[#D97706]';
                  else bg = 'bg-[#575651] text-white border-[#575651]';
                } else if (ch) {
                  bg = 'bg-white text-[#141413] border-[#141413]';
                }
                return (
                  <div
                    key={cIdx}
                    className={`flex h-8 w-8 items-center justify-center border-2 font-mono text-xs font-bold uppercase sm:h-10 sm:w-10 sm:text-sm ${bg}`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col gap-1.5">
        {KEYBOARD_ROWS.map((row, rI) => (
          <div key={rI} className="flex justify-center gap-1">
            {row.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleKey(k)}
                className="min-h-[38px] min-w-0 flex-1 border border-[#E5E3DC] bg-white py-2 font-mono text-[10px] font-semibold text-[#141413] hover:border-[#141413] sm:text-[11px]"
              >
                {k}
              </button>
            ))}
          </div>
        ))}
      </div>

      {status !== 'playing' && (
        <div
          className={`border p-3 text-xs ${
            status === 'won'
              ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
              : 'border-[#D9381E] bg-[#FEF2F2] text-[#D9381E]'
          }`}
        >
          <strong>{status === 'won' ? `Solved! (+45 XP)` : `Answer: ${target}`}</strong> — {active.boardFact}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── 8. CATEGORY SORTER ARENA ───────────────────────── */
function CategorySortGame({
  chapter,
  accent,
  onWin,
}: {
  chapter: ChapterMeta;
  accent: string;
  onWin: (score: number) => void;
}) {
  const data = useMemo<CategorySortData>(() => {
    if (chapter.games?.categorySort) return chapter.games.categorySort;
    return {
      title: `Chapter ${chapter.id} Concept Classification`,
      buckets: [
        { id: 'a', label: 'Core Principle' },
        { id: 'b', label: 'Key Equation / Condition' },
      ],
      items: (chapter.games?.matchPairs ?? []).slice(0, 4).map((m, idx) => ({
        id: m.id,
        label: m.prompt,
        bucketId: idx % 2 === 0 ? 'a' : 'b',
        note: m.match,
      })),
    };
  }, [chapter]);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(data.items[0]?.id ?? null);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const allPlaced = data.items.every((it) => Boolean(placed[it.id]));
  const allCorrect = data.items.every((it) => placed[it.id] === it.bucketId);

  return (
    <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#141413]">{data.title}</h4>
          <p className="text-xs text-[#575651]">
            Tap an item below, then tap its matching NCERT category bucket.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaced({});
            setChecked(false);
            setSelectedItemId(data.items[0]?.id ?? null);
          }}
          className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {data.items.map((it) => {
          const isPlaced = Boolean(placed[it.id]);
          const isSel = selectedItemId === it.id;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => setSelectedItemId(it.id)}
              style={isSel ? { borderColor: accent, backgroundColor: '#FFFFFF' } : undefined}
              className={`border px-3 py-1.5 text-xs font-medium ${
                isSel
                  ? 'border-2 font-semibold text-[#141413]'
                  : isPlaced
                    ? 'border-[#047857]/40 bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#E5E3DC] bg-white text-[#141413]'
              }`}
            >
              <RichTextWithMath text={formatChemicalText(it.label)} />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.buckets.map((b) => {
          const bucketItems = data.items.filter((it) => placed[it.id] === b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                if (!selectedItemId) return;
                soundFX.click();
                setChecked(false);
                setPlaced((prev) => ({ ...prev, [selectedItemId]: b.id }));
                const nextUnplaced = data.items.find((it) => it.id !== selectedItemId && !placed[it.id]);
                setSelectedItemId(nextUnplaced?.id ?? null);
              }}
              className="flex min-h-[110px] flex-col items-start gap-2 border border-[#141413] bg-white p-3 text-left hover:bg-[#FAF9F6]"
            >
              <div className="font-mono text-[11px] font-bold uppercase" style={{ color: accent }}>
                {b.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bucketItems.map((bi) => {
                  const ok = !checked || bi.bucketId === b.id;
                  return (
                    <span
                      key={bi.id}
                      className={`border px-2 py-0.5 text-[11px] ${
                        checked
                          ? ok
                            ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                            : 'border-[#D9381E] bg-[#FEF2F2] text-[#D9381E]'
                          : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413]'
                      }`}
                    >
                      <RichTextWithMath text={formatChemicalText(bi.label)} />
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={!allPlaced}
          onClick={() => {
            setChecked(true);
            if (allCorrect) {
              soundFX.victory();
              onWin(40);
            } else {
              soundFX.wrong();
            }
          }}
          className="border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-medium text-white disabled:opacity-40"
        >
          Verify Categories
        </button>

        {checked && (
          <span className="text-xs font-medium">
            {allCorrect ? (
              <span className="text-[#047857]">All {data.items.length} items sorted accurately (+40 XP)!</span>
            ) : (
              <span className="text-[#D9381E]">Red items belong in another bucket — tap them to move.</span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── UNIFIED GAME STAGE SHELL ───────────────────────── */
export function GameStage({ chapter, accent, onAwardXp }: GameStageProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [xpNotice, setXpNotice] = useState<string | null>(null);
  const [activeGame, setActiveGame] = useState<ArcadeGame>('match');
  const [showIframeArcade, setShowIframeArcade] = useState(false);
  const [muted, setMuted] = useState(() => soundFX.isMuted());

  useEffect(() => {
    if (chapter.gameConfig.mode !== 'iframe') return;
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isValidPlaygroundMessage(event.data)) return;
      if (event.data.chapterId !== chapter.id) return;

      onAwardXp(event.data.score, 'iframe-arcade');
      setXpNotice(`Received +${Math.round(event.data.score)} XP from Playground`);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [chapter.id, chapter.gameConfig.mode, onAwardXp]);

  const awardAndNotify = (score: number) => {
    onAwardXp(score, activeGame);
    setXpNotice(`Recorded ${Math.round(score)} XP`);
  };

  if (showIframeArcade && chapter.gameConfig.mode === 'iframe') {
    const cleanRel = chapter.gameConfig.path.replace(/^\//, '');
    const iframeSrc = `${import.meta.env.BASE_URL}${cleanRel}`;

    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#575651]">
            <Gamepad2 className="h-4 w-4 shrink-0" style={{ color: accent }} strokeWidth={1.5} />
            <span>
              <strong className="text-[#141413]">{chapter.gameConfig.title}</strong> • {chapter.gameConfig.instructions}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIframeArcade(false)}
              className="border border-[#141413] bg-white px-2.5 py-1 text-xs font-medium text-[#141413]"
            >
              Switch to 4-Game Puzzle Suite
            </button>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Reload</span>
            </button>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413]"
            >
              {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{expanded ? 'Exit Expand' : 'Expand'}</span>
            </button>
          </div>
        </div>

        <div className={expanded ? 'fixed inset-4 z-50 border-2 border-[#141413] bg-white shadow-2xl' : 'relative h-[520px] w-full overflow-hidden border border-[#141413] bg-white'}>
          {expanded && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="absolute right-3 top-3 z-10 border border-[#141413] bg-[#141413] px-3 py-1 text-xs font-medium text-[#FAF9F6]"
            >
              Close Fullscreen
            </button>
          )}
          <iframe
            key={reloadNonce}
            title={`${chapter.title} Interactive Game`}
            src={iframeSrc}
            sandbox="allow-scripts allow-same-origin"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* 8-Game Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {(
            [
              { id: 'match', label: 'Match the Following', icon: Layers },
              { id: 'crossword', label: 'Crossword', icon: Grid3X3 },
              { id: 'wordle', label: 'SciWordle', icon: SpellCheck2 },
              { id: 'sort', label: 'Category Sorter', icon: Tags },
              { id: 'sequence', label: 'Sequence Order', icon: ListOrdered },
              { id: 'fill', label: 'Fill the Blocks', icon: Puzzle },
              { id: 'treasure', label: 'Clue Treasure Hunt', icon: Compass },
              { id: 'sprint', label: 'Competitive Sprint', icon: Timer },
            ] as const
          ).map((g) => {
            const Icon = g.icon;
            const active = activeGame === g.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveGame(g.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                    : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{g.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted(soundFX.toggleMute())}
            aria-label={muted ? 'Unmute game sound effects' : 'Mute game sound effects'}
            className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#575651] hover:border-[#141413]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>
          {xpNotice && (
            <span className="inline-flex items-center gap-1 border border-[#047857] bg-[#ECFDF5] px-2.5 py-1 font-mono text-[11px] text-[#047857]">
              <CheckCircle2 className="h-3 w-3" /> {xpNotice}
            </span>
          )}
          {chapter.gameConfig.mode === 'iframe' && (
            <button
              type="button"
              onClick={() => setShowIframeArcade(true)}
              className="border border-[#15803D] bg-white px-2.5 py-1 text-xs font-medium text-[#15803D] hover:bg-[#15803D] hover:text-white"
            >
              Launch External Mini-Game
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${chapter.id}-${activeGame}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeGame === 'match' && <MatchGame chapter={chapter} accent={accent} onWin={awardAndNotify} />}
          {activeGame === 'crossword' && <CrosswordGame chapter={chapter} accent={accent} onWin={awardAndNotify} />}
          {activeGame === 'wordle' && <SciWordleGame chapter={chapter} accent={accent} onWin={awardAndNotify} />}
          {activeGame === 'sort' && <CategorySortGame chapter={chapter} accent={accent} onWin={awardAndNotify} />}
          {activeGame === 'sequence' && <SequencePuzzleGame chapter={chapter} onWin={awardAndNotify} />}
          {activeGame === 'fill' && <FillBlocksGame chapter={chapter} onWin={awardAndNotify} />}
          {activeGame === 'treasure' && <TreasureHuntGame chapter={chapter} onWin={awardAndNotify} />}
          {activeGame === 'sprint' && <CompetitiveSprint chapter={chapter} onWin={awardAndNotify} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
