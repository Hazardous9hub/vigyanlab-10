import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { animate } from 'animejs';
import {
  ArrowLeft,
  BookOpen,
  Box,
  ChevronDown,
  FlaskConical,
  Gamepad2,
  Globe2,
  Sparkles,
  Users,
} from 'lucide-react';
import { ISLAND_BY_ID } from '../data/curriculum';
import type { ChapterMeta, LensTab, PlaygroundXpMessage, PortalEngine } from '../types/vigyan';
import { KatexFormula } from './KatexFormula';

const Ch01ConservationScale = lazy(
  () => import('../chapters/ch01-chemical-reactions/Ch01ConservationScale'),
);
const Ch09OpticalBench = lazy(
  () => import('../chapters/ch09-light-reflection-refraction/Ch09OpticalBench'),
);

interface PortalHostProps {
  chapter: ChapterMeta;
  earnedScore: number;
  isCompleted: boolean;
  onBack: () => void;
  onAwardXp: (chapterId: number, score: number, complete?: boolean) => void;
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

function PlaygroundFrame({
  chapter,
  onAwardXp,
}: {
  chapter: ChapterMeta;
  onAwardXp: (chapterId: number, score: number) => void;
}) {
  const [lastXpEvent, setLastXpEvent] = useState<string | null>(null);
  const src = chapter.playgroundPath ?? `/games/ch${String(chapter.id).padStart(2, '0')}/index.html`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isValidPlaygroundMessage(event.data)) return;
      if (event.data.chapterId !== chapter.id) return;

      onAwardXp(chapter.id, event.data.score);
      setLastXpEvent(`Received +${Math.round(event.data.score)} XP via postMessage bridge`);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [chapter.id, onAwardXp]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs">
        <div className="flex items-center gap-2 text-[#575651]">
          <Gamepad2 className="h-4 w-4 text-[#B45309]" />
          <span>
            Google Playground Drop-In Adapter • Mounting{' '}
            <code className="border border-[#E5E3DC] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#141413]">
              {src}
            </code>
          </span>
        </div>
        {lastXpEvent && (
          <span className="font-mono text-[11px] text-[#047857]">{lastXpEvent}</span>
        )}
      </div>

      <div className="relative h-[520px] w-full overflow-hidden border border-[#141413] bg-white">
        <iframe
          title={`${chapter.title} Playground Game`}
          src={src}
          sandbox="allow-scripts allow-same-origin"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}

