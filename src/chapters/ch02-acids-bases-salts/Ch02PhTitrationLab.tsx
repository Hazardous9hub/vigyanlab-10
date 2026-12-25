import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, createScope, spring } from 'animejs';
import { CheckCircle2, Droplets, RotateCcw } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch02PhTitrationLabProps {
  onComplete: (score: number) => void;
}

interface SolutionSpec {
  id: string;
  name: string;
  formulaLatex: string;
  ph: number;
  category: 'Strong Acid' | 'Weak Acid' | 'Neutral' | 'Weak Base' | 'Strong Base';
  universalColor: string;
  litmusResult: string;
  phenolphthalein: string;
}

const SOLUTIONS: SolutionSpec[] = [
  {
    id: 'hcl',
    name: 'Dilute Hydrochloric Acid',
    formulaLatex: String.raw`\text{HCl}(aq)`,
    ph: 1.2,
    category: 'Strong Acid',
    universalColor: '#DC2626',
    litmusResult: 'Blue litmus turns Red',
    phenolphthalein: 'Remains Colourless',
  },
  {
    id: 'lemon',
    name: 'Lemon Juice (Citric Acid)',
    formulaLatex: String.raw`\text{C}_6\text{H}_8\text{O}_7(aq)`,
    ph: 2.4,
    category: 'Weak Acid',
    universalColor: '#EA580C',
    litmusResult: 'Blue litmus turns Red',
    phenolphthalein: 'Remains Colourless',
  },
  {
    id: 'acetic',
    name: 'Dilute Ethanoic (Acetic) Acid',
    formulaLatex: String.raw`\text{CH}_3\text{COOH}(aq)`,
    ph: 3.1,
    category: 'Weak Acid',
    universalColor: '#F59E0B',
    litmusResult: 'Blue litmus turns Red',
    phenolphthalein: 'Remains Colourless',
  },
  {
    id: 'water',
    name: 'Pure Distilled Water',
    formulaLatex: String.raw`\text{H}_2\text{O}(l)`,
    ph: 7.0,
    category: 'Neutral',
    universalColor: '#16A34A',
    litmusResult: 'No colour change',
    phenolphthalein: 'Remains Colourless',
  },
  {
    id: 'nahco3',
    name: 'Sodium Hydrogen Carbonate',
    formulaLatex: String.raw`\text{NaHCO}_3(aq)`,
    ph: 8.5,
    category: 'Weak Base',
    universalColor: '#0284C7',
    litmusResult: 'Red litmus turns Blue',
    phenolphthalein: 'Faint Pink',
  },
  {
    id: 'naoh',
    name: 'Dilute Sodium Hydroxide',
    formulaLatex: String.raw`\text{NaOH}(aq)`,
    ph: 13.0,
    category: 'Strong Base',
    universalColor: '#4338CA',
    litmusResult: 'Red litmus turns Blue',
    phenolphthalein: 'Deep Pink / Magenta',
  },
];

const PH_BAND = [
  '#DC2626',
  '#EA580C',
  '#F59E0B',
  '#EAB308',
  '#84CC16',
  '#22C55E',
  '#16A34A',
  '#14B8A6',
  '#06B6D4',
  '#0284C7',
  '#2563EB',
  '#4F46E5',
  '#4338CA',
  '#3730A3',
];

