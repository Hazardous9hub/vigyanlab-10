import { lazy, Suspense, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Mascot } from 'page-mascot';
import {
  ArrowRight,
  Award,
  Compass,
  GraduationCap,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  AtomDuotone,
  DnaDuotone,
  EyeDuotone,
  FlaskDuotone,
  LeafDuotone,
  MagnetDuotone,
} from '@/components/icons/ScienceDuotoneIcons';
import { MaskHeadline, MotionSection, SpotlightCard } from '@/components/motion/EditorialPrimitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CHAPTER_SUMMARIES, ISLANDS } from '@/data/chaptersIndex';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ChapterSummary, StudentProfile, UnitId } from '@/types/vigyan';
import { LiveStudioPreview } from './LiveStudioPreview';
import { PhysicsFooter } from './PhysicsFooter';

const InteractiveShowcaseBand = lazy(() =>
  import('./InteractiveShowcaseBand').then((m) => ({ default: m.InteractiveShowcaseBand }))
);

gsap.registerPlugin(ScrollTrigger);

const SciencePrismCanvas = lazy(() => import('./SciencePrismCanvas'));

interface LandingHeroProps {
  student: StudentProfile | null;
  onStartLearning: () => void;
  onPreviewGuest: () => void;
  onOpenCreator: () => void;
  onQuickEnterChapter: (chapter: ChapterSummary) => void;
}

const BASE = import.meta.env.BASE_URL;

const JOURNEY_LAYERS = [
  {
    step: 'Layer 1 — Single-Go Mastery',
    title: 'Reactions, Colours, Gases & Pathways in One View',
    body: 'Open any Chemistry, Biology, Physics, or Environment chapter to see every board-critical reaction with colour changes, precipitates, gas evolution, labelled diagrams, and KaTeX equations—organized so no doubt stays behind.',
    accent: '#1D4ED8',
    illustration: `${BASE}assets/illustrations/chemistry-lab.svg`,
    illustrationAlt: 'Students performing colorful chemistry flask experiments',
    highlights: [
      'Balanced reactions with exact before/after colour swatches',
      'Biology pathways, reflex arcs & double-circulation flowcharts',
      'Physics mirror, lens & domestic circuit laws with sign conventions',
    ],
  },
  {
    step: 'Layer 2 — Watch & Experiment',
    title: 'Animated NCERT Activities & Hands-On Builders',
    body: 'Drop metals into salt solutions, drag objects across concave and convex mirrors and lenses, snap Carbon chains together, cross Mendel’s pea traits, and wire food webs & energy pyramids.',
    accent: '#047857',
    illustration: `${BASE}assets/illustrations/physics-study.svg`,
    illustrationAlt: 'Students studying physics concepts and optical models together',
    highlights: [
      'Interactive Carbon structure & IUPAC naming workbench',
      'Animated Genetics Punnett square with trait & flower visuals',
      'Food chain, food web & 10% ecological pyramid constructor',
    ],
  },
  {
    step: 'Layer 3 — PYQs, Games & Assessment',
    title: 'Board Questions, Puzzles & Positive Reinforcement',
    body: 'Test yourself on Previous Year CBSE Board MCQs and descriptive answers, solve chapter crosswords, match-ups, block builders, and treasure hunts, earn XP on every win, and retry mistakes with guided hints.',
    accent: '#D9381E',
    illustration: `${BASE}assets/illustrations/scientist-guide.svg`,
    illustrationAlt: 'Science mentor reviewing laboratory notes and equations',
    highlights: [
      'Previous-year CBSE board MCQs + marking-scheme answers',
      'Crosswords, Match the Following, Fill Blocks & Treasure Hunts',
      'Teacher Assessment Portal tracking every student’s scores & retries',
    ],
  },
];

const UNIT_VISUALS: Record<
  UnitId,
  { Icon: typeof FlaskDuotone; illustration: string; alt: string }
