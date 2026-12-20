import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, spring } from 'animejs';
import { CheckCircle2, Flame, Minus, Plus, RotateCcw, Scale } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';

interface Ch01ConservationScaleProps {
  onComplete: (score: number) => void;
}

interface SpeciesSpec {
  id: string;
  latex: string;
  atoms: Record<string, number>;
  molarMass: number;
}

interface ReactionLevel {
  id: string;
  type: string;
  title: string;
  condition?: string;
  reactants: SpeciesSpec[];
  products: SpeciesSpec[];
  observation: string;
}

const REACTIONS: ReactionLevel[] = [
  {
    id: 'combination',
    type: 'Combination Reaction',
    title: 'Burning Magnesium Ribbon',
    reactants: [
      { id: 'mg', latex: String.raw`\text{Mg}(s)`, atoms: { Mg: 1 }, molarMass: 24 },
      { id: 'o2', latex: String.raw`\text{O}_2(g)`, atoms: { O: 2 }, molarMass: 32 },
    ],
    products: [
      { id: 'mgo', latex: String.raw`\text{MgO}(s)`, atoms: { Mg: 1, O: 1 }, molarMass: 40 },
    ],
    observation:
      'Magnesium burns with a dazzling white flame forming white Magnesium Oxide powder; 2 Mg + O₂ → 2 MgO conserves all 4 atoms.',
  },
  {
    id: 'thermal',
    type: 'Thermal Decomposition',
    title: 'Heating Ferrous Sulphate Crystals',
    condition: String.raw`\Delta`,
    reactants: [
      {
        id: 'feso4',
        latex: String.raw`\text{FeSO}_4(s)`,
        atoms: { Fe: 1, S: 1, O: 4 },
        molarMass: 152,
      },
    ],
    products: [
      {
        id: 'fe2o3',
        latex: String.raw`\text{Fe}_2\text{O}_3(s)`,
        atoms: { Fe: 2, O: 3 },
        molarMass: 160,
      },
      { id: 'so2', latex: String.raw`\text{SO}_2(g)`, atoms: { S: 1, O: 2 }, molarMass: 64 },
      { id: 'so3', latex: String.raw`\text{SO}_3(g)`, atoms: { S: 1, O: 3 }, molarMass: 80 },
    ],
    observation:
      'Green FeSO₄ crystals decompose on heating into reddish-brown Fe₂O₃ solid and pungent SO₂ + SO₃ gases.',
  },
  {
    id: 'electrolytic',
    type: 'Electrolytic Decomposition',
    title: 'Electrolysis of Water',
    condition: String.raw`\text{Electricity}`,
    reactants: [
      {
        id: 'h2o',
        latex: String.raw`\text{H}_2\text{O}(l)`,
        atoms: { H: 2, O: 1 },
        molarMass: 18,
      },
    ],
    products: [
      { id: 'h2', latex: String.raw`\text{H}_2(g)`, atoms: { H: 2 }, molarMass: 2 },
      { id: 'o2', latex: String.raw`\text{O}_2(g)`, atoms: { O: 2 }, molarMass: 32 },
    ],
    observation:
      'Hydrogen gas collects at the cathode in double the volume of Oxygen gas at the anode (2:1 ratio).',
  },
  {
    id: 'redox',
    type: 'Redox Reaction',
    title: 'Reduction of Copper(II) Oxide',
    condition: String.raw`\Delta`,
    reactants: [
      { id: 'cuo', latex: String.raw`\text{CuO}`, atoms: { Cu: 1, O: 1 }, molarMass: 80 },
      { id: 'h2r', latex: String.raw`\text{H}_2`, atoms: { H: 2 }, molarMass: 2 },
    ],
    products: [
      { id: 'cu', latex: String.raw`\text{Cu}`, atoms: { Cu: 1 }, molarMass: 64 },
      { id: 'h2or', latex: String.raw`\text{H}_2\text{O}`, atoms: { H: 2, O: 1 }, molarMass: 18 },
    ],
    observation:
      'Black CuO loses oxygen (reduction) to become reddish-brown Cu while H₂ gains oxygen (oxidation) to form H₂O.',
  },
];