function UnityPortalSlot({ chapter }: { chapter: ChapterMeta }) {
  const [mounted, setMounted] = useState(false);
  const [buildAvailable, setBuildAvailable] = useState<boolean | null>(null);
  const unityPath =
    chapter.unityBuildPath ?? `/unity/ch${String(chapter.id).padStart(2, '0')}/index.html`;

  const handleLaunch = async () => {
    setMounted(true);
    try {
      const res = await fetch(unityPath, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      setBuildAvailable(res.ok && !contentType.includes('text/html; charset=utf-8'));
    } catch {
      setBuildAvailable(false);
    }
  };

  return (
    <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D9381E]">
            <Box className="h-4 w-4" />
            <span>On-Demand Unity WebGL / Spark Adapter</span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-[#141413]">
            Lazy-Loaded 3D Simulation Slot ({unityPath})
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-[#575651]">
            Unity builds are never bundled into the main app. They mount only on click and unmount cleanly when you exit this portal to free WebGL memory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (mounted ? setMounted(false) : void handleLaunch())}
          className="border border-[#141413] bg-[#141413] px-4 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[#D9381E]"
        >
          {mounted ? 'Unload WebGL Build' : 'Mount Unity Build'}
        </button>
      </div>

      {mounted && buildAvailable === false && (
        <div className="mt-4 border border-[#E5E3DC] bg-white p-4 text-xs text-[#575651]">
          <p className="font-medium text-[#141413]">
            No Unity WebGL export found at <code>{unityPath}</code> yet.
          </p>
          <p className="mt-1">
            To activate this slot, export a Unity Spark / Unity WebGL build into{' '}
            <code>public{unityPath.replace('/index.html', '')}</code>.
          </p>
          {chapter.promptSeed && (
            <p className="mt-2 border-l-2 border-[#D9381E] pl-3 italic text-[#141413]">
              Prompt seed: “{chapter.promptSeed}”
            </p>
          )}
        </div>
      )}

      {mounted && buildAvailable === true && (
        <div className="mt-4 h-[480px] w-full border border-[#141413] bg-white">
          <iframe
            title={`${chapter.title} Unity Build`}
            src={unityPath}
            className="h-full w-full border-0"
          />
        </div>
      )}
    </div>
  );
}

export function PortalHost({
  chapter,
  earnedScore,
  isCompleted,
  onBack,
  onAwardXp,
}: PortalHostProps) {
  const island = ISLAND_BY_ID[chapter.unitId];
  const [activeLens, setActiveLens] = useState<LensTab>('play');
  const [activeEngine, setActiveEngine] = useState<PortalEngine>(chapter.engine);
  const [openDrawerIdx, setOpenDrawerIdx] = useState<number | null>(0);
  const theoryRef = useRef<HTMLDivElement>(null);

  // Lenis smooth scroll + anime.js entrance for Under the Hood theory blocks
  useEffect(() => {
    if (activeLens !== 'theory') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = prefersReduced
      ? null
      : new Lenis({
          duration: 0.9,
          smoothWheel: true,
        });

    let rafId = 0;
    if (lenis) {
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    if (!prefersReduced && theoryRef.current) {
      const cards = theoryRef.current.querySelectorAll('.theory-reveal');
      if (cards.length > 0) {
        animate(cards, {
          opacity: [0, 1],
          translateY: [14, 0],
          duration: 420,
          delay: (_el, index) => (index ?? 0) * 70,
        });
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [activeLens, chapter.id]);

  const renderNativeLab = () => {
    if (chapter.id === 1) {
      return (
        <Suspense fallback={<div className="p-8 text-sm text-[#575651]">Loading Conservation Scale…</div>}>
          <Ch01ConservationScale
            onComplete={(score) => onAwardXp(1, score, true)}
          />
        </Suspense>
      );
    }
    if (chapter.id === 9) {
      return (
        <Suspense fallback={<div className="p-8 text-sm text-[#575651]">Loading Optical Bench…</div>}>
          <Ch09OpticalBench
            onComplete={(score) => onAwardXp(9, score, true)}
          />
        </Suspense>
      );
    }

    return (
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-6">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#575651]">
          <Sparkles className="h-4 w-4" style={{ color: island.accent }} />
          <span>Phase 2+ Native Lab Blueprint</span>
        </div>
        <h3 className="mt-2 text-lg font-semibold text-[#141413]">{chapter.experienceTitle}</h3>
        <p className="mt-1 max-w-2xl text-sm text-[#575651]">{chapter.experienceSummary}</p>
        <p className="mt-4 text-xs text-[#575651]">
          Phase 1 Tracer Bullet ships full interactive native labs for <strong>Ch. 1</strong> &amp;{' '}
          <strong>Ch. 9</strong> and the live Playground drop-in on <strong>Ch. 13</strong>. Explore{' '}
          <strong>Under the Hood</strong> and <strong>Who Found It</strong> in the tabs above for complete NCERT equations and scientist stories for this chapter.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveLens('theory')}
            className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#FAF9F6]"
          >
            Open Under the Hood (KaTeX)
          </button>
          <button
            type="button"
            onClick={() => setActiveEngine('playground')}
            className="border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
          >
            Test Playground Drop-In Slot
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E3DC] bg-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="mt-0.5 inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Archipelago</span>
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#575651]">
              <span style={{ color: island.accent }}>
                Island {island.roman} • {island.name}
              </span>
              <span>/</span>
              <span>Chapter {chapter.id}</span>
            </div>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-[#141413]">
              {chapter.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs text-[#141413] tabular-nums">
            Best: {earnedScore} XP {isCompleted ? '• ✓ Solved' : ''}
          </div>
          {/* Engine Adapter Switcher */}
          <div className="flex border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
            {(['native', 'playground', 'unity'] as PortalEngine[]).map((eng) => (
              <button
                key={eng}
                type="button"
                onClick={() => setActiveEngine(eng)}
                className={`px-2.5 py-1 font-mono text-[11px] uppercase transition-colors ${
                  activeEngine === eng
                    ? 'bg-[#141413] text-[#FAF9F6]'
                    : 'text-[#575651] hover:text-[#141413]'
                }`}
              >
                {eng}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Lens Studio Tabs */}
      <div
        role="tablist"
        aria-label="3-Lens Studio"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        <button
          role="tab"
          aria-selected={activeLens === 'play'}
          type="button"
          onClick={() => setActiveLens('play')}
          className={`flex items-center gap-2.5 border p-3.5 text-left transition-colors ${
            activeLens === 'play'
              ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
              : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
          }`}
        >
          <FlaskConical className="h-4 w-4 shrink-0" />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-75">Lens 01</div>
            <div className="text-sm font-semibold">PLAY — Interactive Lab</div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeLens === 'theory'}
          type="button"
          onClick={() => setActiveLens('theory')}
          className={`flex items-center gap-2.5 border p-3.5 text-left transition-colors ${
            activeLens === 'theory'
              ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
              : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-75">Lens 02</div>
            <div className="text-sm font-semibold">UNDER THE HOOD — Proofs</div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeLens === 'scientists'}
          type="button"
          onClick={() => setActiveLens('scientists')}
          className={`flex items-center gap-2.5 border p-3.5 text-left transition-colors ${
            activeLens === 'scientists'
              ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
              : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
          }`}
        >
          <Users className="h-4 w-4 shrink-0" />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-75">Lens 03</div>
            <div className="text-sm font-semibold">WHO FOUND IT — Pioneers</div>
          </div>
        </button>
      </div>

      {/* Lens Body */}
      <div className="min-w-0 max-w-full border border-[#E5E3DC] bg-white p-4 sm:p-6">
        {activeLens === 'play' && (
          <div className="min-w-0">
            {activeEngine === 'native' && renderNativeLab()}
            {activeEngine === 'playground' && (
              <PlaygroundFrame
                chapter={chapter}
                onAwardXp={(id, score) => onAwardXp(id, score, true)}
              />
            )}
            {activeEngine === 'unity' && <UnityPortalSlot chapter={chapter} />}
          </div>
        )}

        {activeLens === 'theory' && (
          <div ref={theoryRef} className="flex min-w-0 flex-col gap-6">
            <div className="theory-reveal min-w-0">
              <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
                NCERT Equations &amp; Formulae (KaTeX)
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {chapter.equations.map((eq, idx) => (
                  <div key={idx} className="min-w-0 border border-[#E5E3DC] bg-[#FAF9F6] p-4">
                    <div className="text-xs font-medium text-[#575651]">{eq.label}</div>
                    <div className="mt-2">
                      <KatexFormula latex={eq.latex} displayMode />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="theory-reveal">
              <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
                First-Principles Mechanisms
              </div>
              <ul className="mt-3 flex flex-col gap-2.5">
                {chapter.underTheHood.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3 border border-[#E5E3DC] bg-white p-3.5 text-sm leading-relaxed text-[#141413]"
                  >
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: island.accent }}
                    >
                      0{idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="theory-reveal">
              <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
                Interactive “Why?” Drawers
              </div>
              <div className="mt-3 flex flex-col gap-2">
                {chapter.whyDrawers.map((drawer, idx) => {
                  const isOpen = openDrawerIdx === idx;
                  return (
                    <div key={idx} className="border border-[#E5E3DC] bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => setOpenDrawerIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-[#141413]"
                      >
                        <span>{drawer.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#E5E3DC] bg-white px-4 py-3 text-sm leading-relaxed text-[#575651]">
                          {drawer.answerLatex && (
                            <div className="mb-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
                              <KatexFormula latex={drawer.answerLatex} displayMode />
                            </div>
                          )}
                          <p>{drawer.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeLens === 'scientists' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
                  Global &amp; Indian Scientific Heritage
                </div>
                <p className="mt-0.5 text-sm text-[#575651]">
                  Discover the scientists who uncovered the principles behind {chapter.title}.
                </p>
              </div>
              <Globe2 className="h-5 w-5 text-[#575651]" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {chapter.scientists.map((sci, idx) => (
                <article
                  key={idx}
                  className="flex flex-col justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          sci.origin === 'Indian'
                            ? 'border-[#047857] bg-[#047857]/10 text-[#047857]'
                            : 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8]'
                        }`}
                      >
                        {sci.origin} Pioneer
                      </span>
                      <span className="font-mono text-xs text-[#575651]">{sci.era}</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-[#141413]">{sci.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#575651]">
                      {sci.contribution}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
