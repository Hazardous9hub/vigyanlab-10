import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CheckCircle2, Eye, FlaskConical, HelpCircle, RotateCcw } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch04CarbonBuilderProps {
  onComplete: (score: number) => void;
}

type BondOrder = 'single' | 'double' | 'triple';
type FunctionalGroup = 'none' | 'alcohol' | 'aldehyde' | 'acid' | 'ketone' | 'chloro' | 'bromo';

interface DerivedMolecule {
  iupacName: string;
  commonName: string | null;
  series: string;
  formulaLatex: string;
  flameNote: string;
  signatureKey: string;
}

interface BuildChallenge {
  id: string;
  prompt: string;
  targetKey: string;
  hint: string;
}

interface NamingPuzzle {
  id: string;
  carbons: number;
  bond: BondOrder;
  group: FunctionalGroup;
  branched: boolean;
  answerName: string;
  options: string[];
  hint: string;
}

const ROOTS: Record<number, string> = {
  1: 'Meth',
  2: 'Eth',
  3: 'Prop',
  4: 'But',
};

const CHALLENGES: BuildChallenge[] = [
  {
    id: 'ethene',
    prompt: 'Build Ethene (an unsaturated 2-carbon alkene used to ripen fruit / plastics).',
    targetKey: '2-double-none-false',
    hint: 'Select 2 Carbons, set the C=C bond to Double, and keep Functional Group as -H.',
  },
  {
    id: 'ethanoic',
    prompt: 'Build Ethanoic Acid (5–8% vinegar solution that freezes at 290 K).',
    targetKey: '2-single-acid-false',
    hint: 'Select 2 Carbons, Single bonds, and attach Carboxylic Acid (-COOH).',
  },
  {
    id: 'propanone',
    prompt: 'Build Propanone (smallest ketone, -CO- sandwiched between two carbons).',
    targetKey: '3-single-ketone-false',
    hint: 'Ketones need at least 3 Carbons (C1–CO–C3): set Carbons to 3 and group to Ketone (=O).',
  },
  {
    id: 'isobutane',
    prompt: 'Build 2-Methylpropane (branched structural isomer of C4H10).',
    targetKey: '4-single-none-true',
    hint: 'Select 4 Carbons, Single bonds, -H group, and enable the Branched Isomer toggle.',
  },
];

const NAMING_PUZZLES: NamingPuzzle[] = [
  {
    id: 'name-propanol',
    carbons: 3,
    bond: 'single',
    group: 'alcohol',
    branched: false,
    answerName: 'Propan-1-ol (Propanol)',
    options: ['Propan-1-ol (Propanol)', 'Propanal', 'Ethanol', 'Propanoic acid'],
    hint: 'Count 3 carbons in the backbone (Prop-) + single bonds (-an-) + terminal -OH group (-ol).',
  },
  {
    id: 'name-ethyne',
    carbons: 2,
    bond: 'triple',
    group: 'none',
    branched: false,
    answerName: 'Ethyne',
    options: ['Ethyne', 'Ethene', 'Ethane', 'Methane'],
    hint: 'Two carbons sharing 3 electron pairs form a triple bond (-yne suffix).',
  },
  {
    id: 'name-butanal',
    carbons: 4,
    bond: 'single',
    group: 'aldehyde',
    branched: false,
    answerName: 'Butanal',
    options: ['Butanal', 'Butanone', 'Butanol', 'Butanoic acid'],
    hint: 'Count 4 total carbons + terminal -CHO carbonyl group (-al suffix).',
  },
];

