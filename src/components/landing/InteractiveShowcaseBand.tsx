import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BoilFilter, DoodleIcon } from '@oreo-design/doodle-icons';
import { Branches, Plot, Relay, Sieve } from '@lucasmarkes/hairline/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ensureSakugaLoaded } from '@/lib/loadSakuga';
import type { SakugaButtonElement, SakugaSegmentedElement, SakugaStarRatingElement } from '@/types/sakuga';

const BASE = import.meta.env.BASE_URL;

interface InteractiveShowcaseBandProps {
  onStartLearning: () => void;
}

const MODE_NOTES: Record<string, string> = {
  Content: 'Single-view NCERT reactions with colour changes, precipitates, gases, and KaTeX equations.',
  Labs: 'Animated displacement tubes, optical mirror-lens benches, and carbon structure kits.',
  PYQs: 'Previous-year CBSE board MCQs and step-by-step marking-scheme answers with hints.',
  Games: 'Chapter crosswords, match-the-following, clue hunts, and timed review rounds.',
};

const SAKUGA_HOST_STYLE: CSSProperties = {
  ['--sk-card' as string]: '#FFFFFF',
  ['--sk-ink' as string]: '#141413',
  ['--sk-soft' as string]: '#DBEAFE',
  ['--sk-pri' as string]: '#1D4ED8',
  ['--sk-acc' as string]: '#1D4ED8',
  ['--sk-bw' as string]: '1.5px',
  ['--sk-r' as string]: '2px',
  ['--sk-sh' as string]: '4px 4px 0 #DBEAFE',
  ['--sk-btn-sh' as string]: '4px 4px 0 #DBEAFE',
};

