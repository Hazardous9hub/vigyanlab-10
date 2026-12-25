import { useEffect, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { KatexFormula, RichTextWithMath } from '@/components/KatexFormula';
import { DnaDuotone, EyeDuotone, FlaskDuotone } from '@/components/icons/ScienceDuotoneIcons';
import { Button } from '@/components/ui/button';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type PreviewTab = 'chemistry' | 'optics' | 'biology';

interface LiveStudioPreviewProps {
  onTryChapter: (chapterId: number) => void;
}

export function LiveStudioPreview({ onTryChapter }: LiveStudioPreviewProps) {
  const [tab, setTab] = useState<PreviewTab>('chemistry');
  const [reacted, setReacted] = useState(false);
  const [objectDist, setObjectDist] = useState(34);
  const [crossed, setCrossed] = useState(false);

  const chemBoxRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (tab !== 'chemistry' || reducedMotion || !chemBoxRef.current) return;
    const root = chemBoxRef.current;
    const scope = createScope({ root }).add(() => {
      const liquid = root.querySelector('.beaker-liquid');
      const deposit = root.querySelector('.copper-deposit');
      if (liquid) {
        animate(liquid, {
          backgroundColor: reacted ? '#A7F3D0' : '#60A5FA',
          duration: 650,
        });
      }
      if (deposit) {
        animate(deposit, {
          opacity: reacted ? 1 : 0,
          scaleY: reacted ? 1 : 0.2,
          duration: 500,
        });
      }
    });
    return () => scope.revert();
  }, [reacted, tab, reducedMotion]);

  const f = -15;
  const u = -objectDist;
  const denom = u - f;
  const v = Math.abs(denom) < 0.2 ? null : (u * f) / denom;
  const isVirtual = v !== null && v > 0;

  return (
    <div className="border border-[#141413] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#141413] sm:text-xl">
            Peek Inside the Studio — Try 3 Live Previews Right Here
          </h2>
          <p className="mt-0.5 text-xs text-[#575651]">
            Switch subjects below to see how VigyanLab turns NCERT concepts into visual, interactive experiments.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Studio live preview subject">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'chemistry'}
            onClick={() => setTab('chemistry')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'chemistry'
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <FlaskDuotone className="h-4 w-4" />
            <span>Chemistry (Ch. 1)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'optics'}
            onClick={() => setTab('optics')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'optics'
                ? 'border-[#D9381E] bg-[#D9381E] text-white'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <EyeDuotone className="h-4 w-4" />
            <span>Optics (Ch. 9)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'biology'}
            onClick={() => setTab('biology')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'biology'
                ? 'border-[#047857] bg-[#047857] text-white'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <DnaDuotone className="h-4 w-4" />
            <span>Heredity (Ch. 8)</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'chemistry' && (
          <motion.div
            key="chemistry"
            ref={chemBoxRef}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12"
          >
          <div className="flex flex-col items-center justify-center border border-[#E5E3DC] bg-[#F4F7FF] p-5 md:col-span-5">
            <div className="relative flex h-40 w-32 flex-col justify-end overflow-hidden border-2 border-t-0 border-[#141413] bg-white">
              <div
                className="beaker-liquid h-28 w-full transition-colors"
                style={{ backgroundColor: reacted ? '#A7F3D0' : '#60A5FA' }}
              />
              {/* Iron nail */}
              <div className="absolute left-1/2 top-4 flex -translate-x-1/2 flex-col items-center">
                <div className="h-2 w-5 bg-[#575651]" />
                <div className="relative h-24 w-2 bg-[#78716C]">
                  <div
                    className="copper-deposit absolute bottom-0 left-0 right-0 h-14 origin-bottom bg-[#B45309]"
                    style={{ opacity: reacted ? 1 : 0 }}
                  />
                </div>
              </div>
            </div>
            <div className="mt-3 text-xs font-semibold text-[#141413]">
              <RichTextWithMath
                text={
                  reacted
                    ? 'Pale green $\\text{FeSO}_4$ + Brown $\\text{Cu}$ coating'
                    : 'Blue $\\text{CuSO}_4(aq)$ + Clean Iron Nail'
                }
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
            <h3 className="text-base font-semibold text-[#141413]">
              Displacement Reaction — Why Colour Changes
            </h3>
            <p className="text-xs leading-relaxed text-[#575651]">
              Iron is more reactive than copper in the reactivity series, so it displaces copper from aqueous copper(II) sulphate—turning the blue solution pale green and depositing reddish-brown copper on the nail.
            </p>
            <div className="max-w-full overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
              <KatexFormula
                latex={String.raw`\text{Fe}(s) + \text{CuSO}_4(aq) \rightarrow \text{FeSO}_4(aq) + \text{Cu}(s)`}
                displayMode
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setReacted((r) => !r)}>
                {reacted ? 'Reset Beaker' : 'Drop Iron Nail'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => onTryChapter(1)}>
                <span>Open Ch. 1 Studio</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            </div>
          </div>
          </motion.div>
        )}

        {tab === 'optics' && (
          <motion.div
            key="optics"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12"
          >
          <div className="border border-[#E5E3DC] bg-[#FFF7F4] p-4 md:col-span-6">
            <svg viewBox="0 0 360 150" className="h-36 w-full" aria-label="Mini concave mirror preview">
              <line x1="15" y1="85" x2="340" y2="85" stroke="#575651" strokeWidth="1" strokeDasharray="4 3" />
              <path d="M 270 25 Q 290 85 270 145" fill="none" stroke="#141413" strokeWidth="2.5" />
              <circle cx="205" cy="85" r="2.5" fill="#D9381E" />
              <text x="201" y="100" fontSize="10" fill="#D9381E" fontFamily="monospace">F</text>
              <circle cx="135" cy="85" r="2.5" fill="#141413" />
              <text x="131" y="100" fontSize="10" fill="#141413" fontFamily="monospace">C</text>
              {/* Object candle */}
              <line
                x1={275 - objectDist * 4.2}
                y1="85"
                x2={275 - objectDist * 4.2}
                y2="46"
                stroke="#1D4ED8"
                strokeWidth="3"
              />
              {/* Image preview */}
              {v !== null && (
                <line
                  x1={Math.max(25, Math.min(340, 275 + v * 4.2))}
                  y1="85"
                  x2={Math.max(25, Math.min(340, 275 + v * 4.2))}
                  y2={isVirtual ? 36 : 122}
                  stroke="#D9381E"
                  strokeWidth="2.5"
                  strokeDasharray={isVirtual ? '3 2' : undefined}
                />
              )}
            </svg>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="preview-u" className="font-medium text-[#141413]">
                Object Distance |u| = {objectDist} cm (f = -15 cm)
              </label>
              <input
                id="preview-u"
                type="range"
                min={8}
                max={52}
                value={objectDist}
                onChange={(e) => setObjectDist(Number(e.target.value))}
                className="min-h-[36px] w-32 touch-pan-y accent-[#D9381E]"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-6">
            <h3 className="text-base font-semibold text-[#141413]">
              Live Concave Mirror Image Telemetry
            </h3>
            <p className="text-xs leading-relaxed text-[#575651]">
              Drag the candle closer or farther from the focus to watch real inverted images switch to virtual magnified images behind the mirror.
            </p>
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-mono tabular-nums text-[#141413]">
              {v === null
                ? 'v = ∞ (Image at Infinity)'
                : `v = ${v.toFixed(1)} cm • ${isVirtual ? 'Virtual & Erect' : 'Real & Inverted'}`}
            </div>
            <Button variant="outline" size="sm" onClick={() => onTryChapter(9)} className="w-fit">
              <span>Launch Full Ch. 9 Optical Bench</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </div>
          </motion.div>
        )}

        {tab === 'biology' && (
          <motion.div
            key="biology"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12"
          >
          <div className="grid grid-cols-2 gap-2 border border-[#E5E3DC] bg-[#F6FAEE] p-4 text-center text-xs md:col-span-5">
            {[
              { g: 'TT', label: 'Tall' },
              { g: 'Tt', label: 'Tall' },
              { g: 'Tt', label: 'Tall' },
              { g: 'tt', label: 'Dwarf' },
            ].map((cell, idx) => (
              <div
                key={idx}
                className={`border p-3 font-mono font-semibold ${
                  crossed
                    ? cell.g === 'tt'
                      ? 'border-[#B45309] bg-[#FFFBEB] text-[#B45309]'
                      : 'border-[#047857] bg-white text-[#047857]'
                    : 'border-[#E5E3DC] bg-white text-[#575651]'
                }`}
              >
                {crossed ? `${cell.g} • ${cell.label}` : '?'}
              </div>
            ))}
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
            <h3 className="text-base font-semibold text-[#141413]">
              Mendel’s Monohybrid Cross (Tt × Tt)
            </h3>
            <p className="text-xs leading-relaxed text-[#575651]">
              <RichTextWithMath text="Reveal the $F_2$ Punnett square to inspect why three-quarters of pea plants grow tall while one-quarter remain dwarf." />
            </p>
            <div className="max-w-full overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
              <KatexFormula latex={String.raw`\text{Phenotypic Ratio } = 3:1 \qquad (1\,TT : 2\,Tt : 1\,tt)`} displayMode />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setCrossed((c) => !c)}>
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{crossed ? 'Hide Cross' : 'Cross Tt × Tt'}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => onTryChapter(8)}>
                <span>Open Ch. 8 Genetics Lab</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