export default function Ch02PhTitrationLab({ onComplete }: Ch02PhTitrationLabProps) {
  const [selectedId, setSelectedId] = useState<string>('hcl');
  const [naohDrops, setNaohDrops] = useState<number>(0); // Neutralization mixer against 10 drops HCl
  const [testedIds, setTestedIds] = useState<Record<string, boolean>>({ hcl: true });
  const [neutralizedHit, setNeutralizedHit] = useState<boolean>(false);

  const barsRef = useRef<HTMLDivElement>(null);
  const hBarRef = useRef<HTMLDivElement>(null);
  const ohBarRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const activeSolution = useMemo(
    () => SOLUTIONS.find((s) => s.id === selectedId) ?? SOLUTIONS[0],
    [selectedId],
  );

  // Neutralization mode overrides pH when student drops NaOH into HCl
  const mixMode = selectedId === 'hcl' && naohDrops > 0;
  const effectivePh = useMemo(() => {
    if (!mixMode) return activeSolution.ph;
    if (naohDrops < 10) return Number((1.2 + (naohDrops / 10) * 3.8).toFixed(1));
    if (naohDrops === 10) return 7.0;
    return Number((7.0 + ((naohDrops - 10) / 10) * 5.8).toFixed(1));
  }, [mixMode, activeSolution.ph, naohDrops]);

  const hPct = Math.round(Math.max(4, Math.min(96, ((14 - effectivePh) / 14) * 100)));
  const ohPct = Math.round(Math.max(4, Math.min(96, (effectivePh / 14) * 100)));

  useEffect(() => {
    const root = barsRef.current;
    const hEl = hBarRef.current;
    const ohEl = ohBarRef.current;
    if (!root || !hEl || !ohEl) return;

    if (reducedMotion) {
      hEl.style.width = `${hPct}%`;
      ohEl.style.width = `${ohPct}%`;
      return;
    }

    const scope = createScope({ root }).add(() => {
      animate(hEl, {
        width: `${hPct}%`,
        duration: 420,
        ease: spring({ bounce: 0.25, duration: 420 }),
      });
      animate(ohEl, {
        width: `${ohPct}%`,
        duration: 420,
        ease: spring({ bounce: 0.25, duration: 420 }),
      });
    });

    return () => scope.revert();
  }, [hPct, ohPct, reducedMotion]);

  const recordDiscovery = (nextTested: Record<string, boolean>, nextNeutralized: boolean) => {
    const testedCount = Object.values(nextTested).filter(Boolean).length;
    const score = testedCount * 15 + (nextNeutralized ? 30 : 0);
    onComplete(score);
  };

  const handleSelectSolution = (id: string) => {
    setSelectedId(id);
    if (id !== 'hcl') setNaohDrops(0);
    const nextTested = { ...testedIds, [id]: true };
    setTestedIds(nextTested);
    recordDiscovery(nextTested, neutralizedHit);
  };

  const handleDropsChange = (drops: number) => {
    setNaohDrops(drops);
    if (drops === 10 && !neutralizedHit) {
      setNeutralizedHit(true);
      recordDiscovery(testedIds, true);
    }
  };

  const testedCount = Object.values(testedIds).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Sample Selector (NCERT Activity 2.11) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#1D4ED8]">
          NCERT Activity 2.11 • {testedCount}/{SOLUTIONS.length} Samples Tested
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedId('hcl');
            setNaohDrops(0);
          }}
          className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#141413] hover:border-[#141413]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {SOLUTIONS.map((sol) => {
          const active = sol.id === selectedId;
          const tested = Boolean(testedIds[sol.id]);
          return (
            <button
              key={sol.id}
              type="button"
              onClick={() => handleSelectSolution(sol.id)}
              className={`flex flex-col justify-between gap-1.5 border p-3 text-left transition-colors ${
                active
                  ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                  : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-[#141413]/30"
                  style={{ backgroundColor: sol.universalColor }}
                />
                {tested && (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${active ? 'text-[#A7F3D0]' : 'text-[#047857]'}`}
                    strokeWidth={1.75}
                  />
                )}
              </div>
              <div className="text-xs font-semibold leading-snug">{sol.name}</div>
              <div className={`text-[11px] ${active ? 'text-[#E5E3DC]' : 'text-[#575651]'}`}>
                <span className={active ? '[&_.katex]:text-white!' : ''}>
                  <KatexFormula latex={sol.formulaLatex} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Virtual pH Meter + Ion Concentration Bars */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="drafting-grid flex min-w-0 flex-col justify-between gap-4 border border-[#E5E3DC] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                Universal Indicator &amp; pH Scale (0–14)
              </div>
              <div className="mt-0.5 text-base font-semibold text-[#141413]">
                {mixMode ? 'HCl + NaOH Titration Flask' : activeSolution.name}{' '}
                <span className="ml-1 text-sm">
                  <KatexFormula latex={activeSolution.formulaLatex} />
                </span>
              </div>
            </div>
            <div className="border border-[#141413] bg-white px-3 py-1.5 font-mono text-sm font-semibold tabular-nums">
              pH {effectivePh.toFixed(1)}
            </div>
          </div>

          {/* 0-14 Universal Indicator Spectrum */}
          <div>
            <div className="grid grid-cols-14 gap-0.5 border border-[#141413] bg-white p-1">
              {PH_BAND.map((hex, i) => {
                const activeBand = Math.min(13, Math.max(0, Math.round(effectivePh)));
                return (
                  <div
                    key={i}
                    className={`flex h-7 items-center justify-center font-mono text-[10px] font-semibold text-white ${
                      activeBand === i ? 'ring-2 ring-[#141413] ring-offset-1' : 'opacity-85'
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {i}
                  </div>
                );
              })}
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[#575651]">
              <span>0 — Strongly Acidic</span>
              <span>7 — Neutral</span>
              <span>14 — Strongly Basic</span>
            </div>
          </div>

          {/* Animated H3O+ vs OH- Bars */}
          <div ref={barsRef} className="flex flex-col gap-3 border border-[#E5E3DC] bg-white p-3.5">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>
                  Hydronium Ion Concentration <KatexFormula latex={String.raw`\text{H}_3\text{O}^+(aq)`} />
                </span>
                <span className="font-mono tabular-nums text-[#D9381E]">{hPct}%</span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#F3F1EB]">
                <div ref={hBarRef} className="h-full bg-[#D9381E]" style={{ width: `${hPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>
                  Hydroxide Ion Concentration <KatexFormula latex={String.raw`\text{OH}^-(aq)`} />
                </span>
                <span className="font-mono tabular-nums text-[#1D4ED8]">{ohPct}%</span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#F3F1EB]">
                <div ref={ohBarRef} className="h-full bg-[#1D4ED8]" style={{ width: `${ohPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Indicator Telemetry & Neutralization Mixer */}
        <div className="flex min-w-0 flex-col justify-between gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
          <div className="flex flex-col gap-2.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#575651]">
              Indicator Strip Readout
            </div>
            <div className="border border-[#E5E3DC] bg-white p-3 text-xs">
              <div className="font-semibold text-[#141413]">Litmus Paper</div>
              <div className="mt-0.5 text-[#575651]">
                {mixMode
                  ? effectivePh < 6.8
                    ? 'Blue litmus turns Red'
                    : effectivePh > 7.2
                      ? 'Red litmus turns Blue'
                      : 'Neutral — No colour change'
                  : activeSolution.litmusResult}
              </div>
            </div>
            <div className="border border-[#E5E3DC] bg-white p-3 text-xs">
              <div className="font-semibold text-[#141413]">Phenolphthalein</div>
              <div className="mt-0.5 text-[#575651]">
                {mixMode
                  ? effectivePh > 8.2
                    ? 'Pink'
                    : 'Remains Colourless'
                  : activeSolution.phenolphthalein}
              </div>
            </div>
          </div>

          {/* Neutralization Titration Challenge */}
          <div className="border border-[#141413] bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                <Droplets className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={1.5} />
                Neutralization Mixer (10 drops <KatexFormula latex={String.raw`\text{HCl}`} />)
              </span>
              {neutralizedHit && (
                <span className="font-mono text-[10px] text-[#047857]">✓ Neutralized</span>
              )}
            </div>

            <div className="mt-2 flex justify-between text-xs text-[#575651]">
              <span>
                Add <KatexFormula latex={String.raw`\text{NaOH}(aq)`} /> drops:
              </span>
              <span className="font-mono font-semibold text-[#141413]">{naohDrops} drops</span>
            </div>
            <input
              aria-label="Drops of dilute NaOH added"
              type="range"
              min={0}
              max={20}
              step={1}
              value={naohDrops}
              onChange={(e) => {
                if (selectedId !== 'hcl') setSelectedId('hcl');
                handleDropsChange(Number(e.target.value));
              }}
              className="mt-1.5 w-full accent-[#1D4ED8]"
            />
            <div className="mt-2 overflow-x-auto border-t border-[#E5E3DC] pt-2">
              <KatexFormula
                latex={String.raw`\text{HCl}(aq) + \text{NaOH}(aq) \rightarrow \text{NaCl}(aq) + \text{H}_2\text{O}(l)`}
                displayMode
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chlor-Alkali & Industrial Salts Reference Bench */}
      <div className="border border-[#141413] bg-[#FAF9F6] p-4">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">
          Chlor-Alkali Electrolysis &amp; 4 Industrial Salts (NCERT Sec. 2.4.4)
        </div>
        <div className="mt-2 overflow-x-auto border border-[#E5E3DC] bg-white p-2.5">
          <KatexFormula
            latex={String.raw`2\text{NaCl}(aq) + 2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{NaOH}(aq) + \text{Cl}_2(g)\uparrow\text{(Anode)} + \text{H}_2(g)\uparrow\text{(Cathode)}`}
            displayMode
          />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Bleaching Powder', formula: String.raw`\text{CaOCl}_2`, prep: 'Dry slaked lime + Cl2 gas', use: 'Disinfecting drinking water & bleaching cotton' },
            { name: 'Baking Soda', formula: String.raw`\text{NaHCO}_3`, prep: 'Brine + NH3 + CO2 (Solvay)', use: 'Antacid, fire extinguisher, fluffy cakes' },
            { name: 'Washing Soda', formula: String.raw`\text{Na}_2\text{CO}_3 \cdot 10\text{H}_2\text{O}`, prep: 'Recrystallisation of Na2CO3', use: 'Removing permanent hardness of water' },
            { name: 'Plaster of Paris', formula: String.raw`\text{CaSO}_4 \cdot \frac{1}{2}\text{H}_2\text{O}`, prep: 'Heating Gypsum at 373 K', use: 'Setting fractured bones & smooth casts' },
          ].map((salt) => (
            <div key={salt.name} className="border border-[#E5E3DC] bg-white p-3 text-xs">
              <div className="font-semibold text-[#141413]">{salt.name}</div>
              <div className="my-1"><KatexFormula latex={salt.formula} /></div>
              <div className="text-[11px] text-[#575651]"><strong>Prep:</strong> {salt.prep}</div>
              <div className="mt-0.5 text-[11px] text-[#047857]"><strong>Use:</strong> {salt.use}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
