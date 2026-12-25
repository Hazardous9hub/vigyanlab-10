import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Mascot } from 'page-mascot';
import { BoilFilter, DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MaskHeadline, MotionSection } from '@/components/motion/EditorialPrimitives';
import { CHAPTER_SUMMARIES, ISLANDS } from '@/data/chaptersIndex';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ThemeMode } from '@/hooks/useTheme';
import type { ChapterSummary, StudentProfile, UnitId } from '@/types/vigyan';
import { DiscoveryFooter } from './DiscoveryFooter';

gsap.registerPlugin(ScrollTrigger);

interface LandingHeroProps {
  student: StudentProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onStartLearning: () => void;
  onPreviewGuest: () => void;
  onOpenMcqSprint: () => void;
  onOpenPyqs: () => void;
  onOpenCreator: () => void;
  onOpenPrivacy?: () => void;
  onQuickEnterChapter: (chapter: ChapterSummary) => void;
}

const BASE = import.meta.env.BASE_URL;

const JOURNEY_LAYERS = [
  {
    step: '01 • Field Journal Notes',
    title: 'Watermark-Free Notes, Bold Reactions & Margin Doodles',
    body: 'Read every NCERT chapter sequentially on cozy lined paper—stripped of publisher clutter—with bold KaTeX chemical equations, before/after colour swatches, gases, precipitates, and boiling hand-drawn doodles.',
    accent: '#1D4ED8',
    marker: 'marker-blue',
    doodle: 'notebook' as const,
    illustration: `${BASE}assets/illustrations/chemistry-lab.svg`,
    illustrationAlt: 'Students performing colorful chemistry flask experiments',
    highlights: [
      '158 structured sequential note blocks across all 13 chapters',
      'Every formula and chemical equation rendered crisply with KaTeX',
      'Zero excluded CBSE 2026–27 topics (strict syllabus filter)',
    ],
  },
  {
    step: '02 • Side-by-Side Experiments',
    title: 'Live Activities & Labelled Biology Diagrams Right Beside Notes',
    body: 'Never switch tabs while studying—keep Aim, Materials, Procedure, Observation, and Conclusion open beside your notes, complete with interactive Biology heart/nephron/stomata/reflex diagrams and animated labs.',
    accent: '#047857',
    marker: 'marker-green',
    doodle: 'flask' as const,
    illustration: `${BASE}assets/illustrations/physics-study.svg`,
    illustrationAlt: 'Students studying physics concepts and optical models together',
    highlights: [
      '25 PDF Aim/Obs/Conc experiments + animated test-tube walkthroughs',
      'Clickable Biology diagram labels with exam notes & conclusions',
      'Interactive Carbon, pH, Optics, Mendel & Circuit workbenches inside chapters',
    ],
  },
  {
    step: '03 • MCQ Sprint & PYQs',
    title: '1-Minute Competitive Sprints & 335 Mark-Wise Board PYQs',
    body: 'Race the 60-second timer across real CBSE Board Sets (31/1–31/6) and Sample Question Papers (2023–27), then practice 1M–5M questions privately with hidden optional hints, rough-work pads, and printable exam sheets.',
    accent: '#D9381E',
    marker: 'marker-amber',
    doodle: 'clipboard-check' as const,
    illustration: `${BASE}assets/illustrations/scientist-guide.svg`,
    illustrationAlt: 'Science mentor reviewing laboratory notes and equations',
    highlights: [
      '137 deduplicated Board & SQP MCQs + Graded NCERT Sprint mode',
      '335 PYQs grouped by 1M, 2M, 3M, 4M Case-Based & 5M (questions + hints)',
      'Crosswords, matching games & Teacher Assessment Portal',
    ],
  },
];

const UNIT_VISUALS: Record<
  UnitId,
  { doodle: 'flask' | 'leaf' | 'eye' | 'bolt' | 'globe'; zoneTag: string; illustration: string; alt: string }
> = {
  chemistry: {
    doodle: 'flask',
    zoneTag: 'Matter & Reactions Lab',
    illustration: `${BASE}assets/illustrations/chemistry-lab.svg`,
    alt: 'Chemistry reactions and titration experiment illustration',
  },
  biology: {
    doodle: 'leaf',
    zoneTag: 'Living World Gallery',
    illustration: `${BASE}assets/illustrations/biology-research.svg`,
    alt: 'Biology cell and research laboratory illustration',
  },
  optics: {
    doodle: 'eye',
    zoneTag: 'Light & Vision Zone',
    illustration: `${BASE}assets/illustrations/physics-study.svg`,
    alt: 'Optics and light refraction study illustration',
  },
  electromagnetics: {
    doodle: 'bolt',
    zoneTag: 'Forces & Current Lab',
    illustration: `${BASE}assets/illustrations/scientist-guide.svg`,
    alt: 'Electricity and magnetism lab guide illustration',
  },
  environment: {
    doodle: 'globe',
    zoneTag: 'Dynamic Earth Zone',
    illustration: `${BASE}assets/illustrations/environment-ecology.svg`,
    alt: 'Ecosystem and nature conservation illustration',
  },
};

