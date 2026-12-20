import { useEffect, useRef, useState } from 'react';
import { animate, createScope, spring } from 'animejs';
import { CheckCircle2, Dna, RefreshCw } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch08MendelPunnettLabProps {
  onComplete: (score: number) => void;
}

type CrossMode = 'monohybrid' | 'dihybrid' | 'sex';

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
} {
  const hasR = g1.includes('R') || g2.includes('R');
  const hasY = g1.includes('Y') || g2.includes('Y');
  const rPart = `${g1[0] === 'R' || g2[0] === 'R' ? 'R' : 'r'}${g1[0] === 'R' && g2[0] === 'R' ? 'R' : g1[0] !== g2[0] ? 'r' : 'r'}`;
  const yPart = `${g1[1] === 'Y' || g2[1] === 'Y' ? 'Y' : 'y'}${g1[1] === 'Y' && g2[1] === 'Y' ? 'Y' : 'y'}`;

  if (hasR && hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Round Yellow', bucket: 'roundYellow' };
  }
  if (hasR && !hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Round Green', bucket: 'roundGreen' };
  }
  if (!hasR && hasY) {
    return { genotype: `${rPart}${yPart}`, phenotype: 'Wrinkled Yellow', bucket: 'wrinkledYellow' };
  }
  return { genotype: `${rPart}${yPart}`, phenotype: 'Wrinkled Green', bucket: 'wrinkledGreen' };
}

export default function Ch08MendelPunnettLab({ onComplete }: Ch08MendelPunnettLabProps) {
  const [mode, setMode] = useState<CrossMode>('monohybrid');
  const [monoCounts, setMonoCounts] = useState<{ tall: number; short: number }>({
    tall: 0,
    short: 0,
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
          opacity: [0.5, 1],
          duration: 300,
          ease: spring({ bounce: 0.25, duration: 300 }),
          delay: (_node, idx) => (idx ?? 0) * 20,
        });
      }
    });
    return () => scope.revert();
  }, [mode, monoCounts.tall, diCounts.roundYellow, sexCounts.xx, reducedMotion]);

  const recordModeProgress = (nextModes: Record<CrossMode, boolean>, bonus = 0) => {
    const count = Object.values(nextModes).filter(Boolean).length;
    onComplete(count * 30 + bonus);
  };

  const switchMode = (nextMode: CrossMode) => {
    setMode(nextMode);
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
    recordModeProgress(exploredModes, 25);
  };

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Mode Tabs + NCERT Scope Note */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'monohybrid' as const, label: 'Monohybrid (3:1)' },
            { id: 'dihybrid' as const, label: 'Dihybrid (9:3:3:1)' },
            { id: 'sex' as const, label: 'Sex Determination (XX / XY)' },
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
        {mode === 'monohybrid' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-6">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#047857]">
                <KatexFormula latex={String.raw`\text{F}_1`} /> Selfing Punnett Square (<KatexFormula latex={String.raw`Tt \times Tt`} />)
              </div>
              <div className="mt-2 overflow-x-auto">
                <KatexFormula
                  latex={String.raw`\text{P: } TT \times tt \;\rightarrow\; \text{F}_1: Tt\text{ (All Tall)} \;\rightarrow\; \text{F}_2: 3\text{ Tall} : 1\text{ Short}`}
                  displayMode
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="border border-[#E5E3DC] bg-white p-2 font-mono text-[#575651]">
                  Gametes
                </div>
                <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
                  T
                </div>
                <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
                  t
                </div>

                <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
                  T
                </div>
                <div className="mendel-card border border-[#047857] bg-[#047857]/10 p-2 font-semibold text-[#047857]">
                  TT (Tall)
                </div>
                <div className="mendel-card border border-[#047857] bg-[#047857]/10 p-2 font-semibold text-[#047857]">
                  Tt (Tall)
                </div>

                <div className="border border-[#141413] bg-white p-2 font-mono font-semibold">
                  t
                </div>
                <div className="mendel-card border border-[#047857] bg-[#047857]/10 p-2 font-semibold text-[#047857]">
                  Tt (Tall)
                </div>
                <div className="mendel-card border border-[#B45309] bg-[#B45309]/10 p-2 font-semibold text-[#B45309]">
                  tt (Short)
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                  Stochastic Garden Tally ({monoCounts.tall + monoCounts.short} Pea Plants)
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-3">
                    <div className="text-xs text-[#575651]">Tall (TT or Tt)</div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#047857]">
                      {monoCounts.tall}
                    </div>
                  </div>
                  <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-3">
                    <div className="text-xs text-[#575651]">Short (tt)</div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
                      {monoCounts.short}
                    </div>
                  </div>
                </div>
              </div>
              <p className="border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
                Click <strong>Simulate 100 Offspring</strong> repeatedly to watch the random segregation ratio converge toward Mendel&apos;s <KatexFormula latex={String.raw`3 : 1`} />.
              </p>
            </div>
          </div>
        )}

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
                <div className="grid min-w-[460px] grid-cols-5 gap-1.5 text-center text-[11px]">
                  <div className="border border-[#E5E3DC] bg-white p-1.5 font-mono text-[#575651]">
                    ♂ \ ♀
                  </div>
                  {DIHYBRID_GAMETES.map((g) => (
                    <div key={g} className="border border-[#141413] bg-white p-1.5 font-mono font-semibold">
                      {g}
                    </div>
                  ))}
                  {DIHYBRID_GAMETES.map((gRow) => (
                    <div key={gRow} className="contents">
                      <div className="border border-[#141413] bg-white p-1.5 font-mono font-semibold">
                        {gRow}
                      </div>
                      {DIHYBRID_GAMETES.map((gCol) => {
                        const cell = classifyDihybrid(gRow, gCol);
                        return (
                          <div
                            key={`${gRow}-${gCol}`}
                            className="mendel-card border border-[#E5E3DC] bg-white p-1.5"
                          >
                            <div className="font-mono font-semibold text-[#141413]">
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
                { label: 'Round Yellow', val: diCounts.roundYellow, target: '9/16' },
                { label: 'Round Green', val: diCounts.roundGreen, target: '3/16' },
                { label: 'Wrinkled Yellow', val: diCounts.wrinkledYellow, target: '3/16' },
                { label: 'Wrinkled Green', val: diCounts.wrinkledGreen, target: '1/16' },
              ].map((b) => (
                <div key={b.label} className="border border-[#E5E3DC] bg-white p-3">
                  <div className="flex justify-between font-mono text-[10px] text-[#575651]">
                    <span>{b.label}</span>
                    <span>{b.target}</span>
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
