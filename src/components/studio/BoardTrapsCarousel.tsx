import { useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BoardTrapItem } from '../../types/vigyan';
import { RichTextWithMath } from '../KatexFormula';

interface BoardTrapsCarouselProps {
  traps: BoardTrapItem[];
  accent: string;
}

export function BoardTrapsCarousel({ traps, accent }: BoardTrapsCarouselProps) {
  const [idx, setIdx] = useState(0);
  if (traps.length === 0) return null;

  const active = traps[idx] ?? traps[0];
  if (!active) return null;

  return (
    <div className="journal-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#D9381E]">
            <DoodleIcon name="warning" size={16} strokeWidth={3.2} />
            <span>CBSE Board Exam Traps ({idx + 1}/{traps.length})</span>
          </div>
          <h4 className="mt-0.5 text-sm font-extrabold text-[var(--journal-ink)]">
            Avoid Common Mistakes While Solving PYQs
          </h4>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIdx((p) => (p - 1 + traps.length) % traps.length)}
            aria-label="Previous board trap"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((p) => (p + 1) % traps.length)}
            aria-label="Next board trap"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border-2 border-dashed border-[#D9381E]/60 bg-[var(--marker-rose)] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#D9381E]">
            <DoodleIcon name="circle-alert" size={15} strokeWidth={3.2} />
            <span>Common Student Trap</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--journal-ink)]">
            <RichTextWithMath text={active.trap} />
          </p>
        </div>

        <div className="rounded-xl border-2 border-dashed border-[#047857]/60 bg-[var(--marker-green)] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#047857]">
            <DoodleIcon name="check" size={15} strokeWidth={3.5} />
            <span>NCERT Scientific Reality</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--journal-ink)]">
            <RichTextWithMath text={active.reality} />
          </p>
        </div>
      </div>

      <div
        className="mt-3 rounded-xl border-l-4 bg-[var(--journal-wash)] px-3.5 py-2.5 text-xs text-[var(--journal-ink)]"
        style={{ borderColor: accent }}
      >
        <strong style={{ color: accent }}>Examiner Tip: </strong>
        <RichTextWithMath text={active.cbseTip} />
      </div>
    </div>
  );
}
