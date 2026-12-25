import { useEffect, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ActivityWalkthrough } from '../../types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';

interface ActivityStepperProps {
  activities: ActivityWalkthrough[];
  accent: string;
}

export function ActivityStepper({ activities, accent }: ActivityStepperProps) {
  const [actIdx, setActIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playSeq, setPlaySeq] = useState(0);
  const stageRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();

  const activity = activities[actIdx] ?? activities[0];
  const progressRatio = activity
    ? (stepIdx + 1) / Math.max(1, activity.steps.length)
    : 0;

  useEffect(() => {
    const svg = stageRef.current;
    if (!svg || reducedMotion || !activity) return;

    const scope = createScope({ root: svg }).add(() => {
      const bubbles = svg.querySelectorAll('.anim-bubble');
      if (bubbles.length > 0) {
        animate(bubbles, {
          translateY: [14, -18],
          opacity: [0.95, 0],
          duration: 1200,
          loop: true,
          delay: (_el, i) => (i ?? 0) * 180,
        });
      }

      const solids = svg.querySelectorAll('.anim-settle');
      if (solids.length > 0) {
        animate(solids, {
          translateY: [stepIdx === 0 ? -18 : -6, 0],
          opacity: [stepIdx === 0 ? 0.25 : 0.7, 1],
          duration: 550,
          delay: (_el, i) => (i ?? 0) * 60,
        });
      }

      const pulses = svg.querySelectorAll('.anim-pulse');
      if (pulses.length > 0) {
        animate(pulses, {
          scale: [0.95, 1.06],
          duration: 700,
        });
      }
    });

    return () => scope.revert();
  }, [actIdx, stepIdx, playSeq, reducedMotion, activity]);

  if (!activity) return null;

  const isCompleteStep = stepIdx >= activity.steps.length - 1;
  const liquidColor =
    stepIdx === 0
      ? activity.beforeHex
      : stepIdx === 1
        ? activity.afterHex
        : activity.afterHex;

  return (
    <div className="flex min-w-0 flex-col gap-4 border border-[#141413] bg-[#FAF9F6] p-4 sm:p-5">
      {/* Header & Activity Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-3">
        <div>
          <div
            className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest"
            style={{ color: accent }}
          >
            <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Animated Activity Walkthrough • {activity.ncertRef}</span>
          </div>
          <h4 className="mt-0.5 text-base font-semibold text-[#141413]">
            <RichTextWithMath text={activity.title} />
          </h4>
        </div>

        {activities.length > 1 && (
          <div className="flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {activities.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={idx === actIdx}
                onClick={() => {
                  setActIdx(idx);
                  setStepIdx(0);
                }}
                className={`shrink-0 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  idx === actIdx
                    ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                    : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                }`}
              >
                {item.ncertRef}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Two-Column Animated Stage + Step Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Animated Laboratory SVG Viewport */}
        <div className="flex flex-col justify-between border border-[#E5E3DC] bg-white p-3 lg:col-span-5">
          <svg
            ref={stageRef}
            viewBox="0 0 280 180"
            className="h-auto w-full border border-[#E5E3DC] bg-[#FAF9F6]"
            aria-label={activity.title}
          >
            {/* Lab Stage Bench Line */}
            <line x1={18} y1={154} x2={262} y2={154} stroke="#141413" strokeWidth={1.5} />

            {(activity.sceneKey === 'displacement' ||
              activity.sceneKey === 'decomposition' ||
              activity.sceneKey === 'precipitate' ||
              activity.sceneKey === 'acidGas' ||
              activity.sceneKey === 'esterification') && (
              <g>
                {/* Test Tube Outline */}
                <path
                  d="M 106 28 L 106 118 A 34 34 0 0 0 174 118 L 174 28 Z"
                  fill="#FFFFFF"
                  stroke="#141413"
                  strokeWidth={2}
                />
                {/* Solution / Solid Colour Transition Fill */}
                <path
                  d="M 108 76 L 108 118 A 32 32 0 0 0 172 118 L 172 76 Z"
                  fill={liquidColor}
                  fillOpacity={stepIdx === 0 ? 0.55 : 0.85}
                  className="transition-colors duration-500"
                />

                {/* Scene-specific reactants & reaction markers */}
                {activity.sceneKey === 'displacement' && (
                  <g className="anim-pulse">
                    <rect
                      x={134}
                      y={42}
                      width={12}
                      height={92}
                      rx={3}
                      fill={stepIdx >= 1 ? '#B45309' : '#94A3B8'}
                      stroke="#141413"
                      strokeWidth={1.4}
                    />
                    <rect x={131} y={40} width={18} height={5} fill="#64748B" stroke="#141413" strokeWidth={1.2} />
                  </g>
                )}

                {activity.sceneKey === 'decomposition' && (
                  <g className="anim-pulse">
                    <path d="M 140 132 C 148 140, 145 149, 140 151 C 135 149, 132 140, 140 132 Z" fill="#F97316" />
                  </g>
                )}

                {activity.sceneKey === 'precipitate' && stepIdx >= 1 && (
                  <g>
                    {[120, 132, 144, 156, 126, 148].map((px, i) => (
                      <circle
                        key={px}
                        cx={px}
                        cy={132 + (i % 2) * 6}
                        r={4.2}
                        fill="#FFFFFF"
                        stroke="#141413"
                        strokeWidth={1}
                        className="anim-settle"
                      />
                    ))}
                  </g>
                )}

                {(activity.gasEvolved || activity.sceneKey === 'acidGas' || activity.sceneKey === 'esterification') &&
                  stepIdx >= 1 && (
                    <g>
                      {[124, 138, 152, 132, 146].map((bx, i) => (
                        <circle
                          key={bx}
                          cx={bx}
                          cy={92 - (i % 3) * 14}
                          r={3.5}
                          fill="#FFFFFF"
                          stroke={accent}
                          strokeWidth={1.2}
                          className="anim-bubble"
                        />
                      ))}
                    </g>
                  )}

                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  {isCompleteStep ? 'Final Observation State' : `Stage ${stepIdx + 1} of ${activity.steps.length}`}
                </text>
              </g>
            )}

            {activity.sceneKey === 'thermite' && (
              <g>
                <polygon points="95,46 185,46 168,112 112,112" fill="#E5E3DC" stroke="#141413" strokeWidth={1.8} />
                <rect x={80} y={132} width={52} height={18} fill="#64748B" stroke="#141413" strokeWidth={1.4} />
                <rect x={148} y={132} width={52} height={18} fill="#64748B" stroke="#141413" strokeWidth={1.4} />
                {stepIdx >= 1 && (
                  <g className="anim-pulse">
                    <path d="M 140 112 L 140 144" stroke="#EA580C" strokeWidth={8} strokeLinecap="round" />
                    <circle cx={140} cy={138} r={10} fill="#F97316" fillOpacity={0.85} />
                  </g>
                )}
                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  {stepIdx >= 1 ? 'Molten Fe fills rail gap' : 'Fe2O3 + Al Thermite Charge'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'stomata' && (
              <g className="anim-pulse">
                <ellipse cx={140} cy={90} rx={78} ry={40} fill={liquidColor} stroke="#141413" strokeWidth={1.8} />
                <ellipse
                  cx={104}
                  cy={90}
                  rx={28}
                  ry={22}
                  fill="#FEF9C3"
                  fillOpacity={stepIdx === 0 ? 0.9 : 0.75}
                />
                <line x1={62} y1={90} x2={218} y2={90} stroke="#141413" strokeWidth={1.4} />
                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  {stepIdx === 2 ? 'Chlorophyll Zones -> Blue-Black Starch' : 'Variegated Leaf Test'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'optics' && (
              <g>
                <line x1={26} y1={90} x2={254} y2={90} stroke="#141413" strokeDasharray="4 3" strokeWidth={1.2} />
                <path d="M 144 36 Q 158 90 144 144 Q 130 90 144 36 Z" fill="#DBEAFE" stroke="#141413" strokeWidth={1.6} />
                <line x1={38} y1={56} x2={144} y2={56} stroke="#D9381E" strokeWidth={1.8} />
                <line x1={38} y1={124} x2={144} y2={124} stroke="#D9381E" strokeWidth={1.8} />
                {stepIdx >= 1 && (
                  <g className="anim-pulse">
                    <line x1={144} y1={56} x2={228} y2={90} stroke="#047857" strokeWidth={1.8} />
                    <line x1={144} y1={124} x2={228} y2={90} stroke="#047857" strokeWidth={1.8} />
                    <circle cx={228} cy={90} r={5} fill="#047857" />
                  </g>
                )}
                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  Parallel Sunlight Converges at F
                </text>
              </g>
            )}

            {activity.sceneKey === 'genetics' && (
              <g className="anim-pulse">
                <circle cx={88} cy={52} r={20} fill="#FFFFFF" stroke="#047857" strokeWidth={1.8} />
                <text x={88} y={56} textAnchor="middle" fontSize={13} fontFamily="monospace" fill="#141413">TT</text>
                <circle cx={192} cy={52} r={20} fill="#FFFFFF" stroke="#B45309" strokeWidth={1.8} />
                <text x={192} y={56} textAnchor="middle" fontSize={13} fontFamily="monospace" fill="#141413">tt</text>
                {stepIdx >= 1 && (
                  <g className="anim-settle">
                    <line x1={88} y1={72} x2={140} y2={104} stroke="#141413" strokeWidth={1.4} />
                    <line x1={192} y1={72} x2={140} y2={104} stroke="#141413" strokeWidth={1.4} />
                    <rect x={116} y={104} width={48} height={28} fill="#DCFCE7" stroke="#047857" strokeWidth={1.6} />
                    <text x={140} y={122} textAnchor="middle" fontSize={12} fontFamily="monospace" fill="#047857">
                      {stepIdx === 2 ? '3:1 F2' : 'F1: Tt'}
                    </text>
                  </g>
                )}
                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  Allele Segregation &amp; Dominance
                </text>
              </g>
            )}

            {activity.sceneKey === 'ecosystem' && (
              <g>
                {[
                  { x: 60, y: 120, w: 160, h: 24, label: 'T1: 10,000 J', fill: '#15803D' },
                  { x: 80, y: 94, w: 120, h: 22, label: 'T2: 1,000 J', fill: '#16A34A' },
                  { x: 100, y: 70, w: 80, h: 20, label: 'T3: 100 J', fill: '#D97706' },
                  { x: 118, y: 48, w: 44, h: 18, label: '10 J', fill: '#B45309' },
                ].map((bar, idx) => (
                  <g key={bar.label} className={stepIdx >= 1 ? 'anim-settle' : ''}>
                    <rect
                      x={bar.x}
                      y={bar.y}
                      width={bar.w}
                      height={bar.h}
                      fill={bar.fill}
                      fillOpacity={idx <= stepIdx + 1 ? 0.9 : 0.25}
                      stroke="#141413"
                      strokeWidth={1.2}
                    />
                    <text x={140} y={bar.y + bar.h * 0.68} textAnchor="middle" fontSize={9.5} fontFamily="monospace" fill="#FFFFFF">
                      {bar.label}
                    </text>
                  </g>
                ))}
                <text x={140} y={170} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                  90% Lost as Heat at Each Step
                </text>
              </g>
            )}
          </svg>

          {/* Before / After Swatch Pair */}
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] p-2">
              <span
                className="h-4 w-4 shrink-0 border border-[#141413]"
                style={{ backgroundColor: activity.beforeHex }}
              />
              <div className="min-w-0 leading-tight">
                <div className="font-mono text-[9px] uppercase text-[#575651]">Before</div>
                <div className="font-medium text-[#141413]">
                  <RichTextWithMath text={activity.beforeLabel} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] p-2">
              <span
                className="h-4 w-4 shrink-0 border border-[#141413]"
                style={{ backgroundColor: activity.afterHex }}
              />
              <div className="min-w-0 leading-tight">
                <div className="font-mono text-[9px] uppercase text-[#575651]">After</div>
                <div className="font-medium text-[#141413]">
                  <RichTextWithMath text={activity.afterLabel} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step Controls & Reaction Details */}
        <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-7">
          <div className="flex flex-col gap-3">
            {/* Step Progress + Playback Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {activity.steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    className={`min-w-[32px] border px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                      idx === stepIdx
                        ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                        : idx < stepIdx
                          ? 'border-[#047857] bg-[#047857]/10 text-[#047857]'
                          : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#575651]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaySeq((n) => n + 1)}
                  className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#141413] hover:border-[#141413]"
                >
                  <Play className="h-3 w-3" />
                  <span>Replay Step</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStepIdx(0)}
                  className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#575651] hover:border-[#141413] hover:text-[#141413]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="h-1 w-full bg-[#F3F1EB]">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${progressRatio * 100}%`, backgroundColor: accent }}
              />
            </div>

            {/* Active Step Explanation */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${actIdx}-${stepIdx}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] p-3.5 text-sm leading-relaxed text-[#141413]"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                  Step {stepIdx + 1} of {activity.steps.length}
                </div>
                <p className="mt-1">
                  <RichTextWithMath text={activity.steps[stepIdx] ?? ''} />
                </p>
              </motion.div>
            </AnimatePresence>

            {activity.equationLatex && (
              <div className="overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2">
                <KatexFormula latex={activity.equationLatex} displayMode />
              </div>
            )}

            {/* Gas / Precipitate Tags + Why & Board Result */}
            {(activity.gasEvolved || activity.precipitate) && (
              <div className="flex flex-wrap gap-2 text-xs">
                {activity.gasEvolved && (
                  <span className="border border-[#1D4ED8]/40 bg-[#EFF6FF] px-2.5 py-1 text-[#1E3A8A]">
                    <strong>Gas Evolved:</strong> <RichTextWithMath text={activity.gasEvolved} />
                  </span>
                )}
                {activity.precipitate && (
                  <span className="border border-[#047857]/40 bg-[#ECFDF5] px-2.5 py-1 text-[#065F46]">
                    <strong>Precipitate:</strong> <RichTextWithMath text={activity.precipitate} />
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#575651]">
                <div className="font-semibold text-[#141413]">Why &amp; How It Happens</div>
                <p className="mt-1">
                  <RichTextWithMath text={activity.whyHappens} />
                </p>
              </div>
              <div className="border border-[#047857]/40 bg-[#ECFDF5]/60 p-3 text-xs leading-relaxed text-[#141413]">
                <div className="flex items-center gap-1 font-semibold text-[#047857]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Board Result</span>
                </div>
                <p className="mt-1">
                  <RichTextWithMath text={activity.boardResult} />
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E3DC] pt-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] disabled:opacity-40 hover:border-[#141413]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous Step</span>
            </button>
            <button
              type="button"
              disabled={stepIdx >= activity.steps.length - 1}
              onClick={() => setStepIdx((s) => Math.min(activity.steps.length - 1, s + 1))}
              className="inline-flex items-center gap-1 border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] disabled:opacity-40"
            >
              <span>Next Step</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
