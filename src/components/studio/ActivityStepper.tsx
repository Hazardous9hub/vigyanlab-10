import { useEffect, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { AnimatePresence, motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ActivityWalkthrough } from '../../types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';

interface ActivityStepperProps {
  activities: ActivityWalkthrough[];
  accent: string;
  /** When expanded full-width, renders 2 columns; inside narrow split desk, stacks cleanly so SVG stays large & readable. */
  wide?: boolean;
}

export function ActivityStepper({ activities, accent, wide = false }: ActivityStepperProps) {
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
  const liquidColor = stepIdx === 0 ? activity.beforeHex : activity.afterHex;

  return (
    <div className="journal-card min-w-0 max-w-full space-y-4 p-4 sm:p-5">
      {/* Header & WRAPPING Activity Selector (ZERO right-edge clipping!) */}
      <div className="space-y-2.5 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            <DoodleIcon name="flask" size={15} strokeWidth={3.2} />
            <span>Animated Activity • {activity.ncertRef}</span>
          </div>
          <h4 className="mt-0.5 break-words text-sm font-extrabold text-[var(--journal-ink)] sm:text-base">
            <RichTextWithMath text={activity.title} />
          </h4>
        </div>

        {activities.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {activities.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={idx === actIdx}
                onClick={() => {
                  setActIdx(idx);
                  setStepIdx(0);
                }}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                  idx === actIdx
                    ? 'border-[var(--journal-ink)] bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                    : 'border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-ink)] hover:border-[var(--journal-ink)]'
                }`}
              >
                {item.ncertRef}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Responsive Stage: Stacked cleanly in narrow split desk, 2-col when expanded */}
      <div className={wide ? 'grid grid-cols-1 items-start gap-5 lg:grid-cols-12' : 'space-y-4'}>
        {/* Animated Lab SVG Stage — full aspect ratio, never cropped */}
        <div className={`min-w-0 rounded-xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 ${wide ? 'lg:col-span-5' : ''}`}>
          <svg
            ref={stageRef}
            viewBox="0 0 280 185"
            className="mx-auto block h-auto w-full max-w-[340px]"
            aria-label={activity.title}
          >
            <line x1={18} y1={154} x2={262} y2={154} stroke="var(--journal-ink)" strokeWidth={1.8} />

            {(activity.sceneKey === 'displacement' ||
              activity.sceneKey === 'decomposition' ||
              activity.sceneKey === 'precipitate' ||
              activity.sceneKey === 'acidGas' ||
              activity.sceneKey === 'esterification') && (
              <g>
                <path
                  d="M 106 28 L 106 118 A 34 34 0 0 0 174 118 L 174 28 Z"
                  fill="var(--journal-surface)"
                  stroke="var(--journal-ink)"
                  strokeWidth={2.2}
                />
                <path
                  d="M 108 76 L 108 118 A 32 32 0 0 0 172 118 L 172 76 Z"
                  fill={liquidColor}
                  fillOpacity={stepIdx === 0 ? 0.55 : 0.88}
                  className="transition-colors duration-500"
                />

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
                        fill={activity.afterHex}
                        stroke="var(--journal-ink)"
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

                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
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
                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx >= 1 ? 'Molten Fe fills rail gap' : 'Fe2O3 + Al Thermite Charge'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'stomata' && (
              <g className="anim-pulse">
                <ellipse cx={140} cy={90} rx={78} ry={40} fill={liquidColor} stroke="#141413" strokeWidth={1.8} />
                <ellipse cx={104} cy={90} rx={28} ry={22} fill="#FEF9C3" fillOpacity={0.85} />
                <line x1={62} y1={90} x2={218} y2={90} stroke="#141413" strokeWidth={1.4} />
                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 2 ? 'Chlorophyll → Blue-Black Starch' : 'Variegated Leaf Test'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'optics' && (
              <g>
                <line x1={26} y1={90} x2={254} y2={90} stroke="var(--journal-muted)" strokeDasharray="4 3" strokeWidth={1.2} />
                <path d="M 144 36 Q 158 90 144 144 Q 130 90 144 36 Z" fill="#DBEAFE" stroke="#141413" strokeWidth={1.6} />
                <line x1={38} y1={56} x2={144} y2={56} stroke="#D9381E" strokeWidth={2} />
                <line x1={38} y1={124} x2={144} y2={124} stroke="#D9381E" strokeWidth={2} />
                {stepIdx >= 1 && (
                  <g className="anim-pulse">
                    <line x1={144} y1={56} x2={228} y2={90} stroke="#047857" strokeWidth={2} />
                    <line x1={144} y1={124} x2={228} y2={90} stroke="#047857" strokeWidth={2} />
                    <circle cx={228} cy={90} r={5} fill="#047857" />
                  </g>
                )}
                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
                  Parallel Sunlight Converges at F
                </text>
              </g>
            )}

            {activity.sceneKey === 'phototropism' && (
              <g>
                {/* Open window sun rays on right */}
                <g className="anim-pulse">
                  <circle cx={242} cy={46} r={14} fill="#FACC15" stroke="#B45309" strokeWidth={1.8} />
                  <line x1={224} y1={52} x2={176} y2={66} stroke="#F59E0B" strokeWidth={2} strokeDasharray="4 3" />
                  <line x1={226} y1={62} x2={182} y2={78} stroke="#F59E0B" strokeWidth={2} strokeDasharray="4 3" />
                  <line x1={220} y1={42} x2={172} y2={52} stroke="#F59E0B" strokeWidth={1.8} strokeDasharray="4 3" />
                </g>
                {/* Conical flask */}
                <path
                  d="M 102 92 L 102 108 L 76 146 A 8 8 0 0 0 83 154 L 157 154 A 8 8 0 0 0 164 146 L 138 108 L 138 92 Z"
                  fill="var(--journal-surface)"
                  stroke="var(--journal-ink)"
                  strokeWidth={2}
                />
                <path d="M 88 130 L 152 130 L 160 148 L 80 148 Z" fill="#93C5FD" fillOpacity={0.55} />
                {/* Roots curving down (positive geotropism) */}
                <path d="M 120 112 Q 112 130 108 144" fill="none" stroke="#92400E" strokeWidth={2.2} strokeLinecap="round" />
                <path d="M 120 112 Q 128 132 132 146" fill="none" stroke="#92400E" strokeWidth={2} strokeLinecap="round" />
                {/* Shoot upright (Step 0) -> bending toward sunlight (Step 1+) */}
                <path
                  d={stepIdx === 0 ? 'M 120 112 L 120 56' : stepIdx === 1 ? 'M 120 112 Q 126 80 148 56' : 'M 120 112 Q 132 76 172 56'}
                  fill="none"
                  stroke="#047857"
                  strokeWidth={5}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
                {/* Leaves */}
                <ellipse
                  cx={stepIdx === 0 ? 120 : stepIdx === 1 ? 150 : 174}
                  cy={stepIdx === 0 ? 50 : 52}
                  rx={12}
                  ry={6}
                  transform={`rotate(${stepIdx === 0 ? 0 : -24} ${stepIdx === 0 ? 120 : stepIdx === 1 ? 150 : 174} ${stepIdx === 0 ? 50 : 52})`}
                  fill="#16A34A"
                  stroke="#14532D"
                  strokeWidth={1.4}
                />
                <text x={140} y={174} textAnchor="middle" fontSize={10.2} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 0 ? 'Upright Shoot Inside Dark Box' : 'Auxin Moves to Shade → Bends to Light'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'reproduction' && (
              <g>
                {/* Left: Yeast Budding */}
                <g>
                  <ellipse cx={84} cy={96} rx={26} ry={30} fill="#FEF3C7" stroke="#B45309" strokeWidth={2.2} />
                  <circle cx={82} cy={98} r={7} fill="#D97706" fillOpacity={0.6} />
                  {stepIdx >= 1 && (
                    <ellipse cx={112} cy={78} rx={12} ry={14} fill="#FDE68A" stroke="#B45309" strokeWidth={2} className="anim-pulse" />
                  )}
                  {stepIdx >= 2 && (
                    <ellipse cx={126} cy={62} rx={8} ry={9} fill="#FDE68A" stroke="#B45309" strokeWidth={1.8} className="anim-settle" />
                  )}
                  <text x={92} y={144} textAnchor="middle" fontSize={9.5} fontWeight="bold" fill="#B45309">
                    Yeast Budding
                  </text>
                </g>
                {/* Divider */}
                <line x1={144} y1={32} x2={144} y2={146} stroke="var(--journal-border)" strokeDasharray="4 4" strokeWidth={1.4} />
                {/* Right: Rhizopus bread mould sporangia */}
                <g>
                  <rect x={164} y={118} width={88} height={18} rx={5} fill="#E7D3B7" stroke="#78350F" strokeWidth={1.6} />
                  <line x1={186} y1={118} x2={186} y2={76} stroke="#78350F" strokeWidth={2.6} />
                  <line x1={212} y1={118} x2={212} y2={64} stroke="#78350F" strokeWidth={2.6} />
                  <line x1={236} y1={118} x2={236} y2={84} stroke="#78350F" strokeWidth={2.4} />
                  <circle cx={186} cy={72} r={9} fill={stepIdx >= 1 ? '#451A03' : '#A16207'} stroke="var(--journal-ink)" strokeWidth={1.4} />
                  <circle cx={212} cy={58} r={11} fill={stepIdx >= 1 ? '#451A03' : '#A16207'} stroke="var(--journal-ink)" strokeWidth={1.4} />
                  <circle cx={236} cy={80} r={8} fill={stepIdx >= 1 ? '#451A03' : '#A16207'} stroke="var(--journal-ink)" strokeWidth={1.4} />
                  {stepIdx >= 2 && (
                    <g>
                      {[202, 224, 214, 198, 232].map((sx, i) => (
                        <circle key={sx} cx={sx} cy={44 - (i % 3) * 7} r={2.8} fill="#78350F" className="anim-bubble" />
                      ))}
                    </g>
                  )}
                  <text x={208} y={144} textAnchor="middle" fontSize={9.5} fontWeight="bold" fill="#78350F">
                    Rhizopus Sporangia
                  </text>
                </g>
                <text x={140} y={174} textAnchor="middle" fontSize={10.2} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 2 ? 'Bursting Sporangia Release Spores' : 'Unicellular Budding vs. Bread Mould Hyphae'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'prismDispersion' && (
              <g>
                {/* Incoming white light beam */}
                <line x1={22} y1={96} x2={108} y2={86} stroke="#141413" strokeWidth={4} strokeLinecap="round" />
                <line x1={22} y1={96} x2={108} y2={86} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
                {/* Glass Triangular Prism */}
                <polygon
                  points="140,36 88,136 192,136"
                  fill="#DBEAFE"
                  fillOpacity={0.62}
                  stroke="var(--journal-ink)"
                  strokeWidth={2.2}
                />
                {/* Dispersed VIBGYOR rays */}
                {stepIdx >= 1 && (
                  <g className="anim-pulse">
                    {[
                      { y1: 82, y2: 74, c: '#DC2626', lbl: 'R' },
                      { y1: 85, y2: 83, c: '#EA580C', lbl: 'O' },
                      { y1: 88, y2: 92, c: '#EAB308', lbl: 'Y' },
                      { y1: 91, y2: 101, c: '#16A34A', lbl: 'G' },
                      { y1: 94, y2: 110, c: '#2563EB', lbl: 'B' },
                      { y1: 97, y2: 119, c: '#4F46E5', lbl: 'I' },
                      { y1: 100, y2: 128, c: '#7C3AED', lbl: 'V' },
                    ].map((ray) => (
                      <g key={ray.lbl}>
                        <line x1={164} y1={ray.y1} x2={244} y2={ray.y2} stroke={ray.c} strokeWidth={2.4} strokeLinecap="round" />
                        {stepIdx >= 2 && (
                          <text x={253} y={ray.y2 + 3} fontSize={8} fontWeight="bold" fill={ray.c}>
                            {ray.lbl}
                          </text>
                        )}
                      </g>
                    ))}
                  </g>
                )}
                {/* Screen bar */}
                <rect x={244} y={66} width={5} height={70} rx={2} fill="var(--journal-ink)" />
                <text x={140} y={174} textAnchor="middle" fontSize={10.2} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 0 ? 'White Beam Strikes Angled Prism Face' : 'Red Bends Least • Violet Bends Most'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'ohmCircuit' && (
              <g>
                {/* Circuit Loop */}
                <rect x={34} y={38} width={128} height={96} rx={10} fill="none" stroke="var(--journal-ink)" strokeWidth={2.2} />
                {/* Battery Cells on bottom */}
                <rect x={68} y={120} width={58} height={26} rx={4} fill="var(--journal-surface)" stroke="var(--journal-ink)" strokeWidth={1.6} />
                {[0, 1, 2].map((cell) => (
                  <g key={cell} opacity={cell <= stepIdx ? 1 : 0.25}>
                    <line x1={78 + cell * 16} y1={125} x2={78 + cell * 16} y2={141} stroke="#D9381E" strokeWidth={2.6} />
                    <line x1={84 + cell * 16} y1={128} x2={84 + cell * 16} y2={138} stroke="var(--journal-ink)" strokeWidth={1.8} />
                  </g>
                ))}
                {/* Nichrome Resistor (top) */}
                <rect x={68} y={30} width={58} height={16} rx={3} fill="#FEF3C7" stroke="#B45309" strokeWidth={1.8} />
                <path d="M 73 38 L 79 33 L 85 43 L 91 33 L 97 43 L 103 33 L 109 43 L 115 33 L 121 38" fill="none" stroke="#B45309" strokeWidth={1.8} />
                {/* Voltmeter V in parallel above resistor */}
                <path d="M 62 38 L 62 16 L 132 16 L 132 38" fill="none" stroke="#1D4ED8" strokeWidth={1.6} />
                <circle cx={97} cy={16} r={10} fill="var(--journal-surface)" stroke="#1D4ED8" strokeWidth={2} />
                <text x={97} y={19.5} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#1D4ED8">V</text>
                {/* Ammeter A in series (right side) */}
                <circle cx={162} cy={86} r={11} fill="var(--journal-surface)" stroke="#047857" strokeWidth={2} />
                <text x={162} y={89.5} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#047857">A</text>
                {/* Animated current pulses */}
                {stepIdx >= 0 && (
                  <circle cx={46 + stepIdx * 10} cy={38} r={3.5} fill="#F59E0B" className="anim-pulse" />
                )}
                {/* Right side: Live V vs I Straight Line Plot */}
                <g transform="translate(184,32)">
                  <rect x={0} y={0} width={78} height={96} rx={6} fill="var(--journal-surface)" stroke="var(--journal-border)" strokeWidth={1.4} />
                  <line x1={14} y1={80} x2={68} y2={80} stroke="var(--journal-ink)" strokeWidth={1.5} />
                  <line x1={14} y1={80} x2={14} y2={16} stroke="var(--journal-ink)" strokeWidth={1.5} />
                  <text x={42} y={91} textAnchor="middle" fontSize={8.5} fontFamily="monospace" fill="var(--journal-muted)">I (A)</text>
                  <text x={7} y={48} textAnchor="middle" fontSize={8.5} fontFamily="monospace" fill="var(--journal-muted)" transform="rotate(-90 7 48)">V</text>
                  {/* Straight line through origin growing per step */}
                  <line
                    x1={14}
                    y1={80}
                    x2={stepIdx === 0 ? 32 : stepIdx === 1 ? 49 : 66}
                    y2={stepIdx === 0 ? 60 : stepIdx === 1 ? 41 : 22}
                    stroke="#D9381E"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                  {[
                    { x: 32, y: 60 },
                    { x: 49, y: 41 },
                    { x: 66, y: 22 },
                  ].slice(0, stepIdx + 1).map((pt, i) => (
                    <circle key={i} cx={pt.x} cy={pt.y} r={3.5} fill="#D9381E" className="anim-pulse" />
                  ))}
                  <text x={42} y={11} textAnchor="middle" fontSize={8} fontWeight="bold" fill="#D9381E">V/I = R</text>
                </g>
                <text x={140} y={174} textAnchor="middle" fontSize={10.2} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 0 ? '1 Cell: Ammeter Series • Voltmeter Parallel' : `Step ${stepIdx + 1}: Straight-Line V–I Plot (Constant T)`}
                </text>
              </g>
            )}

            {activity.sceneKey === 'kickingRod' && (
              <g>
                {/* U-shaped Horseshoe Magnet */}
                <path
                  d="M 88 134 L 192 134 A 20 20 0 0 0 212 114 L 212 52 L 182 52 L 182 106 L 98 106 L 98 52 L 68 52 L 68 114 A 20 20 0 0 0 88 134 Z"
                  fill="#CBD5E1"
                  stroke="var(--journal-ink)"
                  strokeWidth={2}
                />
                {/* Red N Pole & Blue S Pole */}
                <rect x={68} y={52} width={30} height={26} fill="#DC2626" stroke="var(--journal-ink)" strokeWidth={1.6} />
                <text x={83} y={69} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#FFFFFF">N</text>
                <rect x={182} y={52} width={30} height={26} fill="#1D4ED8" stroke="var(--journal-ink)" strokeWidth={1.6} />
                <text x={197} y={69} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#FFFFFF">S</text>
                {/* Magnetic Field Arrows N -> S */}
                <g stroke="#047857" strokeWidth={1.4} strokeDasharray="3 3">
                  <line x1={102} y1={60} x2={178} y2={60} />
                  <line x1={102} y1={74} x2={178} y2={74} />
                </g>
                {/* Suspended Aluminium Rod (kicks left/right with current polarity) */}
                <g
                  transform={`translate(${stepIdx === 0 ? 0 : stepIdx === 1 ? -18 : 18}, 0)`}
                  className="transition-transform duration-500"
                >
                  <line x1={140} y1={18} x2={140} y2={92} stroke="var(--journal-ink)" strokeWidth={2} />
                  <rect x={122} y={84} width={36} height={12} rx={4} fill="#F59E0B" stroke="var(--journal-ink)" strokeWidth={2} />
                  <text x={140} y={93} textAnchor="middle" fontSize={8.5} fontWeight="bold" fill="#141413">Al Rod</text>
                </g>
                {/* Force Arrow showing kick direction */}
                {stepIdx >= 1 && (
                  <g className="anim-pulse">
                    <text x={stepIdx === 1 ? 106 : 174} y={36} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#D9381E">
                      {stepIdx === 1 ? '← Force (F)' : 'Force (F) →'}
                    </text>
                  </g>
                )}
                <text x={140} y={174} textAnchor="middle" fontSize={10.2} fontFamily="monospace" fill="var(--journal-muted)">
                  {stepIdx === 0 ? 'Switch Open: Rod Rests Between N–S Poles' : stepIdx === 1 ? 'Current ON → Rod Kicks Left (FLHR)' : 'Polarity Reversed → Rod Kicks Opposite'}
                </text>
              </g>
            )}

            {activity.sceneKey === 'genetics' && (
              <g className="anim-pulse">
                <circle cx={88} cy={52} r={20} fill="#FFFFFF" stroke="#047857" strokeWidth={2} />
                <text x={88} y={56} textAnchor="middle" fontSize={13} fontFamily="monospace" fill="#141413">TT</text>
                <circle cx={192} cy={52} r={20} fill="#FFFFFF" stroke="#B45309" strokeWidth={2} />
                <text x={192} y={56} textAnchor="middle" fontSize={13} fontFamily="monospace" fill="#141413">tt</text>
                {stepIdx >= 1 && (
                  <g className="anim-settle">
                    <line x1={88} y1={72} x2={140} y2={104} stroke="var(--journal-ink)" strokeWidth={1.4} />
                    <line x1={192} y1={72} x2={140} y2={104} stroke="var(--journal-ink)" strokeWidth={1.4} />
                    <rect x={112} y={104} width={56} height={28} rx={8} fill="#DCFCE7" stroke="#047857" strokeWidth={1.8} />
                    <text x={140} y={122} textAnchor="middle" fontSize={12} fontFamily="monospace" fill="#047857">
                      {stepIdx === 2 ? '3:1 F2' : 'F1: Tt'}
                    </text>
                  </g>
                )}
                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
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
                      rx={4}
                      fill={bar.fill}
                      fillOpacity={idx <= stepIdx + 1 ? 0.92 : 0.3}
                      stroke="#141413"
                      strokeWidth={1.2}
                    />
                    <text x={140} y={bar.y + bar.h * 0.68} textAnchor="middle" fontSize={9.5} fontFamily="monospace" fill="#FFFFFF">
                      {bar.label}
                    </text>
                  </g>
                ))}
                <text x={140} y={174} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="var(--journal-muted)">
                  90% Lost as Heat at Each Step
                </text>
              </g>
            )}
          </svg>

          {/* Before / After Swatch Pair */}
          <div className="mt-2.5 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-2 rounded-lg border border-[var(--journal-border)] bg-[var(--journal-surface)] p-2">
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-[var(--journal-ink)]"
                style={{ backgroundColor: activity.beforeHex }}
              />
              <div className="min-w-0 leading-tight">
                <div className="font-mono text-[9px] uppercase text-[var(--journal-muted)]">Before</div>
                <div className="break-words font-bold text-[var(--journal-ink)]">
                  <RichTextWithMath text={activity.beforeLabel} />
                </div>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-2 rounded-lg border border-[var(--journal-border)] bg-[var(--journal-surface)] p-2">
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-[var(--journal-ink)]"
                style={{ backgroundColor: activity.afterHex }}
              />
              <div className="min-w-0 leading-tight">
                <div className="font-mono text-[9px] uppercase text-[var(--journal-muted)]">After</div>
                <div className="break-words font-bold text-[var(--journal-ink)]">
                  <RichTextWithMath text={activity.afterLabel} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step Controls & Explanation (full natural height, flex-wrap buttons!) */}
        <div className={`min-w-0 space-y-3 ${wide ? 'lg:col-span-7' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {activity.steps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Step ${idx + 1} of ${activity.steps.length}`}
                  aria-current={idx === stepIdx ? 'step' : undefined}
                  onClick={() => setStepIdx(idx)}
                  className={`h-8 min-w-[32px] rounded-full border font-mono text-xs font-bold transition-colors ${
                    idx === stepIdx
                      ? 'border-[var(--journal-ink)] bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                      : idx < stepIdx
                        ? 'border-[#047857] bg-[var(--marker-green)] text-[#047857]'
                        : 'border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-muted)]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaySeq((n) => n + 1)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-[11px] font-bold text-[var(--journal-ink)]"
              >
                <DoodleIcon name="play" size={12} strokeWidth={3.2} />
                <span>Replay</span>
              </button>
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-1 text-[11px] font-semibold text-[var(--journal-muted)]"
              >
                <DoodleIcon name="refresh-cw" size={12} strokeWidth={3.2} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--journal-rule)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressRatio * 100}%`, backgroundColor: accent }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${actIdx}-${stepIdx}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl border border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-xs leading-relaxed text-[var(--journal-ink)]"
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
                Step {stepIdx + 1} of {activity.steps.length}
              </div>
              <p className="mt-1 break-words">
                <RichTextWithMath text={activity.steps[stepIdx] ?? ''} />
              </p>
            </motion.div>
          </AnimatePresence>

          {activity.equationLatex && (
            <div
              className="min-w-0 overflow-x-auto rounded-xl border-2 border-dashed bg-[var(--marker-blue)] px-3 py-2.5 font-extrabold"
              style={{ borderColor: accent }}
            >
              <KatexFormula latex={activity.equationLatex} displayMode />
            </div>
          )}

          {(activity.gasEvolved || activity.precipitate) && (
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              {activity.gasEvolved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-blue)] px-2.5 py-1 text-[var(--journal-ink)]">
                  <DoodleIcon name="clouds" size={14} strokeWidth={3.2} /> Gas: <RichTextWithMath text={activity.gasEvolved} />
                </span>
              )}
              {activity.precipitate && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-amber)] px-2.5 py-1 text-[var(--journal-ink)]">
                  <DoodleIcon name="layers" size={14} strokeWidth={3.2} /> <RichTextWithMath text={activity.precipitate} />
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2">
            <div className="rounded-xl border border-[var(--journal-border)] bg-[var(--journal-surface)] p-3 text-xs leading-relaxed text-[var(--journal-muted)]">
              <div className="font-bold text-[var(--journal-ink)]">Why &amp; How It Happens</div>
              <p className="mt-0.5 break-words"><RichTextWithMath text={activity.whyHappens} /></p>
            </div>
            <div className="rounded-xl border-2 border-[#047857]/60 bg-[var(--marker-green)] p-3 text-xs leading-relaxed text-[var(--journal-ink)]">
              <div className="flex items-center gap-1 font-extrabold text-[#047857]">
                <DoodleIcon name="check" size={14} strokeWidth={3.5} />
                <span>Board Result</span>
              </div>
              <p className="mt-0.5 break-words"><RichTextWithMath text={activity.boardResult} /></p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3.5 py-1 text-xs font-bold text-[var(--journal-ink)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={stepIdx >= activity.steps.length - 1}
              onClick={() => setStepIdx((s) => Math.min(activity.steps.length - 1, s + 1))}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-ink)] px-4 py-1 text-xs font-bold text-[var(--journal-paper)] disabled:opacity-40"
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