function deriveMolecule(
  carbons: number,
  bond: BondOrder,
  group: FunctionalGroup,
  branched: boolean
): DerivedMolecule {
  const root = ROOTS[carbons] ?? 'Meth';

  if (group === 'none') {
    if (branched && carbons === 4 && bond === 'single') {
      return {
        iupacName: '2-Methylpropane',
        commonName: 'Isobutane (structural isomer of Butane)',
        series: 'Branched Alkane',
        formulaLatex: String.raw`\text{C}_4\text{H}_{10}\;\text{(branched)}`,
        flameNote: 'Saturated: burns with clean blue flame in excess oxygen.',
        signatureKey: '4-single-none-true',
      };
    }
    const hCount = bond === 'single' ? 2 * carbons + 2 : bond === 'double' ? 2 * carbons : 2 * carbons - 2;
    const suffix = bond === 'single' ? 'ane' : bond === 'double' ? 'ene' : 'yne';
    const series = bond === 'single' ? 'Alkane (Saturated)' : bond === 'double' ? 'Alkene (Unsaturated)' : 'Alkyne (Unsaturated)';
    const flameNote =
      bond === 'single'
        ? 'Saturated: clean non-sooty blue flame in sufficient air.'
        : 'Unsaturated: burns with yellow flame & black sooty smoke; decolourises bromine water.';

    return {
      iupacName: `${root}${suffix}`,
      commonName: carbons === 2 && bond === 'triple' ? 'Acetylene' : null,
      series,
      formulaLatex: String.raw`\text{C}${carbons > 1 ? `_${carbons}` : ''}\text{H}_{${hCount}}`,
      flameNote,
      signatureKey: `${carbons}-${bond}-none-false`,
    };
  }

  if (group === 'alcohol') {
    const pre = carbons === 1 ? '' : carbons === 2 ? 'CH3' : carbons === 3 ? 'CH3CH2' : 'CH3CH2CH2';
    const latex = pre ? String.raw`\text{${pre}CH}_2\text{OH}` : String.raw`\text{CH}_3\text{OH}`;
    return {
      iupacName: `${root}anol`,
      commonName: carbons === 2 ? 'Ethyl alcohol' : carbons === 1 ? 'Wood spirit' : null,
      series: 'Alcohol (-OH)',
      formulaLatex: latex,
      flameNote: 'Reacts with sodium liberating H2 gas; dehydrated by hot conc. H2SO4 at 443 K (C >= 2).',
      signatureKey: `${carbons}-single-alcohol-false`,
    };
  }

  if (group === 'aldehyde') {
    const chain = carbons === 1 ? 'H' : carbons === 2 ? 'CH3' : carbons === 3 ? 'CH3CH2' : 'CH3CH2CH2';
    return {
      iupacName: `${root}anal`,
      commonName: carbons === 1 ? 'Formaldehyde' : carbons === 2 ? 'Acetaldehyde' : null,
      series: 'Aldehyde (-CHO)',
      formulaLatex: String.raw`\text{${chain}CHO}`,
      flameNote: 'Terminal carbonyl carbon is counted directly inside the parent chain root!',
      signatureKey: `${carbons}-single-aldehyde-false`,
    };
  }

  if (group === 'acid') {
    const chain = carbons === 1 ? 'H' : carbons === 2 ? 'CH3' : carbons === 3 ? 'CH3CH2' : 'CH3CH2CH2';
    return {
      iupacName: `${root}anoic acid`,
      commonName: carbons === 1 ? 'Formic acid (ant sting)' : carbons === 2 ? 'Acetic acid (vinegar)' : null,
      series: 'Carboxylic Acid (-COOH)',
      formulaLatex: String.raw`\text{${chain}COOH}`,
      flameNote: 'Weak organic acid; turns blue litmus red and releases brisk CO2 with NaHCO3.',
      signatureKey: `${carbons}-single-acid-false`,
    };
  }

  if (group === 'ketone') {
    const formulaLatex = carbons === 3
      ? String.raw`\text{CH}_3\text{COCH}_3`
      : String.raw`\text{CH}_3\text{COCH}_2\text{CH}_3`;
    return {
      iupacName: `${root}an-2-one`,
      commonName: carbons === 3 ? 'Acetone (Propanone)' : 'Butanone',
      series: 'Ketone (-CO-)',
      formulaLatex,
      flameNote: 'Internal carbonyl carbon (>C=O) sits between two alkyl groups; minimum 3 carbons required.',
      signatureKey: `${carbons}-single-ketone-false`,
    };
  }

  const haloPrefix = group === 'chloro' ? 'Chloro' : 'Bromo';
  const haloSym = group === 'chloro' ? 'Cl' : 'Br';
  const alkFormula = carbons === 1
    ? String.raw`\text{CH}_3\text{${haloSym}}`
    : carbons === 2
      ? String.raw`\text{C}_2\text{H}_5\text{${haloSym}}`
      : carbons === 3
        ? String.raw`\text{C}_3\text{H}_7\text{${haloSym}}`
        : String.raw`\text{C}_4\text{H}_9\text{${haloSym}}`;

  return {
    iupacName: `${haloPrefix}${root.toLowerCase()}ane`,
    commonName: null,
    series: `Haloalkane (-${haloSym})`,
    formulaLatex: alkFormula,
    flameNote: 'Halogen atom replaces one hydrogen atom in saturated alkane; named with prefix!',
    signatureKey: `${carbons}-single-${group}-false`,
  };
}

