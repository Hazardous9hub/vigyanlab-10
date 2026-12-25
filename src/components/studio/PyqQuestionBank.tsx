import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CHAPTER_SUMMARIES } from '@/data/chaptersIndex';
import { loadSamplePyqs } from '@/data/extracted';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { buildNonSpoilerHint, formatChemicalText } from '@/lib/formatChemicalMath';
import type { MarkWeight, SamplePaperPyqItem } from '@/types/vigyan';
import { RichTextWithMath } from '../KatexFormula';
import { DoodleMarginCue } from './DoodleMarginCue';

const STORAGE_KEY = 'vigyanlab10_pyq_notes_v1';

interface SavedPyqState {
  solved: Record<string, boolean>;
  drafts: Record<string, string>;
}

function loadSavedState(): SavedPyqState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedPyqState>;
      return {
        solved: parsed.solved ?? {},
        drafts: parsed.drafts ?? {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return { solved: {}, drafts: {} };
}

interface PyqQuestionBankProps {
  /** Omit to browse all 13 chapters globally. */
  chapterId?: number;
  accent?: string;
  onToggleSolved?: (pyq: SamplePaperPyqItem, solved: boolean) => void;
}

const MARK_TABS: Array<{ id: 'all' | MarkWeight; label: string }> = [
  { id: 'all', label: 'All Marks' },
  { id: 1, label: '1 Mark' },
  { id: 2, label: '2 Marks' },
  { id: 3, label: '3 Marks' },
  { id: 4, label: '4 Marks (Case)' },
  { id: 5, label: '5 Marks' },
];

export function PyqQuestionBank({ chapterId, accent = '#1D4ED8', onToggleSolved }: PyqQuestionBankProps) {
  const reducedMotion = useReducedMotion();
  const [pyqs, setPyqs] = useState<SamplePaperPyqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [markFilter, setMarkFilter] = useState<'all' | MarkWeight>('all');
  const [paperFilter, setPaperFilter] = useState<string>('all');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>(chapterId ?? 'all');
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openDrafts, setOpenDrafts] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<SavedPyqState>(loadSavedState);

  useEffect(() => {
    let cancelled = false;
    void loadSamplePyqs()
      .then((list) => {
        if (!cancelled) {
          setPyqs(list);
          setLoadError(null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not load the PYQ question bank. Please refresh and try again.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // ignore quota issues
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const chapterScopedCount = useMemo(() => {
    const chTarget = chapterId ?? chapterFilter;
    return chTarget === 'all' ? pyqs.length : pyqs.filter((q) => q.chapterId === chTarget).length;
  }, [pyqs, chapterId, chapterFilter]);

  const paperCodes = useMemo(
    () => Array.from(new Set(pyqs.map((q) => q.paperCode))).sort(),
    [pyqs],
  );

  const filtered = useMemo(() => {
    const chTarget = chapterId ?? chapterFilter;
    return pyqs.filter((q) => {
      if (chTarget !== 'all' && q.chapterId !== chTarget) return false;
      if (markFilter !== 'all' && q.marks !== markFilter) return false;
      if (paperFilter !== 'all' && q.paperCode !== paperFilter) return false;
      return true;
    });
  }, [pyqs, chapterId, chapterFilter, markFilter, paperFilter]);

  const solvedCount = filtered.filter((q) => saved.solved[q.id]).length;

  return (
    <div className="journal-lined flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-[var(--journal-ink)] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
        <div className="flex items-center gap-2.5">
          <DoodleMarginCue kind="note" color={accent} className="h-7 w-7" />
          <div>
            <h3 className="text-base font-bold text-[var(--journal-ink)]">
              <span className="marker-blue">Board &amp; Sample Paper PYQs</span>
              {chapterId ? ` — Ch. ${chapterId}` : ' — Full Archive'}
            </h3>
            <p className="text-xs text-[var(--journal-muted)]">
              Questions only for personal practice (1M, 2M, 3M, 4M Case-Based &amp; 5M) — optional hidden hints included, zero spoiler answers.
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-green)] px-3 py-1 font-mono text-xs font-bold text-[#065F46]">
            <DoodleIcon name="check" size={14} strokeWidth={3.5} />
            Solved: {solvedCount}/{filtered.length}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)]"
          >
            <DoodleIcon name="printer" size={15} strokeWidth={3.2} />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="no-print flex flex-col gap-2.5">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
          {MARK_TABS.map((tab) => {
            const active = markFilter === tab.id;
            return (
              <button
                key={String(tab.id)}
                type="button"
                aria-pressed={active}
                onClick={() => setMarkFilter(tab.id)}
                className="relative shrink-0 rounded-full border border-[var(--journal-ink)] px-3.5 py-1.5 text-xs font-bold transition-colors"
                style={active ? { color: '#FFFFFF', borderColor: accent } : { color: 'var(--journal-ink)', backgroundColor: 'var(--journal-surface)' }}
              >
                {active && !reducedMotion && (
                  <motion.span
                    layoutId={`pyq-mark-pill-${chapterId ?? 'all'}`}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
                {active && reducedMotion && (
                  <span
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter PYQs by paper code"
            value={paperFilter}
            onChange={(e) => setPaperFilter(e.target.value)}
            className="min-h-[38px] rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-semibold text-[var(--journal-ink)]"
          >
            <option value="all">All Papers ({chapterScopedCount})</option>
            {paperCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>

          {!chapterId && (
            <select
              aria-label="Filter PYQs by chapter"
              value={String(chapterFilter)}
              onChange={(e) => setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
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
      </div>

      {/* Question Cards (Questions Only + Hidden Hint + Personal Scratchpad) */}
      {loading ? (
        <div className="journal-card p-6 text-xs text-[var(--journal-muted)]">Loading extracted CBSE sample &amp; board papers…</div>
      ) : loadError ? (
        <div role="alert" className="journal-card border-[#DC2626] p-6 text-xs font-semibold text-[#DC2626]">
          {loadError}
        </div>
      ) : filtered.length === 0 ? (
        <div className="journal-card p-5 text-xs text-[var(--journal-muted)]">
          No PYQs match those filters. Switch to <strong>All Marks</strong> or <strong>All Papers</strong> to view more questions.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((q, idx) => {
            const isSolved = Boolean(saved.solved[q.id]);
            const showHint = Boolean(openHints[q.id]);
            const showDraft = Boolean(openDrafts[q.id]);
            const hintText = q.hint ?? buildNonSpoilerHint(q.chapterId, q.question);

            return (
              <article
                key={q.id}
                className="print-pyq-card journal-card flex min-w-0 flex-col gap-2.5 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                    <span className="rounded-full px-2.5 py-0.5 text-white" style={{ backgroundColor: accent }}>
                      {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                      {q.marks === 4 ? ' • Case' : ''}
                    </span>
                    <span className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-2.5 py-0.5 text-[var(--journal-ink)]">
                      {q.paperCode}
                    </span>
                    <span className="rounded-full bg-[var(--journal-wash)] px-2 py-0.5 text-[var(--journal-muted)]">
                      Ch. {q.chapterId} • Q{idx + 1}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isSolved}
                    onClick={() => {
                      const nextSolved = !isSolved;
                      setSaved((prev) => ({
                        ...prev,
                        solved: { ...prev.solved, [q.id]: nextSolved },
                      }));
                      onToggleSolved?.(q, nextSolved);
                    }}
                    className={`no-print inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      isSolved
                        ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[var(--journal-border)] bg-[var(--journal-surface)] text-[var(--journal-muted)] hover:border-[var(--journal-ink)] hover:text-[var(--journal-ink)]'
                    }`}
                  >
                    <DoodleIcon name="check" size={14} strokeWidth={3.5} />
                    <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
                  </button>
                </div>

                <p className="text-[13.5px] font-medium leading-relaxed text-[var(--journal-ink)]">
                  <RichTextWithMath text={formatChemicalText(q.question)} />
                </p>

                {/* Hidden Optional Hint + Rough-Work Scratchpad toggles */}
                <div className="no-print flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    aria-expanded={showHint}
                    onClick={() => setOpenHints((p) => ({ ...p, [q.id]: !showHint }))}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-semibold text-[var(--journal-ink)] hover:bg-[var(--marker-amber)]"
                  >
                    <DoodleIcon name="circle-question-mark" size={15} strokeWidth={3.2} className="text-[#B45309]" />
                    <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>

                  <button
                    type="button"
                    aria-expanded={showDraft}
                    onClick={() => setOpenDrafts((p) => ({ ...p, [q.id]: !showDraft }))}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-1 text-xs font-semibold text-[var(--journal-ink)] hover:border-[var(--journal-ink)]"
                  >
                    <DoodleIcon name="pen" size={14} strokeWidth={3.2} />
                    <span>{showDraft ? 'Hide Rough Work' : 'Rough Work Pad'}</span>
                  </button>
                </div>

                {showHint && (
                  <div className="no-print rounded-xl border-l-4 border-[#B45309] bg-[var(--marker-amber)] px-3 py-2 text-xs leading-relaxed text-[var(--journal-ink)]">
                    <strong>Hint (no answer shown): </strong>
                    {hintText}
                  </div>
                )}

                {showDraft && (
                  <div className="no-print">
                    <label htmlFor={`draft-${q.id}`} className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[var(--journal-muted)]">
                      <DoodleIcon name="file-text" size={13} strokeWidth={3.2} /> Personal Rough Work (saved privately on your device)
                    </label>
                    <textarea
                      id={`draft-${q.id}`}
                      rows={3}
                      value={saved.drafts[q.id] ?? ''}
                      onChange={(e) =>
                        setSaved((prev) => ({
                          ...prev,
                          drafts: { ...prev.drafts, [q.id]: e.target.value },
                        }))
                      }
                      placeholder="Write your equations, diagram notes, or reasoning steps here…"
                      className="w-full rounded-xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-surface)] p-2.5 text-xs text-[var(--journal-ink)] focus:border-[var(--journal-ink)] focus:outline-none"
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