function initialCoeffsFor(level: ReactionLevel): Record<string, number> {
  const map: Record<string, number> = {};
  for (const r of level.reactants) map[r.id] = 1;
  for (const p of level.products) map[p.id] = 1;
  // Start level 1-3 slightly unbalanced or 1:1 so student balances them actively;
  // for redox (already 1:1:1:1), start CuO at 2 so student adjusts down to 1!
  if (level.id === 'redox') {
    map['cuo'] = 2;
  }
  return map;
}

export default function Ch01ConservationScale({ onComplete }: Ch01ConservationScaleProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = REACTIONS[levelIdx];
  const [coeffs, setCoeffs] = useState<Record<string, number>>(() => initialCoeffsFor(REACTIONS[0]));
  const [ignitedIds, setIgnitedIds] = useState<Record<string, boolean>>({});
  const [justIgnited, setJustIgnited] = useState(false);

  const beamRef = useRef<SVGGElement>(null);
  const reactionFlashRef = useRef<HTMLDivElement>(null);

  const handleSelectLevel = (idx: number) => {
    setLevelIdx(idx);
    setCoeffs(initialCoeffsFor(REACTIONS[idx]));
    setJustIgnited(false);
  };

  const tally = useMemo(() => {
    const elements = Array.from(
      new Set([
        ...level.reactants.flatMap((s) => Object.keys(s.atoms)),
        ...level.products.flatMap((s) => Object.keys(s.atoms)),
      ]),
    );

    const lhsAtoms: Record<string, number> = {};
    const rhsAtoms: Record<string, number> = {};
    for (const el of elements) {
      lhsAtoms[el] = 0;
      rhsAtoms[el] = 0;
    }

    let lhsMass = 0;
    let rhsMass = 0;
    for (const r of level.reactants) {
      const c = coeffs[r.id] ?? 1;
      lhsMass += c * r.molarMass;
      for (const [el, count] of Object.entries(r.atoms)) {
        lhsAtoms[el] = (lhsAtoms[el] ?? 0) + c * count;
      }
    }

    for (const p of level.products) {
      const c = coeffs[p.id] ?? 1;
      rhsMass += c * p.molarMass;
      for (const [el, count] of Object.entries(p.atoms)) {
        rhsAtoms[el] = (rhsAtoms[el] ?? 0) + c * count;
      }
    }

    const isBalanced = elements.every((el) => lhsAtoms[el] === rhsAtoms[el]);
    const massDiff = rhsMass - lhsMass; // positive -> right side heavier
    const tiltDeg = Math.max(-16, Math.min(16, massDiff * 0.14));

    return { elements, lhsAtoms, rhsAtoms, lhsMass, rhsMass, isBalanced, tiltDeg };
  }, [level, coeffs]);

  // Animate the balance beam with anime.js spring physics
  useEffect(() => {
    if (!beamRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      beamRef.current.setAttribute('transform', `rotate(${tally.tiltDeg} 300 105)`);
      return;
    }

    animate(beamRef.current, {
      rotate: tally.tiltDeg,
      duration: 580,
      ease: spring({ bounce: 0.38, duration: 580 }),
    });
  }, [tally.tiltDeg]);

  const liveEquationLatex = useMemo(() => {
    const formatSide = (items: SpeciesSpec[]) =>
      items
        .map((sp) => {
          const c = coeffs[sp.id] ?? 1;
          return `${c > 1 ? c : ''}${sp.latex}`;
        })
        .join(' + ');

    const arrow = level.condition ? String.raw`\xrightarrow{${level.condition}}` : String.raw`\rightarrow`;
    return `${formatSide(level.reactants)} ${arrow} ${formatSide(level.products)}`;
  }, [level, coeffs]);

  const adjustCoeff = (id: string, delta: number) => {
    setJustIgnited(false);
    setCoeffs((prev) => ({
      ...prev,
      [id]: Math.max(1, Math.min(6, (prev[id] ?? 1) + delta)),
    }));
  };

  const handleIgnite = () => {
    if (!tally.isBalanced) return;
    setJustIgnited(true);
    const updated = { ...ignitedIds, [level.id]: true };
    setIgnitedIds(updated);
    const solvedCount = Object.values(updated).filter(Boolean).length;
    onComplete(solvedCount * 35);

    if (
      reactionFlashRef.current &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      animate(reactionFlashRef.current, {
        scale: [0.97, 1],
        opacity: [0.4, 1],
        duration: 420,
        ease: spring({ bounce: 0.3, duration: 420 }),
      });
    }
  };

  const solvedCount = Object.values(ignitedIds).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Header + Reaction Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#1D4ED8]">
            Ch. 1 Native Chemistry Simulation • {solvedCount}/{REACTIONS.length} Balanced
          </div>
          <h3 className="text-lg font-semibold text-[#141413]">The Conservation Scale</h3>
          <p className="text-xs text-[#575651]">
            Adjust stoichiometric coefficients until reactant mass &amp; atom counts balance the spring scale, then ignite the reaction.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {REACTIONS.map((rxn, idx) => {
            const solved = Boolean(ignitedIds[rxn.id]);
            return (
              <button
                key={rxn.id}
                type="button"
                onClick={() => handleSelectLevel(idx)}
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  idx === levelIdx
                    ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                    : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
                }`}
              >
                <span>{idx + 1}. {rxn.type.split(' ')[0]}</span>
                {solved && <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live KaTeX Equation Banner */}
      <div className="min-w-0 max-w-full overflow-x-auto border border-[#141413] bg-[#FAF9F6] p-4 text-center">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#575651]">
          {level.type} — {level.title}
        </div>
        <div className="mt-2 text-lg">
          <KatexFormula latex={liveEquationLatex} displayMode />
        </div>
      </div>

      {/* Spring-Animated Conservation Scale + Element Tally */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="drafting-grid flex min-w-0 flex-col items-center justify-between border border-[#E5E3DC] p-4 lg:col-span-7">
          <svg viewBox="0 0 600 220" className="h-auto w-full max-w-[540px] select-none">
            {/* Fulcrum Stand */}
            <polygon
              points="280,200 320,200 300,105"
              fill="#E5E3DC"
              stroke="#141413"
              strokeWidth={2}
            />
            <rect x={235} y={200} width={130} height={10} fill="#141413" />

            {/* Rotating Seesaw Beam (animated via anime.js) */}
            <g ref={beamRef} style={{ transformOrigin: '300px 105px' }}>
              <line x1={105} y1={105} x2={495} y2={105} stroke="#141413" strokeWidth={5} />
              <circle cx={300} cy={105} r={8} fill="#1D4ED8" stroke="#141413" strokeWidth={2} />

              {/* Left Pan (Reactants) */}
              <line x1={105} y1={105} x2={85} y2={155} stroke="#141413" strokeWidth={1.5} />
              <line x1={105} y1={105} x2={125} y2={155} stroke="#141413" strokeWidth={1.5} />
              <rect
                x={60}
                y={155}
                width={90}
                height={14}
                fill="#FFFFFF"
                stroke="#141413"
                strokeWidth={1.8}
              />
              <text
                x={105}
                y={146}
                textAnchor="middle"
                fontSize={12}
                fontFamily="monospace"
                fill="#1D4ED8"
              >
                {tally.lhsMass} u
              </text>

              {/* Right Pan (Products) */}
              <line x1={495} y1={105} x2={475} y2={155} stroke="#141413" strokeWidth={1.5} />
              <line x1={495} y1={105} x2={515} y2={155} stroke="#141413" strokeWidth={1.5} />
              <rect
                x={450}
                y={155}
                width={90}
                height={14}
                fill="#FFFFFF"
                stroke="#141413"
                strokeWidth={1.8}
              />
              <text
                x={495}
                y={146}
                textAnchor="middle"
                fontSize={12}
                fontFamily="monospace"
                fill="#047857"
              >
                {tally.rhsMass} u
              </text>
            </g>
          </svg>

          <div className="mt-2 flex w-full items-center justify-between border-t border-[#E5E3DC] bg-white px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-[#141413]">
              <Scale className="h-4 w-4 text-[#1D4ED8]" />
              {tally.isBalanced
                ? 'Mass Conserved! Left = Right'
                : tally.lhsMass > tally.rhsMass
                  ? 'Reactant side heavier — adjust coefficients'
                  : 'Product side heavier — adjust coefficients'}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#575651]">
              {tally.lhsMass} u vs {tally.rhsMass} u
            </span>
          </div>
        </div>

        {/* Atom Tally Bars */}
        <div className="flex min-w-0 flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#575651]">
              Element Atom Tally (LHS vs RHS)
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {tally.elements.map((el) => {
                const l = tally.lhsAtoms[el] ?? 0;
                const r = tally.rhsAtoms[el] ?? 0;
                const eq = l === r;
                return (
                  <div key={el} className="border border-[#E5E3DC] bg-white p-2.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="font-mono text-sm font-semibold text-[#141413]">{el}</span>
                      <span
                        className={`font-mono text-xs ${
                          eq ? 'text-[#047857]' : 'text-[#D9381E]'
                        }`}
                      >
                        LHS {l} : {r} RHS {eq ? '✓' : '≠'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleIgnite}
              disabled={!tally.isBalanced}
              className={`flex flex-1 items-center justify-center gap-2 border px-4 py-2.5 text-xs font-semibold transition-colors ${
                tally.isBalanced
                  ? 'border-[#141413] bg-[#047857] text-white hover:bg-[#065F46]'
                  : 'cursor-not-allowed border-[#E5E3DC] bg-[#EFECE3] text-[#575651]'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>{tally.isBalanced ? 'Ignite & Verify Reaction' : 'Balance Scale First'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCoeffs(initialCoeffsFor(level))}
              aria-label="Reset coefficients"
              className="border border-[#E5E3DC] bg-white p-2.5 text-[#141413] hover:border-[#141413]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stoichiometric Coefficient Stepper Controls */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="border border-[#E5E3DC] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">
            Reactants (Left Pan)
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3">
            {level.reactants.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              >
                <button
                  type="button"
                  aria-label={`Decrease ${sp.id}`}
                  onClick={() => adjustCoeff(sp.id, -1)}
                  className="border border-[#E5E3DC] bg-white p-1 hover:border-[#141413]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[1.5rem] text-center font-mono text-sm font-semibold tabular-nums">
                  {coeffs[sp.id] ?? 1}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${sp.id}`}
                  onClick={() => adjustCoeff(sp.id, 1)}
                  className="border border-[#E5E3DC] bg-white p-1 hover:border-[#141413]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <span className="ml-1 text-sm">
                  <KatexFormula latex={sp.latex} />
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#047857]">
            Products (Right Pan)
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3">
            {level.products.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              >
                <button
                  type="button"
                  aria-label={`Decrease ${sp.id}`}
                  onClick={() => adjustCoeff(sp.id, -1)}
                  className="border border-[#E5E3DC] bg-white p-1 hover:border-[#141413]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[1.5rem] text-center font-mono text-sm font-semibold tabular-nums">
                  {coeffs[sp.id] ?? 1}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${sp.id}`}
                  onClick={() => adjustCoeff(sp.id, 1)}
                  className="border border-[#E5E3DC] bg-white p-1 hover:border-[#141413]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <span className="ml-1 text-sm">
                  <KatexFormula latex={sp.latex} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reaction Observation Card when Ignited */}
      {justIgnited && (
        <div
          ref={reactionFlashRef}
          className="border border-[#047857] bg-[#047857]/8 p-4 text-sm text-[#141413]"
        >
          <div className="flex items-center gap-2 font-semibold text-[#047857]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Reaction Balanced &amp; Observed (+35 XP)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#141413]">{level.observation}</p>
        </div>
      )}
    </div>
  );
}
