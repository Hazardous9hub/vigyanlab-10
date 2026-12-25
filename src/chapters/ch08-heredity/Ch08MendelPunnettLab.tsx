import { useEffect, useRef, useState } from 'react';
import { animate, createScope, spring } from 'animejs';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CheckCircle2, Dna, RefreshCw } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch08MendelPunnettLabProps {
  onComplete: (score: number) => void;
}

type CrossMode = 'monohybrid' | 'flower' | 'dihybrid' | 'sex';

interface DihybridCounts {
  roundYellow: number;
  roundGreen: number;
  wrinkledYellow: number;
  wrinkledGreen: number;
}

const DIHYBRID_GAMETES = ['RY', 'Ry', 'rY', 'ry'] as const;

function classifyDihybrid(g1: string, g2: string): {
  genotype: string;
  phenotype: string;
  bucket: keyof DihybridCounts;
  isRound: boolean;
  isYellow: boolean;
} {
  const hasR = g1.includes('R') || g2.includes('R');
  const hasY = g1.includes('Y') || g2.includes('Y');
  const rPart = `${g1[0] === 'R' || g2[0] === 'R' ? 'R' : 'r'}${g1[0] === 'R' && g2[0] === 'R' ? 'R' : g1[0] !== g2[0] ? 'r' : 'r'}`;
  const yPart = `${g1[1] === 'Y' || g2[1] === 'Y' ? 'Y' : 'y'}${g1[1] === 'Y' && g2[1] === 'Y' ? 'Y' : 'y'}`;

  if (hasR && hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Round Yellow', bucket: 'roundYellow', isRound: true, isYellow: true };
  }
  if (hasR && !hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Round Green', bucket: 'roundGreen', isRound: true, isYellow: false };
  }
  if (!hasR && hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Wrinkled Yellow', bucket: 'wrinkledYellow', isRound: false, isYellow: true };
  }
  return { genotype: `${rPart}${yPart}`, phenotype: 'Wrinkled Green', bucket: 'wrinkledGreen', isRound: false, isYellow: false };
}

function combineMonohybrid(a: string, b: string): string {
  return [a, b]
    .sort((x, y) => (x === x.toUpperCase() && y === y.toLowerCase() ? -1 : x === y ? 0 : 1))
    .join('');
}

function PeaPlantSvg({ tall, size = 44 }: { tall: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label={tall ? 'Tall pea plant' : 'Short dwarf pea plant'}>
      <line x1={6} y1={43} x2={42} y2={43} stroke="#575651" strokeWidth={1.5} />
      {tall ? (
        <g>
          <path d="M 24 43 L 24 10" stroke="#047857" strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={16} cy={30} rx={7} ry={4} transform="rotate(-25 16 30)" fill="#34D399" stroke="#141413" strokeWidth={1.1} />
          <ellipse cx={32} cy={22} rx={7} ry={4} transform="rotate(25 32 22)" fill="#10B981" stroke="#141413" strokeWidth={1.1} />
          <ellipse cx={17} cy={14} rx={6} ry={3.5} transform="rotate(-20 17 14)" fill="#34D399" stroke="#141413" strokeWidth={1.1} />
          <circle cx={24} cy={8} r={3.5} fill="#A7F3D0" stroke="#047857" strokeWidth={1.2} />
        </g>
      ) : (
        <g>
          <path d="M 24 43 L 24 28" stroke="#B45309" strokeWidth={2.6} strokeLinecap="round" />
          <ellipse cx={18} cy={35} rx={5.5} ry={3} transform="rotate(-20 18 35)" fill="#FCD34D" stroke="#141413" strokeWidth={1.1} />
          <ellipse cx={30} cy={33} rx={5.5} ry={3} transform="rotate(20 30 33)" fill="#F59E0B" stroke="#141413" strokeWidth={1.1} />
        </g>
      )}
    </svg>
  );
}

function PeaFlowerSvg({ violet, size = 44 }: { violet: boolean; size?: number }) {
  const petalFill = violet ? '#7C3AED' : '#FFFFFF';
  const centerFill = violet ? '#FDE047' : '#FEF08A';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label={violet ? 'Violet pea flower' : 'White pea flower'}>
      <line x1={24} y1={44} x2={24} y2={26} stroke="#047857" strokeWidth={2.2} />
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx={24}
          cy={14}
          rx={6}
          ry={9}
          transform={`rotate(${angle} 24 21)`}
          fill={petalFill}
          stroke="#141413"
          strokeWidth={1.2}
        />
      ))}
      <circle cx={24} cy={21} r={4.5} fill={centerFill} stroke="#141413" strokeWidth={1.1} />
    </svg>
  );
}

