import { useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CheckCircle2, HelpCircle, ListOrdered, RotateCcw } from 'lucide-react';
import type { BoardPyqItem, ChapterMeta } from '../../types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';

function splitSolvingSteps(answer: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inMath = false;
  for (let i = 0; i < answer.length; i++) {
    const ch = answer[i];
    if (ch === '$') inMath = !inMath;
    current += ch;
    if (!inMath && (ch === '.' || ch === ';') && (answer[i + 1] === ' ' || i === answer.length - 1)) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = '';
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length > 0 ? parts : [answer];
}

interface PyqPracticeBoardProps {
  chapter: ChapterMeta;
  accent: string;
  onAttempt: (pyqId: string, score: number, isCorrect: boolean, attemptsCount: number) => void;
}

export function PyqPracticeBoard({ chapter, accent, onAttempt }: PyqPracticeBoardProps) {
  const [markFilter, setMarkFilter] = useState<'all' | '1' | '2-3' | '5'>('all');
  const [selectedOpts, setSelectedOpts] = useState<Record<string, number>>({});
  const [attemptCounts, setAttemptCounts] = useState<Record<string, number>>({});
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const [answerOpen, setAnswerOpen] = useState<Record<string, boolean>>({});
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const [studentDrafts, setStudentDrafts] = useState<Record<string, string>>({});
  const [revealedStepCounts, setRevealedStepCounts] = useState<Record<string, number>>({});

  const pyqs: BoardPyqItem[] = chapter.pyqs ?? [];

  const filtered = pyqs.filter((item) => {
    if (markFilter === 'all') return true;
    if (markFilter === '1') return item.marks === 1;
    if (markFilter === '2-3') return item.marks === 2 || item.marks === 3;
    return item.marks === 5;
  });

  const masteredCount = Object.values(masteredIds).filter(Boolean).length;

  const handleMcqPick = (item: BoardPyqItem, optIdx: number) => {
    const nextAttempts = (attemptCounts[item.id] ?? 0) + 1;
    setAttemptCounts((prev) => ({ ...prev, [item.id]: nextAttempts }));
    setSelectedOpts((prev) => ({ ...prev, [item.id]: optIdx }));

    const isRight = optIdx === item.correctIndex;
    if (isRight) {
      setMasteredIds((prev) => ({ ...prev, [item.id]: true }));
      onAttempt(item.id, item.marks * 15, true, nextAttempts);
    } else {
      setHintOpen((prev) => ({ ...prev, [item.id]: true }));
      onAttempt(item.id, 0, false, nextAttempts);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header & Mark Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <h3 className="text-base font-semibold text-[#141413]">
            Previous-Year CBSE Board Questions (With Hints &amp; Solutions)
          </h3>
          <p className="mt-1 text-xs text-[#575651]">
            Earn XP on right answers; wrong attempts unlock guided NCERT hints so you can practice again right away.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 border border-[#047857]/40 bg-[#ECFDF5] px-2.5 py-1 font-mono text-xs text-[#047857]">
            <DoodleIcon name="clipboard-check" size={15} strokeWidth={3.2} />
            <span>Mastered: {masteredCount}/{pyqs.length}</span>
          </span>

          <div className="flex max-w-full flex-nowrap overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
            {(
              [
                { id: 'all', label: 'All' },
                { id: '1', label: '1M MCQ' },
                { id: '2-3', label: '2–3M Short' },
                { id: '5', label: '5M Long' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={markFilter === f.id}
                onClick={() => setMarkFilter(f.id)}
                className={`shrink-0 px-2.5 py-1.5 font-medium transition-colors ${
                  markFilter === f.id ? 'bg-[#141413] text-white' : 'text-[#575651] hover:text-[#141413]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PYQ Question Cards */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filtered.map((item, idx) => {
            const isMcq = Boolean(item.options && item.correctIndex !== undefined);
            const picked = selectedOpts[item.id];
            const isRight = isMcq && picked === item.correctIndex;
            const isWrong = isMcq && picked !== undefined && !isRight;
            const showAns = Boolean(answerOpen[item.id]) || isRight;
            const showHint = Boolean(hintOpen[item.id]) || isWrong;
            const mastered = Boolean(masteredIds[item.id]);

            return (
              <article key={item.id} className="min-w-0 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="border border-[#141413] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold">
                      {item.year}
                    </span>
                    <span
                      className="border border-[#E5E3DC] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold"
                      style={{ color: accent }}
                    >
                      {item.marks} {item.marks === 1 ? 'Mark MCQ' : 'Marks'}
                    </span>
                    <span className="font-mono text-[10px] text-[#575651]">Q{idx + 1}</span>
                  </div>

                  {mastered && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mastered (+{item.marks * 15} XP)
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-semibold leading-snug text-[#141413]">
                  <RichTextWithMath text={item.question} />
                </h4>

                {/* MCQ Options vs Descriptive Actions */}
                {isMcq && item.options ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {item.options.map((opt, oIdx) => {
                      const chosenThis = picked === oIdx;
                      const correctThis = oIdx === item.correctIndex;
                      let cls = 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]';
                      if (chosenThis && correctThis) {
                        cls = 'border-[#047857] bg-[#047857]/10 text-[#047857] font-semibold';
                      } else if (chosenThis && !correctThis) {
                        cls = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleMcqPick(item, oIdx)}
                          className={`border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                        >
                          <RichTextWithMath text={opt} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    <div>
                      <label
                        htmlFor={`pyq-draft-${item.id}`}
                        className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#575651]"
                      >
                        Your Answer / Working Steps
                      </label>
                      <textarea
                        id={`pyq-draft-${item.id}`}
                        rows={3}
                        value={studentDrafts[item.id] ?? ''}
                        onChange={(e) =>
                          setStudentDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Type your step-by-step answer, formula, or reasoning before checking…"
                        className="w-full border border-[#E5E3DC] bg-white px-3 py-2 text-xs text-[#141413] placeholder:text-[#575651]/70 focus:border-[#141413] focus:outline-none"
                      />
                    </div>

                    {(() => {
                      const steps = splitSolvingSteps(item.answer);
                      const revealed = revealedStepCounts[item.id] ?? 0;
                      return (
                        <>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setHintOpen((p) => ({ ...p, [item.id]: !showHint }))}
                              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
                            >
                              <HelpCircle className="h-3.5 w-3.5 text-[#B45309]" />
                              <span>{showHint ? 'Hide Hint' : 'NCERT Hint'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setRevealedStepCounts((p) => ({
                                  ...p,
                                  [item.id]: Math.min(steps.length, (p[item.id] ?? 0) + 1),
                                }))
                              }
                              disabled={revealed >= steps.length}
                              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-50"
                            >
                              <ListOrdered className="h-3.5 w-3.5 text-[#1D4ED8]" />
                              <span>
                                {revealed === 0
                                  ? `Learn Step-by-Step (0/${steps.length})`
                                  : revealed < steps.length
                                    ? `Next Solving Step (${revealed}/${steps.length})`
                                    : `All ${steps.length} Steps Shown`}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const nextOpen = !showAns;
                                setAnswerOpen((p) => ({ ...p, [item.id]: nextOpen }));
                                if (nextOpen && !mastered) {
                                  const nextAttempts = (attemptCounts[item.id] ?? 0) + 1;
                                  setAttemptCounts((p) => ({ ...p, [item.id]: nextAttempts }));
                                  setMasteredIds((p) => ({ ...p, [item.id]: true }));
                                  onAttempt(item.id, item.marks * 15, true, nextAttempts);
                                }
                              }}
                              className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-white"
                            >
                              {showAns ? 'Hide Marking Answer' : 'Check & Mark Solved (+XP)'}
                            </button>

                            {(studentDrafts[item.id] || revealed > 0 || showAns) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setStudentDrafts((p) => ({ ...p, [item.id]: '' }));
                                  setRevealedStepCounts((p) => ({ ...p, [item.id]: 0 }));
                                  setAnswerOpen((p) => ({ ...p, [item.id]: false }));
                                }}
                                className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-xs text-[#575651] hover:border-[#141413] hover:text-[#141413]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Practice Again</span>
                              </button>
                            )}
                          </div>

                          {revealed > 0 && !showAns && (
                            <div className="border border-[#1D4ED8]/30 bg-white p-3 text-xs">
                              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">
                                Guided Solving Steps ({revealed}/{steps.length})
                              </div>
                              <ol className="list-decimal space-y-1 pl-4 text-[#141413]">
                                {steps.slice(0, revealed).map((st, sIdx) => (
                                  <li key={sIdx}>
                                    <RichTextWithMath text={st} />
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}

                {isWrong && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D9381E]">
                    <span>Not quite — check the NCERT hint below and practice again.</span>
                    <button
                      type="button"
                      onClick={() => setSelectedOpts((p) => {
                        const copy = { ...p };
                        delete copy[item.id];
                        return copy;
                      })}
                      className="inline-flex items-center gap-1 border border-[#D9381E] bg-white px-2.5 py-1 text-[11px] font-medium text-[#D9381E]"
                    >
                      <RotateCcw className="h-3 w-3" /> Practice Again
                    </button>
                  </div>
                )}

                {showHint && (
                  <div className="mt-3 flex items-start gap-2 border border-[#B45309]/40 bg-white p-3 text-xs text-[#575651]">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                    <span>
                      <strong className="text-[#141413]">Hint: </strong>
                      <RichTextWithMath text={item.hint} />
                    </span>
                  </div>
                )}

                {showAns && (
                  <div className="mt-3 border border-[#047857]/40 bg-white p-3 text-xs leading-relaxed text-[#141413]">
                    <div className="font-mono text-[10px] uppercase text-[#047857]">
                      CBSE Board Marking Answer
                    </div>
                    {item.answerLatex && (
                      <div className="mt-1.5 overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
                        <KatexFormula latex={item.answerLatex} displayMode />
                      </div>
                    )}
                    <p className="mt-1.5">
                      <RichTextWithMath text={item.answer} />
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs text-[#575651]">
          No questions match that mark filter — switch to All to view the full bank.
        </div>
      )}

      {/* Balanced Equations Reference Grid */}
      <div className="border-t border-[#E5E3DC] pt-4">
        <div className="mb-2 text-xs font-semibold text-[#575651]">
          Formula &amp; Equation Reference ({chapter.equations.length})
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {chapter.equations.map((eq, idx) => (
            <div key={idx} className="min-w-0 border border-[#E5E3DC] bg-[#FAF9F6] p-3.5">
              <div className="text-xs font-semibold text-[#141413]">
                <RichTextWithMath text={eq.label} />
              </div>
              <div className="mt-2 overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2">
                <KatexFormula latex={eq.latex} displayMode />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