export function InteractiveShowcaseBand({ onStartLearning }: InteractiveShowcaseBandProps) {
  const reducedMotion = useReducedMotion();
  const [hairlineNote, setHairlineNote] = useState(
    'Move pointer across any architectural figure to inspect its motion'
  );
  const [selectedMode, setSelectedMode] = useState<string>('Content');
  const [previewXp, setPreviewXp] = useState<number>(20);
  const [confidenceStars, setConfidenceStars] = useState<number>(4);

  const segRef = useRef<SakugaSegmentedElement | null>(null);
  const ratingRef = useRef<SakugaStarRatingElement | null>(null);
  const buttonRef = useRef<SakugaButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    void ensureSakugaLoaded(['segmented', 'star-rating', 'button']).then(() => {
      if (!active) return;
      const ratingEl = ratingRef.current;
      if (ratingEl && ratingEl.isConnected && ratingEl.value === 0) {
        ratingEl.value = 4;
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const segEl = segRef.current;
    const ratingEl = ratingRef.current;
    const btnEl = buttonRef.current;

    const handleSegChange = (event: Event) => {
      const detail = (event as CustomEvent<{ value?: string }>).detail;
      if (detail?.value && detail.value in MODE_NOTES) {
        setSelectedMode(detail.value);
      }
    };

    const handleStarChange = (event: Event) => {
      const detail = (event as CustomEvent<{ value?: number }>).detail;
      if (typeof detail?.value === 'number') {
        setConfidenceStars(detail.value);
      }
    };

    const handleButtonClick = () => {
      setPreviewXp((xp) => xp + 10);
      btnEl?.done?.(1.4);
    };

    segEl?.addEventListener('change', handleSegChange);
    ratingEl?.addEventListener('change', handleStarChange);
    btnEl?.addEventListener('click', handleButtonClick);

    return () => {
      segEl?.removeEventListener('change', handleSegChange);
      ratingEl?.removeEventListener('change', handleStarChange);
      btnEl?.removeEventListener('click', handleButtonClick);
    };
  }, []);

  const boilRef = reducedMotion ? undefined : 'vigyan-boil';

  return (
    <section className="border-t border-[#E5E3DC] bg-[#FAF9F6]">
      <BoilFilter id="vigyan-boil" amplitude={2} duration="0.45s" frequency={0.04} frames={3} />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        {/* Top Row: Hand-Drawn Doodle Icons + Blush Education Illustration */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#141413] sm:text-3xl">
              Interactive Figures, Hand-Drawn Guides &amp; Playful Feedback
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#575651]">
              Hover the hairline mechanics below, toggle chapter study modes with spring-physics controls, and preview positive XP reinforcement built to build exam confidence.
            </p>

            {/* Animated Oreo Doodle Icon Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-2.5 border border-[#E5E3DC] bg-white px-3 py-2.5">
                <DoodleIcon
                  name="flask"
                  size={24}
                  strokeWidth={3.2}
                  boilId={boilRef}
                  draw={!reducedMotion}
                  className="shrink-0 text-[#1D4ED8]"
                />
                <span className="text-xs font-medium text-[#141413]">Reactions &amp; Gases</span>
              </div>
              <div className="flex items-center gap-2.5 border border-[#E5E3DC] bg-white px-3 py-2.5">
                <DoodleIcon
                  name="bulb"
                  size={24}
                  strokeWidth={3.2}
                  boilId={boilRef}
                  draw={!reducedMotion}
                  className="shrink-0 text-[#D9381E]"
                />
                <span className="text-xs font-medium text-[#141413]">Ray &amp; Ohm Labs</span>
              </div>
              <div className="flex items-center gap-2.5 border border-[#E5E3DC] bg-white px-3 py-2.5">
                <DoodleIcon
                  name="puzzle"
                  size={24}
                  strokeWidth={3.2}
                  boilId={boilRef}
                  draw={!reducedMotion}
                  className="shrink-0 text-[#047857]"
                />
                <span className="text-xs font-medium text-[#141413]">Topic Games</span>
              </div>
              <div className="flex items-center gap-2.5 border border-[#E5E3DC] bg-white px-3 py-2.5">
                <DoodleIcon
                  name="star-medal"
                  size={24}
                  strokeWidth={3.2}
                  boilId={boilRef}
                  draw={!reducedMotion}
                  className="shrink-0 text-[#B45309]"
                />
                <span className="text-xs font-medium text-[#141413]">XP &amp; Retries</span>
              </div>
            </div>
          </div>

          {/* Framed Blush Artwork (Education & Study) */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="flex aspect-square items-center justify-center overflow-hidden border border-[#E5E3DC] bg-white p-3">
              <img
                src={`${BASE}assets/illustrations/blush-team-study.png`}
                alt="Student reading CBSE science notes comfortably"
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden border border-[#E5E3DC] bg-white p-3">
              <img
                src={`${BASE}assets/illustrations/blush-education.png`}
                alt="Stacked study books and warm mug for focused revision"
                loading="lazy"
                className="h-28 w-full object-contain sm:h-32"
              />
              <span className="text-center text-[11px] font-medium text-[#575651]">
                Self-paced NCERT revision desk
              </span>
            </div>
          </div>
        </div>

        {/* Hairline Architectural Data Figures Grid */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <h3 className="text-sm font-semibold text-[#141413]">
              Hairline Mechanics — How Your Progress Flows
            </h3>
            <span className="text-xs text-[#575651]">{hairlineNote}</span>
          </div>

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
            <div className="flex w-[264px] shrink-0 snap-start flex-col justify-between border border-[#E5E3DC] bg-white p-4 sm:w-auto">
              <div className="flex h-32 items-center justify-center">
                <Plot
                  theme="light"
                  play={!reducedMotion}
                  label="CBSE Chapter Marks Curve"
                  onRead={setHairlineNote}
                  className="h-28 w-full"
                />
              </div>
              <div className="mt-3 border-t border-[#E5E3DC] pt-3">
                <div className="text-xs font-semibold text-[#141413]">Score Curve Tracking</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#575651]">
                  Monitors quiz scores and first-attempt vs retry mastery across all 13 chapters.
                </p>
              </div>
            </div>

            <div className="flex w-[264px] shrink-0 snap-start flex-col justify-between border border-[#E5E3DC] bg-white p-4 sm:w-auto">
              <div className="flex h-32 items-center justify-center">
                <Sieve
                  theme="light"
                  play={!reducedMotion}
                  label="Reaction Observation Filter"
                  onRead={setHairlineNote}
                  className="h-28 w-full"
                />
              </div>
              <div className="mt-3 border-t border-[#E5E3DC] pt-3">
                <div className="text-xs font-semibold text-[#141413]">Observation Sieve</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#575651]">
                  Separates gas evolution, precipitate colours, and exothermic thermal signs cleanly.
                </p>
              </div>
            </div>

            <div className="flex w-[264px] shrink-0 snap-start flex-col justify-between border border-[#E5E3DC] bg-white p-4 sm:w-auto">
              <div className="flex h-32 items-center justify-center">
                <Relay
                  theme="light"
                  play={!reducedMotion}
                  label="Student to Teacher Telemetry Relay"
                  onRead={setHairlineNote}
                  className="h-28 w-full"
                />
              </div>
              <div className="mt-3 border-t border-[#E5E3DC] pt-3">
                <div className="text-xs font-semibold text-[#141413]">Creator Sync Relay</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#575651]">
                  Relays completed activities directly to your teacher’s `/creator` assessment roster.
                </p>
              </div>
            </div>

            <div className="flex w-[264px] shrink-0 snap-start flex-col justify-between border border-[#E5E3DC] bg-white p-4 sm:w-auto">
              <div className="flex h-32 items-center justify-center">
                <Branches
                  theme="light"
                  play={!reducedMotion}
                  label="Pathways and Punnett Branches"
                  onRead={setHairlineNote}
                  className="h-28 w-full"
                />
              </div>
              <div className="mt-3 border-t border-[#E5E3DC] pt-3">
                <div className="text-xs font-semibold text-[#141413]">Branching Pathways</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#575651]">
                  Maps Mendel crosses, carbon isomers, and food-web energy branching step by step.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sakuga VFX Spring Controls + Blush Objects Preview */}
        <div
          style={SAKUGA_HOST_STYLE}
          className="mt-8 overflow-x-clip border border-[#E5E3DC] bg-white p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#1D4ED8]">
                  Interactive Feedback Sandbox
                </span>
                <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#141413] tabular-nums">
                  Sample Study XP: {previewXp}
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-semibold text-[#141413]">
                Switch Modes, Rate Topic Clarity &amp; Celebrate Right Answers
              </h3>

              <div className="mt-4 flex max-w-full flex-wrap items-center gap-4 overflow-x-auto pb-1">
                <sakuga-segmented
                  ref={segRef}
                  options="Content,Labs,PYQs,Games"
                  aria-label="Preview studio modes"
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={selectedMode}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-3 text-xs leading-relaxed text-[#575651]"
                >
                  <strong className="font-semibold text-[#141413]">{selectedMode}:</strong>{' '}
                  {MODE_NOTES[selectedMode]}
                </motion.p>
              </AnimatePresence>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <sakuga-button ref={buttonRef} type="button">
                  Award +10 XP
                </sakuga-button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <sakuga-star-rating
                    ref={ratingRef}
                    aria-label="Rate chapter confidence"
                  />
                  <span className="text-xs text-[#575651] tabular-nums">
                    Clarity: {confidenceStars}/5
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-4">
              <img
                src={`${BASE}assets/illustrations/blush-objects.png`}
                alt="Study key, kit box, and notebook objects"
                loading="lazy"
                className="h-28 w-full object-contain"
              />
              <button
                type="button"
                onClick={onStartLearning}
                className="w-full border border-[#141413] bg-white px-3 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#FAF9F6]"
              >
                Save Real XP With Your Name
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