export function LandingHero({
  student,
  theme,
  onToggleTheme,
  onStartLearning,
  onPreviewGuest,
  onOpenMcqSprint,
  onOpenPyqs,
  onOpenCreator,
  onOpenPrivacy,
  onQuickEnterChapter,
}: LandingHeroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroBandRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroBandRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -28]);
  const heroCardY = useTransform(heroScroll, [0, 1], [0, 22]);

  const forwardTouchToMascot = (clientX: number, clientY: number) => {
    window.dispatchEvent(new MouseEvent('mousemove', { clientX, clientY, bubbles: true }));
  };

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const lenis = new Lenis({ duration: 0.95, smoothWheel: true });
    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-journey-card]');
      cards.forEach((card, index) => {
        if (index < cards.length - 1) {
          gsap.to(card, {
            scale: 0.97,
            opacity: 0.9,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 16%',
              end: 'bottom 14%',
              scrub: true,
            },
          });
        }
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      ctx.revert();
    };
  }, [reducedMotion]);

  const boilRef = reducedMotion ? undefined : 'home-boil';

  return (
    <div ref={rootRef} className="min-w-0 bg-[var(--journal-bg)] text-[var(--journal-ink)]">
      <BoilFilter id="home-boil" amplitude={1.6} duration="0.5s" frequency={0.04} frames={3} />

      {/* Unified Illustrated Field Journal Sticky Header with integrated Dark/Light Toggle */}
      <header className="sticky top-0 z-40 border-b-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-header)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src={`${BASE}assets/vigyanlab-logo.png`}
              alt="VigyanLab 10 logo"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-xl border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] object-contain shadow-[2px_2px_0_var(--journal-shadow)]"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-[var(--journal-ink)]">
                VigyanLab 10
              </div>
              <div className="text-[11px] font-medium text-[var(--journal-muted)]">
                Illustrated Science Field Journal
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenMcqSprint}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)] hover:bg-[var(--marker-amber)] sm:inline-flex"
            >
              <DoodleIcon name="bolt" size={16} strokeWidth={3.2} className="text-[#B45309]" />
              <span>MCQ Sprint</span>
            </button>

            <button
              type="button"
              onClick={onOpenPyqs}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)] hover:bg-[var(--marker-blue)] sm:inline-flex"
            >
              <DoodleIcon name="file-text" size={16} strokeWidth={3.2} className="text-[#1D4ED8]" />
              <span>PYQs</span>
            </button>

            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            {(!student || student.isGuest) && (
              <button
                type="button"
                onClick={onOpenCreator}
                className="hidden min-h-[38px] items-center gap-1 rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)] hover:border-[var(--journal-ink)] md:inline-flex"
              >
                <DoodleIcon name="shield-check" size={16} strokeWidth={3.2} className="text-[#047857]" />
                <span>Teacher</span>
              </button>
            )}

            <button
              type="button"
              onClick={onStartLearning}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[#1D4ED8] px-4 py-1 text-xs font-bold text-white shadow-[2px_2px_0_var(--journal-shadow)] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
            >
              <span>{student && !student.isGuest ? student.name : 'Start Learning'}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </header>

      {/* Band 1: Field Journal Hero — 3D Prism REMOVED, Two Study Doodle Illustrations MOVED UP */}
      <section ref={heroBandRef} className="journal-lined overflow-hidden border-b-2 border-dashed border-[var(--journal-border)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          <motion.div
            style={reducedMotion ? undefined : { y: heroTextY }}
            className="min-w-0 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#1D4ED8] px-3 py-1 text-xs font-bold text-white">
                CBSE 2026–27 Syllabus
              </span>
              <span className="rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-xs font-bold text-[var(--journal-ink)]">
                13 Chapters • 5 Units • 80 Marks
              </span>
            </div>

            <MaskHeadline className="mt-5">
              <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-[var(--journal-ink)] sm:text-5xl sm:leading-[1.1]">
                Your Class 10 Science <span className="marker-blue">Field Journal</span> &amp; Discovery Lab.
              </h1>
            </MaskHeadline>

            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--journal-muted)]">
              Clean chapter-wise PDF notes with doodles and bold reactions, side-by-side experiments and labelled Biology diagrams, a 1-minute competitive MCQ sprint, and 335 mark-wise board PYQs with hidden hints.
            </p>

            {/* Quick Doodle Subject Chips */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--journal-ink)]">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1.5 shadow-[2px_2px_0_var(--journal-shadow)]">
                <DoodleIcon name="flask" size={18} strokeWidth={3.2} boilId={boilRef} className="text-[#1D4ED8]" />
                <span>Chemistry 25M</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1.5 shadow-[2px_2px_0_var(--journal-shadow)]">
                <DoodleIcon name="leaf" size={18} strokeWidth={3.2} boilId={boilRef} className="text-[#047857]" />
                <span>Biology 30M</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1.5 shadow-[2px_2px_0_var(--journal-shadow)]">
                <DoodleIcon name="bulb" size={18} strokeWidth={3.2} boilId={boilRef} className="text-[#D9381E]" />
                <span>Physics 25M</span>
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] bg-[#1D4ED8] px-6 py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0_var(--journal-shadow)] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
              >
                <span>{student && !student.isGuest ? `Continue as ${student.name}` : 'Enter Your Name & Start'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={onPreviewGuest}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-5 py-2.5 text-sm font-bold text-[var(--journal-ink)] shadow-[3px_3px_0_var(--journal-shadow)] hover:bg-[var(--journal-wash)]"
              >
                <DoodleIcon name="book-open" size={19} strokeWidth={3.2} className="text-[#047857]" />
                <span>Preview as Guest</span>
              </button>
            </div>
          </motion.div>

          {/* Hero Right Card: Scientist Mascot + TWO Moved-Up Doodle Study Illustrations (replaces 3D Prism) */}
          <motion.div
            style={reducedMotion ? undefined : { y: heroCardY }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) forwardTouchToMascot(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) forwardTouchToMascot(t.clientX, t.clientY);
            }}
            className="journal-card min-w-0 p-4 sm:p-5 lg:col-span-5"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--journal-border)] pb-2.5">
              <div className="min-w-0">
                <span className="marker-amber text-xs font-extrabold text-[var(--journal-ink)]">
                  Meet Your Lab Desk
                </span>
                <p className="mt-0.5 text-[11px] text-[var(--journal-muted)]">
                  Mascot follows your pointer — tap to react!
                </p>
              </div>
              <div className="shrink-0 overflow-hidden rounded-xl border border-[var(--journal-rule)] bg-white">
                <Mascot
                  directions={`${BASE}mascots/scientist-directions.webp`}
                  reactions={`${BASE}mascots/scientist-reactions.webp`}
                  size={74}
                  label="VigyanLab Scientist Guide"
                />
              </div>
            </div>

            {/* The two framed study illustrations moved up from below */}
            <div className="grid grid-cols-2 gap-3">
              <figure className="flex flex-col items-center justify-between rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3">
                <img
                  src={`${BASE}assets/illustrations/blush-team-study.png`}
                  alt="Student reading CBSE science notes comfortably"
                  className="aspect-square w-full object-contain"
                />
                <figcaption className="mt-1.5 text-center text-[11px] font-bold text-[var(--journal-ink)]">
                  Sequential Notes
                </figcaption>
              </figure>
              <figure className="flex flex-col items-center justify-between rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3">
                <img
                  src={`${BASE}assets/illustrations/blush-education.png`}
                  alt="Stacked study books and warm mug for focused revision"
                  className="aspect-square w-full object-contain"
                />
                <figcaption className="mt-1.5 text-center text-[11px] font-bold text-[var(--journal-ink)]">
                  Board Revision Desk
                </figcaption>
              </figure>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--journal-border)] pt-2.5 text-[11px] font-semibold text-[var(--journal-muted)]">
              <span className="inline-flex items-center gap-1">
                <DoodleIcon name="check" size={14} strokeWidth={3.5} className="text-[#047857]" />
                137 MCQs • 335 PYQs
              </span>
              <span className="font-mono font-bold text-[var(--journal-ink)]">Light + Dark Ready</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Band 2 (Retained & Restyled): How Every Chapter Moves You From Concept to Board Readiness */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <MotionSection className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[var(--journal-ink)] sm:text-3xl">
            How Every Chapter Moves You From <span className="marker-green">Concept to Board Readiness</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--journal-muted)]">
            Every chapter gives you Field Journal notes beside interactive experiments, a 1-minute competitive MCQ sprint, and mark-wise PYQs with hidden hints.
          </p>
        </MotionSection>

        <div className="mt-8 flex flex-col gap-6">
          {JOURNEY_LAYERS.map((layer, index) => (
            <div
              key={layer.step}
              data-journey-card
              style={{ top: `${72 + index * 10}px`, zIndex: 10 + index }}
              className="sticky will-change-transform"
            >
              <div className="journal-card grid grid-cols-1 items-center gap-5 p-5 sm:p-7 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-5">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-3 py-0.5 font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: layer.accent }}
                    >
                      {layer.step}
                    </span>
                    <DoodleIcon
                      name={layer.doodle}
                      size={22}
                      strokeWidth={3.2}
                      boilId={boilRef}
                      style={{ color: layer.accent }}
                    />
                  </div>
                  <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[var(--journal-ink)]">
                    <span className={layer.marker}>{layer.title}</span>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--journal-muted)]">
                    {layer.body}
                  </p>
                  <ul className="mt-4 space-y-2 border-t-2 border-dashed border-[var(--journal-border)] pt-3">
                    {layer.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[var(--journal-ink)]">
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: layer.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 sm:p-4 lg:col-span-7 lg:aspect-[4/3]">
                  <img
                    src={layer.illustration}
                    alt={layer.illustrationAlt}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Band 3: Museum-of-Discovery Inspired Exhibit Zones (All 5 Units • 80 Board Marks) */}
      <section className="border-t-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-paper)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[var(--journal-ink)]">
                Explore All 5 Science Zones • <span className="marker-amber">80 Board Marks</span>
              </h2>
              <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--journal-muted)]">
                Jump directly into any chapter’s Field Journal Notes, Experiments, MCQ Sprint, or PYQs.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartLearning}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-4 py-2 text-xs font-extrabold text-[var(--journal-ink)] shadow-[2px_2px_0_var(--journal-shadow)]"
            >
              <DoodleIcon name="library" size={18} strokeWidth={3.2} className="text-[#047857]" />
              <span>Open 13-Chapter Atlas</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ISLANDS.map((island) => {
              const unitChapters = CHAPTER_SUMMARIES.filter((ch) => ch.unitId === island.id);
              const visual = UNIT_VISUALS[island.id];
              return (
                <article key={island.id} className="journal-card flex flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-2">
                      <img
                        src={visual.illustration}
                        alt={visual.alt}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold"
                        style={{ color: island.accent }}
                      >
                        <DoodleIcon name={visual.doodle} size={18} strokeWidth={3.2} boilId={boilRef} />
                        <span>{visual.zoneTag}</span>
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white"
                        style={{ backgroundColor: island.accent }}
                      >
                        {island.marksWeight}M
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-extrabold text-[var(--journal-ink)]">
                      {island.name}
                    </h3>

                    <div className="mt-3 flex flex-col gap-1.5">
                      {unitChapters.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onQuickEnterChapter(ch)}
                          className="flex min-h-[38px] items-center justify-between gap-2 rounded-xl border border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-1.5 text-left text-xs font-semibold text-[var(--journal-ink)] transition-colors hover:border-[var(--journal-ink)] hover:bg-[var(--journal-surface)]"
                        >
                          <span className="truncate">
                            Ch. {ch.id}: {ch.title}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--journal-muted)]" strokeWidth={2} />
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Museum-style Spotlight CTA Card (keeps dark charcoal surface in both themes for >=7:1 contrast) */}
            <div className="flex flex-col justify-between rounded-2xl border-2 border-[var(--journal-ink)] bg-[#1C1B18] p-5 text-[#FAF9F6] shadow-[3px_3px_0_var(--journal-shadow)]">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <img
                    src={`${BASE}assets/vigyanlab-logo.png`}
                    alt="VigyanLab 10 emblem"
                    width={42}
                    height={42}
                    className="h-10.5 w-10.5 rounded-xl border border-white/30 bg-[#FAF9F6] object-contain"
                  />
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FBBF24]">
                    <DoodleIcon name="clipboard-check" size={18} strokeWidth={3.2} className="text-[#FBBF24]" />
                    <span>XP &amp; Teacher Tracking</span>
                  </span>
                </div>
                <h3 className="text-lg font-extrabold">Ready to test yourself under exam time?</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#E5E3DC]">
                  Launch the 1-minute Competitive MCQ Sprint or solve 335 real CBSE board questions grouped from 1 to 5 marks.
                </p>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenMcqSprint}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#FBBF24] px-4 text-xs font-extrabold text-[#141413]"
                >
                  <DoodleIcon name="bolt" size={16} strokeWidth={3.2} />
                  <span>Launch 1-Min MCQ Sprint</span>
                </button>
                <button
                  type="button"
                  onClick={onStartLearning}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
                >
                  <span>Enter Name &amp; Save Progress</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Museum-of-Discovery Inspired Footer with Live Bottommost Physics Spheres */}
      <DiscoveryFooter
        showTeacherLink={!student || student.isGuest}
        onStartLearning={onStartLearning}
        onOpenAtlas={onPreviewGuest}
        onOpenMcqSprint={onOpenMcqSprint}
        onOpenPyqs={onOpenPyqs}
        onOpenCreator={onOpenCreator}
        onOpenPrivacy={onOpenPrivacy}
        onQuickEnterChapter={onQuickEnterChapter}
      />
    </div>
  );
}
