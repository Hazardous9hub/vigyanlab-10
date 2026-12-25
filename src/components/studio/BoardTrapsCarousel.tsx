import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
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
    <div className="border border-[#141413] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#D9381E]">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>CBSE Board Exam Traps &amp; Examiner Secrets ({idx + 1}/{traps.length})</span>
          </div>
          <h4 className="mt-0.5 text-sm font-semibold text-[#141413]">
            Avoid Common Board Mistakes Before Solving PYQs
          </h4>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIdx((p) => (p - 1 + traps.length) % traps.length)}
            aria-label="Previous board trap"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#141413] bg-white text-[#141413] hover:bg-[#141413] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((p) => (p + 1) % traps.length)}
            aria-label="Next board trap"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#141413] bg-white text-[#141413] hover:bg-[#141413] hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="border border-[#D9381E]/40 bg-white p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase text-[#D9381E]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Common Student Trap</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#141413]">
            <RichTextWithMath text={active.trap} />
          </p>
        </div>

        <div className="border border-[#047857]/40 bg-white p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase text-[#047857]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>NCERT Scientific Reality</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#141413]">
            <RichTextWithMath text={active.reality} />
          </p>
        </div>
      </div>

      <div
        className="mt-3 border-l-4 bg-white px-3.5 py-2.5 text-xs text-[#141413]"
        style={{ borderColor: accent }}
      >
        <strong style={{ color: accent }}>Examiner Tip: </strong>
        <RichTextWithMath text={active.cbseTip} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {traps.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setIdx(i)}
            className={`border px-2 py-0.5 font-mono text-[10px] ${
              i === idx ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-white text-[#575651]'
            }`}
          >
            Trap {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
