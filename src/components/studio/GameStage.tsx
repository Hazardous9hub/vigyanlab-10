import { useEffect, useState } from 'react';
import { CheckCircle2, Gamepad2, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import type { ChapterMeta, PlaygroundXpMessage } from '../../types/vigyan';
import { KatexFormula } from '../KatexFormula';

interface GameStageProps {
  chapter: ChapterMeta;
  accent: string;
  onAwardXp: (score: number) => void;
}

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

function NativeConceptPuzzle({
  chapter,
  accent,
  onAwardXp,
}: {
  chapter: ChapterMeta;
  accent: string;
  onAwardXp: (score: number) => void;
}) {
  const puzzles = chapter.whyDrawers;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);

  // Build deterministic 3-option challenge from chapter drawers & equations
  const activeDrawer = puzzles[idx % Math.max(1, puzzles.length)];
  const distractors = [
    'Energy or mass is destroyed spontaneously during the reaction.',
    'Temperature and catalyst have no effect on particle collisions or equilibrium.',
  ];
  const options = activeDrawer
    ? [
        { text: activeDrawer.answer, correct: true },
        { text: distractors[0], correct: false },
        { text: distractors[1], correct: false },
      ].sort((a, b) => ((a.text.length + idx) % 3) - ((b.text.length + idx) % 3))
    : [];

  const handleSelect = (optIdx: number, isCorrect: boolean) => {
    setPicked(optIdx);
    if (isCorrect) {
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);
      onAwardXp(Math.min(100, nextSolved * 40));
    }
  };

  if (!activeDrawer) {
    return (
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-6 text-sm text-[#575651]">
        Puzzle prompts are ready in the Slides tab.
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
            Native 2D Reasoning Puzzle • {chapter.gameConfig.title}
          </div>
          <p className="mt-1 text-xs text-[#575651]">{chapter.gameConfig.instructions}</p>
        </div>
        <span className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-xs text-[#047857]">
          Solved: {solvedCount}
        </span>
      </div>

      <div className="border border-[#141413] bg-white p-4">
        <div className="font-mono text-[10px] uppercase text-[#575651]">
          Scenario {idx + 1} of {puzzles.length}
        </div>
        <h3 className="mt-1 text-sm font-semibold text-[#141413]">{activeDrawer.question}</h3>
        {activeDrawer.answerLatex && (
          <div className="mt-2 overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
            <KatexFormula latex={activeDrawer.answerLatex} displayMode />
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2">
          {options.map((opt, optIdx) => {
            const isSelected = picked === optIdx;
            let cls = 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]';
            if (isSelected && opt.correct) {
              cls = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
            } else if (isSelected && !opt.correct) {
              cls = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';
            }
            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => handleSelect(optIdx, opt.correct)}
                className={`border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors ${cls}`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-[#575651]">
            {picked !== null && options[picked]?.correct
              ? 'Verified scientific explanation (+40 XP).'
              : picked !== null
                ? 'Not quite — check NCERT first principles and try again.'
                : 'Select the scientifically accurate explanation.'}
          </span>
          {puzzles.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                setIdx((prev) => (prev + 1) % puzzles.length);
              }}
              className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#FAF9F6]"
            >
              Next Prompt
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GameStage({ chapter, accent, onAwardXp }: GameStageProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [xpNotice, setXpNotice] = useState<string | null>(null);

  useEffect(() => {
    if (chapter.gameConfig.mode !== 'iframe') return;
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isValidPlaygroundMessage(event.data)) return;
      if (event.data.chapterId !== chapter.id) return;

      onAwardXp(event.data.score);
      setXpNotice(`Received +${Math.round(event.data.score)} XP from Playground`);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [chapter.id, chapter.gameConfig.mode, onAwardXp]);

  if (chapter.gameConfig.mode === 'native') {
    return (
      <NativeConceptPuzzle
        chapter={chapter}
        accent={accent}
        onAwardXp={(score) => {
          onAwardXp(score);
          setXpNotice(`Recorded ${Math.round(score)} XP`);
        }}
      />
    );
  }

  const cleanRel = chapter.gameConfig.path.replace(/^\//, '');
  const iframeSrc = `${import.meta.env.BASE_URL}${cleanRel}`;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#575651]">
          <Gamepad2 className="h-4 w-4 shrink-0" style={{ color: accent }} strokeWidth={1.5} />
          <span>
            <strong className="text-[#141413]">{chapter.gameConfig.title}</strong> •{' '}
            {chapter.gameConfig.instructions}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {xpNotice && (
            <span className="inline-flex items-center gap-1 border border-[#047857] bg-[#047857]/10 px-2 py-0.5 font-mono text-[11px] text-[#047857]">
              <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
              <span>{xpNotice}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413] hover:border-[#141413]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413] hover:border-[#141413]"
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Exit Expand</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div
        className={
          expanded
            ? 'fixed inset-4 z-50 border-2 border-[#141413] bg-white shadow-2xl'
            : 'relative h-[520px] w-full overflow-hidden border border-[#141413] bg-white'
        }
      >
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