function MoleculeSvgDiagram({
  carbons,
  bond,
  group,
  branched,
  showDots,
}: {
  carbons: number;
  bond: BondOrder;
  group: FunctionalGroup;
  branched: boolean;
  showDots: boolean;
}) {
  const startX = carbons === 1 ? 260 : carbons === 2 ? 210 : carbons === 3 ? 160 : 115;
  const stepX = 96;
  const mainY = branched && carbons === 4 ? 148 : 118;
  const chainLength = branched && carbons === 4 ? 3 : carbons;

  const carbonNodes = Array.from({ length: chainLength }, (_, idx) => ({
    x: startX + idx * stepX,
    y: mainY,
    label: `C${idx + 1}`,
  }));

  const bondLines = (x1: number, y1: number, x2: number, y2: number, order: BondOrder, key: string) => {
    if (order === 'single') {
      return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#141413" strokeWidth={2.4} />;
    }
    if (order === 'double') {
      return (
        <g key={key}>
          <line x1={x1} y1={y1 - 4} x2={x2} y2={y2 - 4} stroke="#4338CA" strokeWidth={2.2} />
          <line x1={x1} y1={y1 + 4} x2={x2} y2={y2 + 4} stroke="#4338CA" strokeWidth={2.2} />
        </g>
      );
    }
    return (
      <g key={key}>
        <line x1={x1} y1={y1 - 6} x2={x2} y2={y2 - 6} stroke="#D9381E" strokeWidth={2} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#D9381E" strokeWidth={2} />
        <line x1={x1} y1={y1 + 6} x2={x2} y2={y2 + 6} stroke="#D9381E" strokeWidth={2} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 560 236" className="h-auto w-full border border-[#E5E3DC] bg-white" role="img" aria-label="Carbon compound structural diagram">
      {/* C-C Backbone Bonds */}
      {carbonNodes.slice(0, -1).map((c, idx) => {
        const next = carbonNodes[idx + 1]!;
        const order: BondOrder = idx === 0 ? bond : 'single';
        return (
          <g key={`cc-${idx}`}>
            {bondLines(c.x, c.y, next.x, next.y, order, `b-${idx}`)}
            {showDots && (
              <text
                x={(c.x + next.x) / 2}
                y={c.y - 10}
                textAnchor="middle"
                fontSize={10}
                fontFamily="monospace"
                fill="#4338CA"
              >
                {order === 'single' ? '• ×' : order === 'double' ? '2(• ×)' : '3(• ×)'}
              </text>
            )}
          </g>
        );
      })}

      {/* Branched C4 Isobutane methyl substituent on C2 */}
      {branched && carbons === 4 && carbonNodes[1] && (
        <g>
          <line
            x1={carbonNodes[1].x}
            y1={carbonNodes[1].y}
            x2={carbonNodes[1].x}
            y2={carbonNodes[1].y - 68}
            stroke="#141413"
            strokeWidth={2.4}
          />
          <circle cx={carbonNodes[1].x} cy={carbonNodes[1].y - 68} r={17} fill="#EEF2FF" stroke="#4338CA" strokeWidth={1.8} />
          <text x={carbonNodes[1].x} y={carbonNodes[1].y - 64} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            CH<tspan dy="3" fontSize="8.5">3</tspan>
          </text>
        </g>
      )}

      {/* Substituents / Hydrogens & Functional Groups around each Carbon */}
      {carbonNodes.map((c, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === carbonNodes.length - 1;
        const isMiddleKetone = group === 'ketone' && idx === 1;
        const topOccupied = isMiddleKetone || (branched && carbons === 4 && idx === 1);
        const topAllowedForOrder =
          (idx === 0 || idx === 1) && bond === 'triple' ? false : true;
        const bottomAllowedForOrder =
          (idx === 0 || idx === 1) && (bond === 'double' || bond === 'triple') ? false : true;

        return (
          <g key={`c-node-${idx}`}>
            {/* Left Hydrogen on C1 */}
            {isFirst && (
              <g>
                <line x1={c.x} y1={c.y} x2={c.x - 46} y2={c.y} stroke="#575651" strokeWidth={1.6} />
                <circle cx={c.x - 46} cy={c.y} r={12} fill="#FAF9F6" stroke="#575651" strokeWidth={1.4} />
                <text x={c.x - 46} y={c.y + 4} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
                  H
                </text>
              </g>
            )}

            {/* Top substituent */}
            {isMiddleKetone ? (
              <g>
                <line x1={c.x - 3} y1={c.y} x2={c.x - 3} y2={c.y - 54} stroke="#D9381E" strokeWidth={2} />
                <line x1={c.x + 3} y1={c.y} x2={c.x + 3} y2={c.y - 54} stroke="#D9381E" strokeWidth={2} />
                <circle cx={c.x} cy={c.y - 54} r={15} fill="#FEE2E2" stroke="#D9381E" strokeWidth={1.8} />
                <text x={c.x} y={c.y - 50} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#B91C1C">
                  O
                </text>
              </g>
            ) : !topOccupied && topAllowedForOrder && !(isLast && (group === 'aldehyde' || group === 'acid')) ? (
              <g>
                <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 48} stroke="#575651" strokeWidth={1.6} />
                <circle cx={c.x} cy={c.y - 48} r={12} fill="#FAF9F6" stroke="#575651" strokeWidth={1.4} />
                <text x={c.x} y={c.y - 44} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
                  H
                </text>
              </g>
            ) : null}

            {/* Special carbonyl =O on terminal Aldehyde or Acid C_last */}
            {isLast && (group === 'aldehyde' || group === 'acid') && (
              <g>
                <line x1={c.x - 3} y1={c.y} x2={c.x - 3} y2={c.y - 52} stroke="#D9381E" strokeWidth={2} />
                <line x1={c.x + 3} y1={c.y} x2={c.x + 3} y2={c.y - 52} stroke="#D9381E" strokeWidth={2} />
                <circle cx={c.x} cy={c.y - 52} r={15} fill="#FEE2E2" stroke="#D9381E" strokeWidth={1.8} />
                <text x={c.x} y={c.y - 48} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#B91C1C">
                  O
                </text>
              </g>
            )}

            {/* Bottom substituent */}
            {bottomAllowedForOrder && !isMiddleKetone && (
              <g>
                <line x1={c.x} y1={c.y} x2={c.x} y2={c.y + 48} stroke="#575651" strokeWidth={1.6} />
                <circle cx={c.x} cy={c.y + 48} r={12} fill="#FAF9F6" stroke="#575651" strokeWidth={1.4} />
                <text x={c.x} y={c.y + 52} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
                  H
                </text>
              </g>
            )}

            {/* Right end substituent on last Carbon */}
            {isLast && (
              <g>
                <line x1={c.x} y1={c.y} x2={c.x + 54} y2={c.y} stroke="#141413" strokeWidth={1.8} />
                {group === 'none' || group === 'aldehyde' || group === 'ketone' ? (
                  <>
                    <circle cx={c.x + 54} cy={c.y} r={12} fill="#FAF9F6" stroke="#575651" strokeWidth={1.4} />
                    <text x={c.x + 54} y={c.y + 4} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
                      H
                    </text>
                  </>
                ) : group === 'alcohol' || group === 'acid' ? (
                  <>
                    <circle cx={c.x + 54} cy={c.y} r={16} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={1.8} />
                    <text x={c.x + 54} y={c.y + 4} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#1E3A8A">
                      OH
                    </text>
                  </>
                ) : (
                  <>
                    <circle cx={c.x + 54} cy={c.y} r={16} fill="#DCFCE7" stroke="#047857" strokeWidth={1.8} />
                    <text x={c.x + 54} y={c.y + 4} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#065F46">
                      {group === 'chloro' ? 'Cl' : 'Br'}
                    </text>
                  </>
                )}
              </g>
            )}

            {/* Carbon Atom Core */}
            <circle cx={c.x} cy={c.y} r={17} fill="#EEF2FF" stroke="#4338CA" strokeWidth={2} />
            <text x={c.x} y={c.y + 5} textAnchor="middle" fontSize={13} fontWeight="bold" fontFamily="monospace" fill="#141413">
              C
            </text>
            {showDots && (
              <text x={c.x} y={c.y + 27} textAnchor="middle" fontSize={9} fontFamily="monospace" fill="#4338CA">
                4 valence bonds
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function Ch04CarbonBuilder({ onComplete }: Ch04CarbonBuilderProps) {
  const [tab, setTab] = useState<'build' | 'nameQuiz'>('build');
  const [carbons, setCarbons] = useState<number>(2);
  const [bond, setBond] = useState<BondOrder>('single');
  const [group, setGroup] = useState<FunctionalGroup>('none');
  const [branched, setBranched] = useState<boolean>(false);
  const [showDots, setShowDots] = useState<boolean>(false);
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const svgHostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const molecule = useMemo(
    () => deriveMolecule(carbons, bond, group, branched),
    [carbons, bond, group, branched]
  );

  useEffect(() => {
    const el = svgHostRef.current;
    if (!el || reducedMotion) return;
    const scope = createScope({ root: el }).add(() => {
      animate(el, {
        scale: [0.985, 1],
        opacity: [0.85, 1],
        duration: 240,
      });
    });
    return () => scope.revert();
  }, [carbons, bond, group, branched, reducedMotion]);

  const selectCarbons = (n: number) => {
    setCarbons(n);
    if (n === 1) setBond('single');
    if (n < 3 && group === 'ketone') setGroup('none');
    if (n !== 4) setBranched(false);
    setFeedback(null);
  };

  const selectBond = (nextBond: BondOrder) => {
    if (carbons < 2 && nextBond !== 'single') return;
    setBond(nextBond);
    if (nextBond !== 'single') {
      setGroup('none');
      setBranched(false);
    }
    setFeedback(null);
  };

  const selectGroup = (nextGroup: FunctionalGroup) => {
    if (nextGroup === 'ketone' && carbons < 3) return;
    setGroup(nextGroup);
    if (nextGroup !== 'none') {
      setBond('single');
      setBranched(false);
    }
    setFeedback(null);
  };

  const awardTotalXp = (nextSolved: Record<string, boolean>) => {
    const count = Object.values(nextSolved).filter(Boolean).length;
    onComplete(Math.min(100, count * 20));
  };

  const verifyBuildChallenge = (challenge: BuildChallenge) => {
    if (molecule.signatureKey === challenge.targetKey) {
      const next = { ...solvedIds, [challenge.id]: true };
      setSolvedIds(next);
      setFeedback(`Correct! You constructed ${molecule.iupacName} cleanly (+20 XP).`);
      awardTotalXp(next);
    } else {
      setFeedback(`Not quite ${challenge.prompt.split(' ')[1]} yet. Hint: ${challenge.hint}`);
    }
  };

  const activeNaming = NAMING_PUZZLES[quizIdx] ?? NAMING_PUZZLES[0]!;
  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Header & Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#4338CA]">
            Ch. 4 Native Organic Workbench
          </div>
          <h3 className="text-lg font-semibold text-[#141413]">
            Carbon Structure, Functional Groups &amp; IUPAC Builder
          </h3>
          <p className="text-xs text-[#575651]">
            Snap carbons, switch single/double/triple covalent bonds, inspect isomers, or identify structures from board prompts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTab('build')}
              className={`px-3 py-1.5 font-medium transition-colors ${
                tab === 'build' ? 'bg-[#4338CA] text-white' : 'text-[#575651] hover:text-[#141413]'
              }`}
            >
              Build &amp; Inspect
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('nameQuiz');
                setQuizPicked(null);
              }}
              className={`px-3 py-1.5 font-medium transition-colors ${
                tab === 'nameQuiz' ? 'bg-[#4338CA] text-white' : 'text-[#575651] hover:text-[#141413]'
              }`}
            >
              Name This Structure
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCarbons(2);
              setBond('single');
              setGroup('none');
              setBranched(false);
              setShowDots(false);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-xs text-[#141413] hover:border-[#141413]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {tab === 'build' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                1. Carbon Chain Length (Catenation)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => selectCarbons(n)}
                    className={`border py-2 text-xs font-semibold transition-colors ${
                      carbons === n
                        ? 'border-[#141413] bg-[#4338CA] text-white'
                        : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                    }`}
                  >
                    C{n} ({ROOTS[n]})
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                2. Carbon–Carbon Bond Order
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'single', label: 'Single (-ane)' },
                    { id: 'double', label: 'Double (-ene)' },
                    { id: 'triple', label: 'Triple (-yne)' },
                  ] as const
                ).map((item) => {
                  const disabled = carbons < 2 && item.id !== 'single';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectBond(item.id)}
                      className={`border px-2 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        bond === item.id
                          ? 'border-[#141413] bg-[#141413] text-white'
                          : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                3. Functional Group / Heteroatom
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {(
                  [
                    { id: 'none', label: '-H (Parent)' },
                    { id: 'alcohol', label: '-OH (Alcohol)' },
                    { id: 'aldehyde', label: '-CHO (Aldehyde)' },
                    { id: 'acid', label: '-COOH (Acid)' },
                    { id: 'ketone', label: '=O (Ketone C3+)' },
                    { id: 'chloro', label: '-Cl (Chloro)' },
                    { id: 'bromo', label: '-Br (Bromo)' },
                  ] as const
                ).map((g) => {
                  const disabled = g.id === 'ketone' && carbons < 3;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectGroup(g.id)}
                      className={`border px-2 py-1.5 text-left text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        group === g.id
                          ? 'border-[#4338CA] bg-[#EEF2FF] font-semibold text-[#4338CA]'
                          : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extra Toggles: Structural Isomer & Electron Dots */}
            <div className="flex flex-wrap gap-2 border-t border-[#E5E3DC] pt-3">
              {carbons === 4 && bond === 'single' && group === 'none' && (
                <button
                  type="button"
                  onClick={() => setBranched((b) => !b)}
                  className={`border px-3 py-1.5 text-xs font-medium ${
                    branched
                      ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                      : 'border-[#E5E3DC] bg-white text-[#141413]'
                  }`}
                >
                  {branched ? 'Branched Isomer Active (Isobutane)' : 'Switch to Branched Isomer (Isobutane)'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowDots((d) => !d)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                  showDots
                    ? 'border-[#4338CA] bg-[#4338CA] text-white'
                    : 'border-[#E5E3DC] bg-white text-[#141413]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{showDots ? 'Hide Valence Dots' : 'Show Valence Electron Dots'}</span>
              </button>
            </div>
          </div>

          {/* Visualizer & IUPAC Telemetry Column */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div ref={svgHostRef}>
              <MoleculeSvgDiagram
                carbons={carbons}
                bond={bond}
                group={group}
                branched={branched}
                showDots={showDots}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:grid-cols-3">
              <div>
                <div className="font-mono text-[10px] uppercase text-[#575651]">IUPAC Name</div>
                <div className="mt-0.5 text-base font-semibold text-[#4338CA]">
                  {molecule.iupacName}
                </div>
                {molecule.commonName && (
                  <div className="text-[11px] text-[#575651]">Common: {molecule.commonName}</div>
                )}
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase text-[#575651]">Molecular Formula</div>
                <div className="mt-1 inline-block border border-[#E5E3DC] bg-white px-2.5 py-1 text-sm">
                  <KatexFormula latex={molecule.formulaLatex} />
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase text-[#575651]">Homologous Series</div>
                <div className="mt-0.5 text-xs font-semibold text-[#141413]">{molecule.series}</div>
                <div className="text-[11px] text-[#047857]">Tetravalency: 4/4 bonds per C</div>
              </div>
            </div>

            <div className="border border-[#E5E3DC] bg-white px-4 py-2.5 text-xs text-[#575651]">
              <FlaskConical className="mr-1.5 inline h-3.5 w-3.5 text-[#4338CA]" />
              <strong className="text-[#141413]">NCERT Behaviour: </strong>
              {molecule.flameNote}
            </div>

            {/* Interactive Build Challenges */}
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4">
              <div className="flex items-center justify-between gap-2 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                  <DoodleIcon name="flask" size={16} strokeWidth={3.2} className="text-[#4338CA]" />
                  <span>Structure Build Challenges ({solvedCount} tasks solved)</span>
                </div>
                <span className="font-mono text-xs text-[#047857]">+20 XP each</span>
              </div>

              {feedback && (
                <div className="mb-3 border border-[#4338CA]/40 bg-white px-3 py-2 text-xs text-[#141413]">
                  {feedback}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CHALLENGES.map((ch) => {
                  const done = Boolean(solvedIds[ch.id]);
                  return (
                    <div
                      key={ch.id}
                      className={`flex flex-col justify-between gap-2 border p-3 text-xs ${
                        done ? 'border-[#047857] bg-white' : 'border-[#E5E3DC] bg-white/80'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            done ? 'text-[#047857]' : 'text-[#C8C4B8]'
                          }`}
                        />
                        <span className="text-[#141413]">{ch.prompt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => verifyBuildChallenge(ch)}
                        className="w-fit border border-[#141413] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:bg-[#141413] hover:text-white"
                      >
                        {done ? 'Verified (+20 XP)' : 'Check My Structure'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Name-This-Structure Interactive Quiz Mode */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MoleculeSvgDiagram
              carbons={activeNaming.carbons}
              bond={activeNaming.bond}
              group={activeNaming.group}
              branched={activeNaming.branched}
              showDots={false}
            />
          </div>

          <div className="flex flex-col justify-between gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#575651]">
                <span>Puzzle {quizIdx + 1} of {NAMING_PUZZLES.length}</span>
                <span>+20 XP</span>
              </div>
              <h4 className="mt-1.5 text-base font-semibold text-[#141413]">
                Identify the IUPAC Name of the Structure Shown
              </h4>

              <div className="mt-4 flex flex-col gap-2">
                {activeNaming.options.map((option) => {
                  const picked = quizPicked === option;
                  const right = option === activeNaming.answerName;
                  let cls = 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]';
                  if (picked && right) cls = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
                  else if (picked && !right) cls = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setQuizPicked(option);
                        if (right) {
                          const next = { ...solvedIds, [activeNaming.id]: true };
                          setSolvedIds(next);
                          awardTotalXp(next);
                        }
                      }}
                      className={`border px-3 py-2 text-left text-xs font-medium transition-colors ${cls}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {quizPicked && (
                <div className="mt-3 flex items-start gap-2 border border-[#E5E3DC] bg-white p-3 text-xs text-[#575651]">
                  <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4338CA]" />
                  <span>
                    {quizPicked === activeNaming.answerName
                      ? 'Spot on! You identified both chain length and functional suffix.'
                      : `Try again — Hint: ${activeNaming.hint}`}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-between border-t border-[#E5E3DC] pt-3">
              <button
                type="button"
                disabled={quizIdx === 0}
                onClick={() => {
                  setQuizIdx((i) => Math.max(0, i - 1));
                  setQuizPicked(null);
                }}
                className="border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={quizIdx === NAMING_PUZZLES.length - 1}
                onClick={() => {
                  setQuizIdx((i) => Math.min(NAMING_PUZZLES.length - 1, i + 1));
                  setQuizPicked(null);
                }}
                className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
              >
                Next Structure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
