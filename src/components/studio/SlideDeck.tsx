import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { animate, createScope } from 'animejs';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
  ScrollText,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ChapterMeta, VigyanProgress } from '../../types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';

interface SlideDeckProps {
  chapter: ChapterMeta;
  accent: string;
  progress: VigyanProgress;
  onMarkSlideRead: (slideId: string) => void;
  onAwardCheckpointXp: (checkpointId: string, xpReward: number) => void;
}

export function SlideDeck({
  chapter,
  accent,
  progress,
  onMarkSlideRead,
  onAwardCheckpointXp,
}: SlideDeckProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'slides' | 'scroll' | 'reactions'>('slides');
  const [reactionTypeFilter, setReactionTypeFilter] = useState<string>('All');
  const [whyOpen, setWhyOpen] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const slideCardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const currentSlide = chapter.slides[slideIdx] ?? chapter.slides[0];
  const reactions = chapter.reactions ?? [];
  const reactionCategories = [
    'All',
    ...Array.from(new Set(reactions.map((r) => r.reactionType))),
  ];
  const filteredReactions =
    reactionTypeFilter === 'All'
      ? reactions
      : reactions.filter((r) => r.reactionType === reactionTypeFilter);

  // Mark active slide as read
  useEffect(() => {
    if (currentSlide) {
      onMarkSlideRead(currentSlide.id);
    }
  }, [currentSlide, onMarkSlideRead]);

  // ArrowLeft / ArrowRight keyboard navigation in Slide mode
  useEffect(() => {
    if (viewMode !== 'slides') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setWhyOpen(false);
        setSlideIdx((prev) => Math.min(chapter.slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setWhyOpen(false);
        setSlideIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, chapter.slides.length]);

  // Subtle slide transition using animejs createScope
  useEffect(() => {
    if (viewMode !== 'slides' || reducedMotion || !slideCardRef.current) return;
    const el = slideCardRef.current;
    const scope = createScope({ root: el }).add(() => {
      animate(el, {
        opacity: [0.65, 1],
        translateY: [8, 0],
        duration: 240,
      });
    });
    return () => scope.revert();
  }, [slideIdx, viewMode, reducedMotion]);

  // Lenis + animejs reveal in Notebook Scroll View
  useEffect(() => {
    if (viewMode !== 'scroll') return;

    const lenis = reducedMotion
      ? null
      : new Lenis({
          duration: 0.85,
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

    const container = scrollContainerRef.current;
    const scope =
      !reducedMotion && container
        ? createScope({ root: container }).add(() => {
            const blocks = container.querySelectorAll('.notebook-block');
            if (blocks.length > 0) {
              animate(blocks, {
                opacity: [0, 1],
                translateY: [12, 0],
                duration: 360,
                delay: (_el, index) => (index ?? 0) * 55,
              });
            }
          })
        : null;

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      scope?.revert();
    };
  }, [viewMode, reducedMotion]);

  const handleCheckSelect = (slideId: string, optionIdx: number, correctIndex: number, xpReward: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [slideId]: optionIdx }));
    if (optionIdx === correctIndex) {
      onAwardCheckpointXp(`slide:${slideId}`, xpReward);
    }
  };

  if (!currentSlide) {
    return (
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-6 text-sm text-[#575651]">
        No slides configured for this chapter.
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Mode & Progress Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#575651]">
            Concept Slides • {chapter.slides.length} Frames
          </div>
          <p className="mt-0.5 text-xs text-[#575651]">
            Use Left / Right arrow keys or toggle Notebook Scroll View for continuous revision.
          </p>
        </div>

        <div className="flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setViewMode('slides')}
            className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'slides'
                ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Concept Slides</span>
          </button>

          {reactions.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode('reactions')}
              className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'reactions'
                  ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                  : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Reaction &amp; Colour Sheet ({reactions.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setViewMode('scroll')}
            className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'scroll'
                ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Notebook Scroll</span>
          </button>
        </div>
      </div>

      {viewMode === 'reactions' && reactions.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#141413]">
                Single-Go Board Reaction, Colour &amp; Gas Master Sheet
              </h3>
              <p className="text-xs text-[#575651]">
                Every essential reaction with colour changes, gas evolution, precipitate notes, and CBSE exam significance.
              </p>
            </div>

            <div className="flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {reactionCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setReactionTypeFilter(cat)}
                  className={`shrink-0 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    reactionTypeFilter === cat
                      ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                      : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {filteredReactions.map((rxn) => (
              <article
                key={rxn.id}
                className="flex min-w-0 flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#141413]">
                      <RichTextWithMath text={rxn.title} />
                    </h4>
                    <span
                      className="border border-[#E5E3DC] bg-white px-2 py-0.5 font-mono text-[10px] font-medium"
                      style={{ color: accent }}
                    >
                      {rxn.reactionType}
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2">
                    <KatexFormula latex={rxn.equationLatex} displayMode />
                  </div>

                  {/* Colour Transition Strip */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-2 border border-[#E5E3DC] bg-white p-2">
                      {rxn.beforeHex && (
                        <span
                          className="h-4 w-4 shrink-0 border border-[#141413]"
                          style={{ backgroundColor: rxn.beforeHex }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-mono text-[9px] uppercase text-[#575651]">Before</div>
                        <div className="text-[#141413]">
                          <RichTextWithMath text={rxn.colourBefore} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border border-[#E5E3DC] bg-white p-2">
                      {rxn.afterHex && (
                        <span
                          className="h-4 w-4 shrink-0 border border-[#141413]"
                          style={{ backgroundColor: rxn.afterHex }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-mono text-[9px] uppercase text-[#575651]">After</div>
                        <div className="text-[#141413]">
                          <RichTextWithMath text={rxn.colourAfter} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {(rxn.gasEvolved || rxn.precipitate || rxn.conditions) && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {rxn.gasEvolved && (
                        <span className="border border-[#1D4ED8]/35 bg-[#EFF6FF] px-2 py-0.5 text-[#1E3A8A]">
                          <strong>Gas:</strong> <RichTextWithMath text={rxn.gasEvolved} />
                        </span>
                      )}
                      {rxn.precipitate && (
                        <span className="border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-[#065F46]">
                          <strong>Precipitate:</strong> <RichTextWithMath text={rxn.precipitate} />
                        </span>
                      )}
                      {rxn.conditions && (
                        <span className="border border-[#E5E3DC] bg-white px-2 py-0.5 text-[#575651]">
                          <strong>Condition:</strong> <RichTextWithMath text={rxn.conditions} />
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E5E3DC] pt-2 text-xs leading-relaxed text-[#575651]">
                  <strong className="text-[#141413]">Board Focus: </strong>
                  <RichTextWithMath text={rxn.boardImportance} />
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : viewMode === 'slides' ? (
        <div className="flex min-w-0 flex-col gap-4">
          {/* Hairline Progress Rule */}
          <div className="flex items-center gap-3">
            <div className="h-1.5 flex-1 bg-[#F3F1EB]">
              <div
                className="h-full transition-all"
                style={{
                  width: `${((slideIdx + 1) / chapter.slides.length) * 100}%`,
                  backgroundColor: accent,
                }}
              />
            </div>
            <span className="font-mono text-xs tabular-nums text-[#575651]">
              {String(slideIdx + 1).padStart(2, '0')} / {String(chapter.slides.length).padStart(2, '0')}
            </span>
          </div>

          {/* Active Slide Card */}
          <article
            ref={slideCardRef}
            className="min-w-0 border border-[#141413] bg-[#FAF9F6] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[11px] uppercase tracking-widest"
                style={{ color: accent }}
              >
                {currentSlide.eyebrow}
              </span>
              {progress.slidesReadIds.includes(currentSlide.id) && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#047857]">
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                  Read
                </span>
              )}
            </div>

            <h3 className="mt-2 text-lg font-semibold text-[#141413]">{currentSlide.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#141413]">{currentSlide.body}</p>

            {currentSlide.formulaLatex && (
              <div className="mt-4 min-w-0 overflow-x-auto border border-[#E5E3DC] bg-white px-4 py-3">
                <KatexFormula latex={currentSlide.formulaLatex} displayMode />
              </div>
            )}

            {currentSlide.whyDrawer && (
              <div className="mt-4 border border-[#E5E3DC] bg-white">
                <button
                  type="button"
                  aria-expanded={whyOpen}
                  onClick={() => setWhyOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-[#141413]"
                >
                  <span>Why? — {currentSlide.whyDrawer.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${whyOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.5}
                  />
                </button>
                {whyOpen && (
                  <div className="border-t border-[#E5E3DC] bg-[#FAF9F6] px-4 py-3 text-xs leading-relaxed text-[#575651]">
                    {currentSlide.whyDrawer.answerLatex && (
                      <div className="mb-2 overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2">
                        <KatexFormula latex={currentSlide.whyDrawer.answerLatex} displayMode />
                      </div>
                    )}
                    <p>{currentSlide.whyDrawer.answer}</p>
                  </div>
                )}
              </div>
            )}

            {currentSlide.check && (
              <div className="mt-4 border border-[#E5E3DC] bg-white p-4">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                  <span>Micro-Check</span>
                  <span className="text-[#047857]">+{currentSlide.check.xpReward} XP</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#141413]">
                  <RichTextWithMath text={currentSlide.check.question} />
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {currentSlide.check.options.map((opt, idx) => {
                    const chosen = selectedAnswers[currentSlide.id];
                    const isPicked = chosen === idx;
                    const isRight = idx === currentSlide.check?.correctIndex;
                    const alreadyPassed = progress.checkpointsPassedIds.includes(
                      `slide:${currentSlide.id}`,
                    );
                    let borderClass = 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]';
                    if (isPicked && isRight) {
                      borderClass = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
                    } else if (isPicked && !isRight) {
                      borderClass = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';
                    } else if (alreadyPassed && isRight) {
                      borderClass = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          handleCheckSelect(
                            currentSlide.id,
                            idx,
                            currentSlide.check!.correctIndex,
                            currentSlide.check!.xpReward,
                          )
                        }
                        className={`border px-3 py-2 text-left text-xs font-medium transition-colors ${borderClass}`}
                      >
                        <RichTextWithMath text={opt} />
                      </button>
                    );
                  })}
                </div>
                {(selectedAnswers[currentSlide.id] !== undefined ||
                  progress.checkpointsPassedIds.includes(`slide:${currentSlide.id}`)) && (
                  <div className="mt-3 border-t border-[#E5E3DC] pt-2.5 text-xs text-[#575651]">
                    {currentSlide.check.explanationLatex && (
                      <div className="mb-1.5 overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
                        <KatexFormula latex={currentSlide.check.explanationLatex} displayMode />
                      </div>
                    )}
                    <p>
                      <RichTextWithMath text={currentSlide.check.explanation} />
                    </p>
                  </div>
                )}
              </div>
            )}
          </article>

          {/* Previous / Next Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => {
                setWhyOpen(false);
                setSlideIdx((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#141413]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Previous</span>
            </button>

            <div className="flex flex-wrap justify-center gap-1.5">
              {chapter.slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => {
                    setWhyOpen(false);
                    setSlideIdx(idx);
                  }}
                  className={`h-2.5 w-2.5 border transition-colors ${
                    idx === slideIdx
                      ? 'border-[#141413] bg-[#141413]'
                      : 'border-[#C8C4B8] bg-[#FAF9F6] hover:border-[#141413]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={slideIdx === chapter.slides.length - 1}
              onClick={() => {
                setWhyOpen(false);
                setSlideIdx((prev) => Math.min(chapter.slides.length - 1, prev + 1));
              }}
              className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-medium text-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : (
        /* Continuous Archival Notebook Scroll View */
        <div ref={scrollContainerRef} className="flex min-w-0 flex-col gap-6">
          <div className="notebook-block flex flex-col gap-3">
            {chapter.slides.map((slide, idx) => (
              <article
                key={slide.id}
                className="min-w-0 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5"
              >
                <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
                  Slide {String(idx + 1).padStart(2, '0')} • {slide.eyebrow}
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#141413]">{slide.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#575651]">{slide.body}</p>
                {slide.formulaLatex && (
                  <div className="mt-3 overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2">
                    <KatexFormula latex={slide.formulaLatex} displayMode />
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="notebook-block min-w-0">
            <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
              NCERT Equations &amp; Formula Sheet (KaTeX)
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {chapter.equations.map((eq, idx) => (
                <div key={idx} className="min-w-0 border border-[#E5E3DC] bg-[#FAF9F6] p-4">
                  <div className="text-xs font-medium text-[#575651]">
                    <RichTextWithMath text={eq.label} />
                  </div>
                  <div className="mt-2 overflow-x-auto">
                    <KatexFormula latex={eq.latex} displayMode />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="notebook-block min-w-0">
            <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
              First-Principles Mechanisms
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {chapter.underTheHood.map((point, idx) => (
                <li
                  key={idx}
                  className="flex gap-3 border border-[#E5E3DC] bg-white p-3.5 text-sm leading-relaxed text-[#141413]"
                >
                  <span className="font-mono text-xs font-semibold" style={{ color: accent }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