function PeaSeedSvg({ isRound, isYellow }: { isRound: boolean; isYellow: boolean }) {
  const fill = isYellow ? '#FACC15' : '#22C55E';
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true" className="mx-auto">
      {isRound ? (
        <circle cx={12} cy={12} r={8.5} fill={fill} stroke="#141413" strokeWidth={1.4} />
      ) : (
        <path
          d="M 12 4 C 16 4, 20 6, 19 11 C 20 15, 17 20, 12 19 C 7 20, 4 16, 5 11 C 4 7, 8 4, 12 4 Z"
          fill={fill}
          stroke="#141413"
          strokeWidth={1.4}
        />
      )}
    </svg>
  );
}

export default function Ch08MendelPunnettLab({ onComplete }: Ch08MendelPunnettLabProps) {
  const [mode, setMode] = useState<CrossMode>('monohybrid');
  const [gametesSplit, setGametesSplit] = useState<Record<'monohybrid' | 'flower', boolean>>({
    monohybrid: false,
    flower: false,
  });
  const [punnettCells, setPunnettCells] = useState<Record<string, string>>({});
  const [cellFeedback, setCellFeedback] = useState<string | null>(null);

  const [monoCounts, setMonoCounts] = useState<{ tall: number; short: number }>({
    tall: 0,
    short: 0,
  });
  const [flowerCounts, setFlowerCounts] = useState<{ violet: number; white: number }>({
    violet: 0,
    white: 0,
  });
  const [diCounts, setDiCounts] = useState<DihybridCounts>({
    roundYellow: 0,
    roundGreen: 0,
    wrinkledYellow: 0,
    wrinkledGreen: 0,
  });
  const [sexCounts, setSexCounts] = useState<{ xx: number; xy: number }>({ xx: 0, xy: 0 });
  const [exploredModes, setExploredModes] = useState<Record<CrossMode, boolean>>({
    monohybrid: true,
    flower: false,
    dihybrid: false,
    sex: false,
  });

  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = gridRef.current;
    if (!el || reducedMotion) return;
    const scope = createScope({ root: el }).add(() => {
      const cards = el.querySelectorAll('.mendel-card');
      if (cards.length > 0) {
        animate(cards, {
          scale: [0.96, 1],
          opacity: [0.6, 1],
          duration: 300,
          ease: spring({ bounce: 0.25, duration: 300 }),
          delay: (_node, idx) => (idx ?? 0) * 20,
        });
      }
    });
    return () => scope.revert();
  }, [mode, monoCounts.tall, flowerCounts.violet, diCounts.roundYellow, sexCounts.xx, reducedMotion]);

  const recordModeProgress = (nextModes: Record<CrossMode, boolean>, bonus = 0) => {
    const count = Object.values(nextModes).filter(Boolean).length;
    onComplete(Math.min(120, count * 22 + bonus));
  };

  const switchMode = (nextMode: CrossMode) => {
    setMode(nextMode);
    setCellFeedback(null);
    const nextModes = { ...exploredModes, [nextMode]: true };
    setExploredModes(nextModes);
    recordModeProgress(nextModes);
  };

  const simulate100 = () => {
    if (mode === 'monohybrid') {
      let tall = 0;
      let short = 0;
      for (let i = 0; i < 100; i++) {
        const a1 = Math.random() < 0.5 ? 'T' : 't';
        const a2 = Math.random() < 0.5 ? 'T' : 't';
        if (a1 === 'T' || a2 === 'T') tall += 1;
        else short += 1;
      }
      setMonoCounts((prev) => ({ tall: prev.tall + tall, short: prev.short + short }));
    } else if (mode === 'flower') {
      let violet = 0;
      let white = 0;
      for (let i = 0; i < 100; i++) {
        const a1 = Math.random() < 0.5 ? 'V' : 'v';
        const a2 = Math.random() < 0.5 ? 'V' : 'v';
        if (a1 === 'V' || a2 === 'V') violet += 1;
        else white += 1;
      }
      setFlowerCounts((prev) => ({ violet: prev.violet + violet, white: prev.white + white }));
    } else if (mode === 'dihybrid') {
      const next = { ...diCounts };
      for (let i = 0; i < 100; i++) {
        const g1 = DIHYBRID_GAMETES[Math.floor(Math.random() * 4)];
        const g2 = DIHYBRID_GAMETES[Math.floor(Math.random() * 4)];
        const res = classifyDihybrid(g1, g2);
        next[res.bucket] += 1;
      }
      setDiCounts(next);
    } else {
      let xx = 0;
      let xy = 0;
      for (let i = 0; i < 100; i++) {
        if (Math.random() < 0.5) xx += 1;
        else xy += 1;
      }
      setSexCounts((prev) => ({ xx: prev.xx + xx, xy: prev.xy + xy }));
    }
    recordModeProgress(exploredModes, 30);
  };

  const renderInteractiveSingleCross = (crossKey: 'monohybrid' | 'flower') => {
    const isFlower = crossKey === 'flower';
    const dom = isFlower ? 'V' : 'T';
    const rec = isFlower ? 'v' : 't';
    const choices = [`${dom}${dom}`, `${dom}${rec}`, `${rec}${rec}`];
    const gametesReady = gametesSplit[crossKey];
    const counts = isFlower
      ? { dominant: flowerCounts.violet, recessive: flowerCounts.white, domLabel: 'Violet Flowers (VV or Vv)', recLabel: 'White Flowers (vv)' }
      : { dominant: monoCounts.tall, recessive: monoCounts.short, domLabel: 'Tall Pea Plants (TT or Tt)', recLabel: 'Short Pea Plants (tt)' };

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#047857]">
              Step 1 &amp; 2 — Make Gametes &amp; Fill <KatexFormula latex={String.raw`\text{F}_2`} /> Square (<KatexFormula latex={`${dom}${rec} \\times ${dom}${rec}`} />)
            </div>
            <button
              type="button"
              onClick={() => {
                setGametesSplit((prev) => ({ ...prev, [crossKey]: true }));
                const filled: Record<string, string> = {};
                [dom, rec].forEach((r) => {
                  [dom, rec].forEach((c) => {
                    filled[`${crossKey}-${r}-${c}`] = combineMonohybrid(r, c);
                  });
                });
                setPunnettCells((prev) => ({ ...prev, ...filled }));
                setCellFeedback('All 4 Punnett combinations filled cleanly.');
                recordModeProgress(exploredModes, 20);
              }}
              className="border border-[#E5E3DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:border-[#141413]"
            >
              Auto-Fill Square
            </button>
          </div>

          {/* Step 1: Gamete Formation Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white p-3">
            <div className="flex items-center gap-2 text-xs">
              {isFlower ? <PeaFlowerSvg violet size={36} /> : <PeaPlantSvg tall size={36} />}
              <div>
                <div className="font-semibold text-[#141413]">
                  Parents: {dom}{rec} × {dom}{rec}
                </div>
                <div className="text-[11px] text-[#575651]">
                  {gametesReady ? `Gametes ready: (${dom}, ${rec}) × (${dom}, ${rec})` : 'Click button to split alleles into gametes'}
                </div>
              </div>
            </div>

            {!gametesReady && (
              <button
                type="button"
                onClick={() => {
                  setGametesSplit((prev) => ({ ...prev, [crossKey]: true }));
                  setCellFeedback(`Step 1 complete! Parent ${dom}${rec} segregated into ${dom} and ${rec} gametes. Now click each Punnett box below to form offspring.`);
                }}
                className="border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#047857]"
              >
                Split Into Gametes
              </button>
            )}
          </div>

          {/* Step 2: Student-Clickable Punnett Square */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="border border-[#E5E3DC] bg-white p-2 font-mono text-[#575651]">
              Gametes
            </div>
            <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
              {gametesReady ? dom : '?'}
            </div>
            <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
              {gametesReady ? rec : '?'}
            </div>

            {[dom, rec].map((rowAllele) => (
              <div key={rowAllele} className="contents">
                <div className="flex items-center justify-center border border-[#141413] bg-white p-2 font-mono font-semibold">
                  {gametesReady ? rowAllele : '?'}
                </div>
                {[dom, rec].map((colAllele) => {
                  const cellId = `${crossKey}-${rowAllele}-${colAllele}`;
                  const expected = combineMonohybrid(rowAllele, colAllele);
                  const chosen = punnettCells[cellId];
                  const isSolved = chosen === expected;
                  const isDominant = (chosen ?? expected).includes(dom);

                  return (
                    <button
                      key={cellId}
                      type="button"
                      disabled={!gametesReady}
                      onClick={() => {
                        const curIdx = chosen ? choices.indexOf(chosen) : -1;
                        const nextVal = choices[(curIdx + 1) % choices.length]!;
                        setPunnettCells((prev) => ({ ...prev, [cellId]: nextVal }));
                        if (nextVal === expected) {
                          setCellFeedback(`Great! Row (${rowAllele}) + Column (${colAllele}) gives ${expected}.`);
                          recordModeProgress(exploredModes, 15);
                        } else {
                          setCellFeedback(`Check gametes (${rowAllele}) and (${colAllele}): put capital allele first if present — click box again to cycle.`);
                        }
                      }}
                      className={`mendel-card flex flex-col items-center justify-center gap-1 border p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        !chosen
                          ? 'border-dashed border-[#575651] bg-white text-[#575651] hover:border-[#141413]'
                          : isSolved
                            ? isDominant
                              ? 'border-[#047857] bg-[#047857]/10 text-[#047857]'
                              : 'border-[#B45309] bg-[#B45309]/10 text-[#B45309]'
                            : 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]'
                      }`}
                    >
                      {chosen ? (
                        <>
                          {isFlower ? (
                            <PeaFlowerSvg violet={isDominant} size={32} />
                          ) : (
                            <PeaPlantSvg tall={isDominant} size={32} />
                          )}
                          <span className="font-mono font-semibold">
                            {chosen} {isSolved ? '✓' : '?'}
                          </span>
                        </>
                      ) : (
                        <span className="py-2 font-mono text-[11px]">Click to Combine</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {cellFeedback && (
            <div className="flex items-start gap-2 border border-[#E5E3DC] bg-white px-3 py-2 text-[11px] text-[#575651]">
              <DoodleIcon name="leaf" size={15} strokeWidth={3.2} className="mt-0.5 shrink-0 text-[#047857]" />
              <span>{cellFeedback}</span>
            </div>
          )}
        </div>

        {/* Step 3: Live Phenotype Visuals & Garden Tally */}
        <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-6">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#575651]">
              Step 3 — Garden Simulation Tally ({counts.dominant + counts.recessive} Plants)
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-3">
                <div>
                  <div className="text-xs text-[#575651]">{counts.domLabel}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#047857]">
                    {counts.dominant}
                  </div>
                </div>
                {isFlower ? <PeaFlowerSvg violet size={48} /> : <PeaPlantSvg tall size={48} />}
              </div>

              <div className="flex items-center justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-3">
                <div>
                  <div className="text-xs text-[#575651]">{counts.recLabel}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
                    {counts.recessive}
                  </div>
                </div>
                {isFlower ? <PeaFlowerSvg violet={false} size={48} /> : <PeaPlantSvg tall={false} size={48} />}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs">
            <KatexFormula
              latex={
                isFlower
                  ? String.raw`\text{P: } VV \times vv \;\rightarrow\; \text{F}_1: Vv \;\rightarrow\; 3\text{ Violet} : 1\text{ White}`
                  : String.raw`\text{P: } TT \times tt \;\rightarrow\; \text{F}_1: Tt \;\rightarrow\; 3\text{ Tall} : 1\text{ Short}`
              }
              displayMode
            />
          </div>

          <p className="border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
            Click <strong>Simulate 100 Offspring</strong> repeatedly to watch random gamete fusion converge toward Mendel&apos;s exact <KatexFormula latex={String.raw`3 : 1`} /> ratio.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Mode Tabs + Simulate Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'monohybrid' as const, label: 'Pea Height (TT × tt)' },
            { id: 'flower' as const, label: 'Flower Colour (VV × vv)' },
            { id: 'dihybrid' as const, label: 'Seeds Dihybrid (9:3:3:1)' },
            { id: 'sex' as const, label: 'Human XX / XY' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === tab.id
                  ? 'border-[#141413] bg-[#047857] text-white'
                  : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
              }`}
            >
              <span>{tab.label}</span>
              {exploredModes[tab.id] && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={simulate100}
          className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#141413] px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#047857]"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Simulate 100 Offspring</span>
        </button>
      </div>

      <div ref={gridRef} className="flex min-w-0 flex-col gap-4">
        {mode === 'monohybrid' && renderInteractiveSingleCross('monohybrid')}
        {mode === 'flower' && renderInteractiveSingleCross('flower')}

        {mode === 'dihybrid' && (
          <div className="flex flex-col gap-4">
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#047857]">
                Independent Assortment (RrYy × RrYy → 16 Combinations)
              </div>
              <div className="mt-2 overflow-x-auto">
                <KatexFormula
                  latex={String.raw`\text{F}_2\text{ Ratio} = 9\text{ Round Yellow} : 3\text{ Round Green} : 3\text{ Wrinkled Yellow} : 1\text{ Wrinkled Green}`}
                  displayMode
                />
              </div>
              <div className="mt-3 overflow-x-auto">
                <div className="grid min-w-[520px] grid-cols-5 gap-1.5 text-center text-[11px]">
                  <div className="border border-[#E5E3DC] bg-white p-1.5 font-mono text-[#575651]">
                    Gametes
                  </div>
                  {DIHYBRID_GAMETES.map((g) => (
                    <div key={g} className="border border-[#141413] bg-white p-1.5 font-mono font-semibold">
                      {g}
                    </div>
                  ))}
                  {DIHYBRID_GAMETES.map((gRow) => (
                    <div key={gRow} className="contents">
                      <div className="flex items-center justify-center border border-[#141413] bg-white p-1.5 font-mono font-semibold">
                        {gRow}
                      </div>
                      {DIHYBRID_GAMETES.map((gCol) => {
                        const cell = classifyDihybrid(gRow, gCol);
                        return (
                          <div
                            key={`${gRow}-${gCol}`}
                            className="mendel-card border border-[#E5E3DC] bg-white p-1.5"
                          >
                            <PeaSeedSvg isRound={cell.isRound} isYellow={cell.isYellow} />
                            <div className="mt-0.5 font-mono font-semibold text-[#141413]">
                              {cell.genotype}
                            </div>
                            <div className="text-[10px] text-[#575651]">{cell.phenotype}</div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'Round Yellow', val: diCounts.roundYellow, target: '9/16', r: true, y: true },
                { label: 'Round Green', val: diCounts.roundGreen, target: '3/16', r: true, y: false },
                { label: 'Wrinkled Yellow', val: diCounts.wrinkledYellow, target: '3/16', r: false, y: true },
                { label: 'Wrinkled Green', val: diCounts.wrinkledGreen, target: '1/16', r: false, y: false },
              ].map((b) => (
                <div key={b.label} className="border border-[#E5E3DC] bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono text-[10px] text-[#575651]">
                      <div>{b.label}</div>
                      <div>Expected {b.target}</div>
                    </div>
                    <PeaSeedSvg isRound={b.r} isYellow={b.y} />
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#047857]">
                    {b.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === 'sex' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#047857]">
                <Dna className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Human Sex Determination (50% XX : 50% XY)</span>
              </div>
              <div className="mt-2 overflow-x-auto">
                <KatexFormula
                  latex={String.raw`\text{Mother } (XX) \times \text{Father } (XY) \;\longrightarrow\; 50\%\; XX\text{ (Girl)} : 50\%\; XY\text{ (Boy)}`}
                  displayMode
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#575651]">
                Every ovum carries an <KatexFormula latex="X" /> chromosome. Half of sperm carry <KatexFormula latex="X" /> and half carry <KatexFormula latex="Y" />, so the father&apos;s gamete determines biological sex with an equal <KatexFormula latex={String.raw`1:1`} /> probability.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-6">
              <div className="mendel-card border border-[#E5E3DC] bg-[#FAF9F6] p-4">
                <div className="font-mono text-xs text-[#575651]">
                  <KatexFormula latex="XX" /> Offspring
                </div>
                <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#047857]">
                  {sexCounts.xx}
                </div>
              </div>
              <div className="mendel-card border border-[#E5E3DC] bg-[#FAF9F6] p-4">
                <div className="font-mono text-xs text-[#575651]">
                  <KatexFormula latex="XY" /> Offspring
                </div>
                <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1D4ED8]">
                  {sexCounts.xy}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
