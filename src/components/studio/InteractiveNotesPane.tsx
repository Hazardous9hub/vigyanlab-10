import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatChemicalText } from '@/lib/formatChemicalMath';
import type { ChapterMeta, NoteBlock, VigyanProgress } from '@/types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';
import { DoodleMarginCue } from './DoodleMarginCue';

interface InteractiveNotesPaneProps {
  chapter: ChapterMeta;
  notes: NoteBlock[];
  accent: string;
  progress: VigyanProgress;
  onMarkNoteRead: (noteId: string) => void;
  onJumpToExperiments?: () => void;
}

interface ParallaxNoteCardProps {
  block: NoteBlock;
  index: number;
  total: number;
  accent: string;
  isRead: boolean;
  reducedMotion: boolean;
  onMarkNoteRead: (id: string) => void;
  onJumpToExperiments?: () => void;
}

/**
 * Dynamic-height sequential note card with ZERO overlap / ZERO ghost bleed-through.
 * Uses GPU-only scroll-linked parallax on the card (gentle rise) and margin doodle (subtle drift),
 * keeping every card 100% solid opaque and fully readable regardless of height.
 */
function ParallaxNoteCard({
  block,
  index,
  total,
  accent,
  isRead,
  reducedMotion,
  onMarkNoteRead,
  onJumpToExperiments,
}: ParallaxNoteCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  });

  // Subtle parallax depth: card settles cleanly at 100% scale; doodle floats slightly opposite
  const cardY = useTransform(scrollYProgress, [0, 0.22, 0.85, 1], [18, 0, 0, -8]);
  const doodleY = useTransform(scrollYProgress, [0, 1], [12, -14]);

  return (
    <div ref={wrapRef} className="min-w-0">
      <motion.article
        style={reducedMotion ? undefined : { y: cardY }}
        className="journal-card relative min-w-0 bg-[var(--journal-surface)] p-4 opacity-100 sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                NOTE {String(block.order).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              {isRead && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-green)] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                  <DoodleIcon name="check" size={12} strokeWidth={3.5} /> Got it
                </span>
              )}
            </div>
            <h3 className="mt-2 break-words text-base font-extrabold leading-snug text-[var(--journal-ink)]">
              <span className={index % 2 === 0 ? 'marker-blue' : 'marker-green'}>
                {block.heading}
              </span>
            </h3>
          </div>

          <motion.div
            style={reducedMotion ? undefined : { y: doodleY }}
            className="shrink-0"
          >
            <DoodleMarginCue kind={block.doodleKey} color={accent} className="h-7 w-7" />
          </motion.div>
        </div>

        {/* Clean sequential paragraphs (<70ch reading measure, full natural height) */}
        {block.paragraphs.length > 0 && (
          <div className="mt-3 max-w-[70ch] space-y-2.5 text-[13.5px] leading-relaxed text-[var(--journal-ink)]">
            {block.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="break-words">
                <RichTextWithMath text={formatChemicalText(p)} />
              </p>
            ))}
          </div>
        )}

        {/* Crisp bullet takeaways */}
        {block.bullets.length > 0 && (
          <ul className="mt-3 space-y-1.5 rounded-xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-[13px] leading-relaxed text-[var(--journal-ink)]">
            {block.bullets.map((b, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">
                  <RichTextWithMath text={formatChemicalText(b)} />
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* Bottom action strip */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--journal-border)] pt-2.5">
          <button
            type="button"
            aria-pressed={isRead}
            onClick={() => onMarkNoteRead(block.id)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-bold transition-colors ${
              isRead
                ? 'border-[#047857] bg-[var(--marker-green)] text-[#065F46]'
                : 'border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] hover:bg-[var(--journal-wash)]'
            }`}
          >
            <DoodleIcon name="check" size={14} strokeWidth={3.5} />
            <span>{isRead ? 'Marked Read' : 'Mark as Read'}</span>
          </button>

          {onJumpToExperiments && (
            <button
              type="button"
              onClick={onJumpToExperiments}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-extrabold hover:underline"
              style={{ color: accent }}
            >
              <DoodleIcon name="flask" size={14} strokeWidth={3.2} />
              <span>See Activity</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </motion.article>
    </div>
  );
}

export function InteractiveNotesPane({
  chapter,
  notes,
  accent,
  progress,
  onMarkNoteRead,
  onJumpToExperiments,
}: InteractiveNotesPaneProps) {
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [expandedEqs, setExpandedEqs] = useState(true);

  const { scrollYProgress } = useScroll({
    target: scrollWrapRef,
    offset: ['start start', 'end end'],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const readCount = notes.filter((n) => progress.slidesReadIds.includes(n.id)).length;

  return (
    <div ref={scrollWrapRef} className="min-w-0 space-y-4">
      {/* Sticky Field Journal Reading Header */}
      <div className="sticky top-[calc(var(--nav-h,72px)+8px)] z-20 rounded-2xl border-2 border-[var(--journal-ink)] bg-[var(--journal-header)] p-3 shadow-[3px_3px_0_var(--journal-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              <DoodleIcon name="notebook" size={14} strokeWidth={3.2} className="text-white" />
              <span>Chapter {chapter.id} Notes</span>
            </span>
            <span className="font-mono text-[11px] font-bold text-[var(--journal-muted)] tabular-nums">
              {readCount}/{notes.length} read
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpandedEqs((p) => !p)}
              className="rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--journal-ink)]"
            >
              {expandedEqs ? 'Hide Formulas' : 'Show Formulas'}
            </button>
            {onJumpToExperiments && (
              <button
                type="button"
                onClick={onJumpToExperiments}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--journal-ink)] px-2.5 py-1 text-[11px] font-bold text-[var(--journal-paper)] lg:hidden"
              >
                <DoodleIcon name="flask" size={13} strokeWidth={3.2} />
                <span>Experiments</span>
              </button>
            )}
          </div>
        </div>

        {/* Continuous scroll progress bar (GPU scaleX, zero re-renders) */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--journal-rule)]">
          <motion.div
            style={{ scaleX, transformOrigin: '0% 50%', backgroundColor: accent }}
            className="h-full w-full rounded-full"
          />
        </div>
      </div>

      {/* Quick Chapter Equations Ribbon (KaTeX) */}
      {expandedEqs && chapter.equations.length > 0 && (
        <div className="journal-dashed min-w-0 bg-[var(--journal-wash)] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[var(--journal-ink)]">
            <DoodleIcon name="book-open" size={16} strokeWidth={3.2} style={{ color: accent }} />
            <span className="marker-amber">Key Formulas &amp; Reactions</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {chapter.equations.map((eq, idx) => (
              <div
                key={idx}
                className="min-w-0 overflow-x-auto rounded-xl border border-[var(--journal-border)] bg-[var(--journal-surface)] px-3 py-2"
              >
                <div className="text-[11px] font-semibold text-[var(--journal-muted)]">
                  <RichTextWithMath text={eq.label} />
                </div>
                <div className="mt-1 font-bold">
                  <KatexFormula latex={eq.latex} displayMode />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clean Sequential Notes — Dynamic Height, ZERO Ghost Overlap */}
      <div className="journal-lined space-y-4 rounded-2xl border-2 border-dashed border-[var(--journal-border)] p-3 sm:p-4">
        {notes.map((block, idx) => (
          <ParallaxNoteCard
            key={block.id}
            block={block}
            index={idx}
            total={notes.length}
            accent={accent}
            isRead={progress.slidesReadIds.includes(block.id)}
            reducedMotion={reducedMotion}
            onMarkNoteRead={onMarkNoteRead}
            onJumpToExperiments={onJumpToExperiments}
          />
        ))}

        {/* Companion quick conceptual takeaways */}
        {chapter.slides.length > 0 && (
          <div className="journal-card min-w-0 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[var(--journal-ink)]">
              <DoodleIcon name="bookmark" size={16} strokeWidth={3.2} style={{ color: accent }} />
              <span className="marker-amber">Quick Revision Takeaways ({chapter.slides.length})</span>
            </div>
            <div className="space-y-2.5">
              {chapter.slides.map((s) => (
                <div
                  key={s.id}
                  className="min-w-0 rounded-xl border border-[var(--journal-rule)] bg-[var(--journal-wash)] p-3"
                >
                  <div className="text-xs font-bold text-[var(--journal-ink)]">{s.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--journal-muted)]">
                    <RichTextWithMath text={s.body} />
                  </p>
                  {s.formulaLatex && (
                    <div className="mt-2 overflow-x-auto rounded-lg border border-[var(--journal-border)] bg-[var(--journal-surface)] px-2.5 py-1.5 font-bold">
                      <KatexFormula latex={s.formulaLatex} displayMode />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