> = {
  chemistry: {
    Icon: FlaskDuotone,
    illustration: `${BASE}assets/illustrations/chemistry-lab.svg`,
    alt: 'Chemistry reactions and titration experiment illustration',
  },
  biology: {
    Icon: DnaDuotone,
    illustration: `${BASE}assets/illustrations/biology-research.svg`,
    alt: 'Biology cell and research laboratory illustration',
  },
  optics: {
    Icon: EyeDuotone,
    illustration: `${BASE}assets/illustrations/physics-study.svg`,
    alt: 'Optics and light refraction study illustration',
  },
  electromagnetics: {
    Icon: MagnetDuotone,
    illustration: `${BASE}assets/illustrations/scientist-guide.svg`,
    alt: 'Electricity and magnetism lab guide illustration',
  },
  environment: {
    Icon: LeafDuotone,
    illustration: `${BASE}assets/illustrations/environment-ecology.svg`,
    alt: 'Ecosystem and nature conservation illustration',
  },
};

export function LandingHero({
  student,
  onStartLearning,
  onPreviewGuest,
  onOpenCreator,
  onQuickEnterChapter,
}: LandingHeroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroBandRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroBandRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -34]);
  const heroCardY = useTransform(heroScroll, [0, 1], [0, 26]);
  const heroCardScale = useTransform(heroScroll, [0, 1], [1, 1.04]);

  const forwardTouchToMascot = (clientX: number, clientY: number) => {
    window.dispatchEvent(new MouseEvent('mousemove', { clientX, clientY, bubbles: true }));
  };

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(max-width: 767px)', () => {
        gsap.to('[data-hero-parallax="slow"]', {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-hero-band]',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to('[data-hero-parallax="zoom"]', {
          scale: 1.03,
          y: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-hero-band]',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>('[data-journey-card]');
        cards.forEach((card, index) => {
          if (index < cards.length - 1) {
            gsap.to(card, {
              scale: 0.98,
              opacity: 0.92,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 18%',
                end: 'bottom 14%',
                scrub: true,
              },
            });
          }
        });
      });

      mm.add('(min-width: 768px)', () => {
        gsap.to('[data-hero-parallax="slow"]', {
          y: -38,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-hero-band]',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to('[data-hero-parallax="zoom"]', {
          scale: 1.06,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-hero-band]',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>('[data-journey-card]');
        cards.forEach((card, index) => {
          if (index < cards.length - 1) {
            gsap.to(card, {
              scale: 0.96,
              opacity: 0.88,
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
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="min-w-0 bg-[#FAF9F6] text-[#141413]">
      {/* Top Navigation with Canva Emblem Logo */}
      <header className="sticky top-0 z-40 border-b border-[#E5E3DC] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={`${BASE}assets/vigyanlab-logo.png`}
              alt="VigyanLab 10 logo"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 border border-[#E5E3DC] bg-[#FAF9F6] object-contain"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-[#141413]">
                VigyanLab 10
              </div>
              <div className="text-[11px] text-[#575651]">CBSE Class 10 Science Studio</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(!student || student.isGuest) && (
              <Button variant="ghost" size="sm" onClick={onOpenCreator}>
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Teacher Portal</span>
              </Button>
            )}

            {student && !student.isGuest ? (
              <Button size="sm" onClick={onStartLearning}>
                <UserCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{student.name}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            ) : (
              <Button size="sm" onClick={onStartLearning}>
                <span>Student Sign In</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Band 1: Immediate Hero with Canva Emblem, Subject Icons & 3D Prism */}
      <section ref={heroBandRef} data-hero-band className="drafting-grid overflow-hidden border-b border-[#E5E3DC]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-16">
          <motion.div
            style={reducedMotion ? undefined : { y: heroTextY }}
            data-hero-parallax="slow"
            className="min-w-0 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">CBSE 2026–27 Syllabus</Badge>
              <Badge>13 Chapters • 5 Units • 80 Marks</Badge>
            </div>

            <MaskHeadline className="mt-5">
              <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#141413] sm:text-5xl sm:leading-[1.08]">
                Master Class 10 Science in One Clear, Interactive Studio.
              </h1>
            </MaskHeadline>

            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[#575651]">
              Every NCERT reaction with its colour changes and gases, animated biological pathways, live mirror and lens ray benches, previous-year board questions, and chapter games—built so you understand every topic cleanly on the first go.
            </p>

            {/* Quick Visual Subject Strip */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#141413]">
              <span className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-white px-2.5 py-1.5">
                <FlaskDuotone className="h-4 w-4 text-[#1D4ED8]" />
                <span>Chemistry 25M</span>
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-white px-2.5 py-1.5">
                <DnaDuotone className="h-4 w-4 text-[#047857]" />
                <span>Biology 30M</span>
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-white px-2.5 py-1.5">
                <AtomDuotone className="h-4 w-4 text-[#D9381E]" />
                <span>Physics 25M</span>
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={onStartLearning}>
                <span>{student && !student.isGuest ? `Continue as ${student.name}` : 'Enter Your Name & Start'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>

              <Button variant="outline" size="lg" onClick={onPreviewGuest}>
                <Compass className="h-4 w-4 text-[#1D4ED8]" strokeWidth={1.5} />
                <span>Preview as Guest</span>
              </Button>
            </div>

            <p className="mt-3 text-xs text-[#575651]">
              Sign in with your name, phone number, and email ID to save scores across quizzes, labs, and games for teacher feedback.
            </p>
          </motion.div>

          <motion.div
            style={reducedMotion ? undefined : { y: heroCardY, scale: heroCardScale }}
            data-hero-parallax="zoom"
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) forwardTouchToMascot(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) forwardTouchToMascot(t.clientX, t.clientY);
            }}
            className="min-w-0 border border-[#E5E3DC] bg-white p-4 sm:p-6 lg:col-span-5"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#E5E3DC] pb-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#141413]">Meet Your Lab Guide</div>
                <p className="text-[11px] text-[#575651]">
                  Follows your pointer — click to react
                </p>
              </div>
              <div className="shrink-0 overflow-hidden bg-white">
                <Mascot
                  directions={`${BASE}mascots/scientist-directions.webp`}
                  reactions={`${BASE}mascots/scientist-reactions.webp`}
                  size={84}
                  label="VigyanLab Scientist Guide"
                />
              </div>
            </div>

            <Suspense
              fallback={
                <div className="flex h-[280px] items-center justify-center text-xs text-[#575651] sm:h-[360px]">
                  Preparing 3D Prism &amp; Atomic Orbitals…
                </div>
              }
            >
              <SciencePrismCanvas />
            </Suspense>

            <div className="mt-2 flex items-center justify-between border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
              <span>Drag or move cursor to inspect prism dispersion</span>
              <span className="font-mono text-[#141413]">2D + 3D Lab Engine</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Band 2: Direct Interactive Window Into the Website */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:pt-16">
        <MotionSection>
          <LiveStudioPreview
            onTryChapter={(id) => {
              const summary = CHAPTER_SUMMARIES.find((c) => c.id === id);
              if (summary) onQuickEnterChapter(summary);
            }}
          />
        </MotionSection>
      </section>

      {/* Band 3: Illustrated Layered Learning Journey (Zajno Dimension Stacked Cards) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <MotionSection className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#141413] sm:text-3xl">
            How Every Chapter Moves You From Concept to Board Readiness
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#575651]">
            Pick any chapter and choose your mode—learn reactions and diagrams, watch animated activities, run labs, solve past board papers, or play topic games.
          </p>
        </MotionSection>

        <div className="mt-8 flex flex-col gap-6">
          {JOURNEY_LAYERS.map((layer, index) => (
            <div
              key={layer.step}
              data-journey-card
              style={{ top: `${68 + index * 14}px` }}
              className="sticky"
            >
              <SpotlightCard
                accentColor={layer.accent}
                className="grid grid-cols-1 items-center gap-5 p-5 sm:p-8 lg:grid-cols-12"
              >
                <div className="min-w-0 lg:col-span-5">
                  <div className="text-xs font-semibold" style={{ color: layer.accent }}>
                    {layer.step}
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#141413]">
                    {layer.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#575651]">
                    {layer.body}
                  </p>
                  <ul className="mt-4 flex flex-col gap-2 border-t border-[#E5E3DC] pt-3">
                    {layer.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-[#141413]">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layer.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex aspect-[16/9] items-center justify-center overflow-hidden border border-[#E5E3DC] bg-[#FAF9F6] p-3 sm:p-4 lg:col-span-7 lg:aspect-[4/3]">
                  <img
                    src={layer.illustration}
                    alt={layer.illustrationAlt}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </section>

      {/* Band 4: CBSE 2026-27 Units with Duotone Icons & Custom Illustrations */}
      <section className="border-t border-[#E5E3DC] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#141413]">
                All 5 Units • 80 Board Marks
              </h2>
              <p className="mt-1.5 max-w-[60ch] text-sm text-[#575651]">
                Jump straight into the 2D Science Atlas or preview any chapter right away.
              </p>
            </div>
            <Button variant="outline" onClick={onStartLearning}>
              <GraduationCap className="h-4 w-4 text-[#047857]" strokeWidth={1.5} />
              <span>Open Full 13-Chapter Atlas</span>
            </Button>
          </div>

          <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3">
            {ISLANDS.map((island) => {
              const unitChapters = CHAPTER_SUMMARIES.filter((ch) => ch.unitId === island.id);
              const visual = UNIT_VISUALS[island.id];
              const UnitIcon = visual.Icon;
              return (
                <div
                  key={island.id}
                  className="flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-5 md:w-auto md:max-w-none"
                >
                  <div>
                    <div className="mb-3 flex aspect-[16/9] items-center justify-center overflow-hidden border border-[#E5E3DC] bg-white p-2">
                      <img
                        src={visual.illustration}
                        alt={visual.alt}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: island.accent }}
                      >
                        <UnitIcon className="h-4 w-4" />
                        <span>
                          {island.boardSection} • Unit {island.roman}
                        </span>
                      </span>
                      <Badge>{island.marksWeight} Marks</Badge>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-[#141413]">{island.name}</h3>

                    <div className="mt-3 flex flex-col gap-1.5">
                      {unitChapters.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onQuickEnterChapter(ch)}
                          className="flex min-h-[38px] items-center justify-between gap-2 border border-[#E5E3DC] bg-white px-3 py-1.5 text-left text-xs text-[#141413] transition-colors hover:border-[#141413]"
                        >
                          <span className="truncate font-medium">
                            Ch. {ch.id}: {ch.title}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#575651]" strokeWidth={1.5} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-col justify-between border border-[#141413] bg-[#141413] p-5 text-[#FAF9F6]">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <img
                    src={`${BASE}assets/vigyanlab-logo.png`}
                    alt="VigyanLab 10 emblem"
                    width={44}
                    height={44}
                    className="h-11 w-11 border border-[#E5E3DC] bg-[#FAF9F6] object-contain"
                  />
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24]">
                    <Award className="h-4 w-4" strokeWidth={1.5} />
                    <span>Positive Reinforcement &amp; Tracking</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold">Ready to track your board prep?</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#E5E3DC]">
                  Every right answer awards XP; wrong attempts guide you with NCERT hints so you can practice again without losing momentum.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={onStartLearning}
                className="mt-5 w-full border-[#FAF9F6] bg-[#FAF9F6] text-[#141413] hover:bg-white"
              >
                <span>Enter Name &amp; Begin</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Hairline Figures, Doodle Icons, Blush Artwork & Sakuga VFX Lab */}
      <Suspense fallback={null}>
        <InteractiveShowcaseBand onStartLearning={onStartLearning} />
      </Suspense>

      {/* Band 6: Interactive Physics Unit Dock Footer */}
      <PhysicsFooter
        showTeacherLink={!student || student.isGuest}
        onStartLearning={onStartLearning}
        onOpenAtlas={onPreviewGuest}
        onOpenCreator={onOpenCreator}
        onQuickEnterChapter={onQuickEnterChapter}
      />
    </div>
  );
}
