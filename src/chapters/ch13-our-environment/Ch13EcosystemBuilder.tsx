import { useEffect, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { AlertTriangle, CheckCircle2, Leaf, RotateCcw, Shield } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch13EcosystemBuilderProps {
  onComplete: (score: number) => void;
}

type BiomeId = 'grassland' | 'pond' | 'forest';
type LabTab = 'pyramid' | 'foodweb' | 'ozone';

interface TrophicOrganism {
  name: string;
  role: 'Producer (T1)' | 'Herbivore (T2)' | 'Carnivore (T3)' | 'Apex Predator (T4)';
  ddtPpm: string;
}

const BIOME_CHAINS: Record<
  BiomeId,
  { label: string; ordered: TrophicOrganism[]; pool: string[] }
> = {
  grassland: {
    label: 'Grassland Chain',
    ordered: [
      { name: 'Green Grass', role: 'Producer (T1)', ddtPpm: '0.003 ppm' },
      { name: 'Grasshopper', role: 'Herbivore (T2)', ddtPpm: '0.04 ppm' },
      { name: 'Garden Frog', role: 'Carnivore (T3)', ddtPpm: '0.5 ppm' },
      { name: 'Grass Snake', role: 'Apex Predator (T4)', ddtPpm: '25 ppm' },
    ],
    pool: ['Garden Frog', 'Green Grass', 'Grass Snake', 'Grasshopper'],
  },
  pond: {
    label: 'Freshwater Pond',
    ordered: [
      { name: 'Algae (Phytoplankton)', role: 'Producer (T1)', ddtPpm: '0.003 ppm' },
      { name: 'Water Flea (Zooplankton)', role: 'Herbivore (T2)', ddtPpm: '0.04 ppm' },
      { name: 'Small Fish', role: 'Carnivore (T3)', ddtPpm: '0.5 ppm' },
      { name: 'Kingfisher Bird', role: 'Apex Predator (T4)', ddtPpm: '25 ppm' },
    ],
    pool: ['Small Fish', 'Kingfisher Bird', 'Algae (Phytoplankton)', 'Water Flea (Zooplankton)'],
  },
  forest: {
    label: 'Woodland Forest',
    ordered: [
      { name: 'Forest Shrubs', role: 'Producer (T1)', ddtPpm: '0.003 ppm' },
      { name: 'Spotted Deer', role: 'Herbivore (T2)', ddtPpm: '0.04 ppm' },
      { name: 'Forest Fox', role: 'Carnivore (T3)', ddtPpm: '0.5 ppm' },
      { name: 'Bengal Tiger', role: 'Apex Predator (T4)', ddtPpm: '25 ppm' },
    ],
    pool: ['Bengal Tiger', 'Spotted Deer', 'Forest Shrubs', 'Forest Fox'],
  },
};

export default function Ch13EcosystemBuilder({ onComplete }: Ch13EcosystemBuilderProps) {
  const [tab, setTab] = useState<LabTab>('pyramid');
  const [biome, setBiome] = useState<BiomeId>('grassland');
  const [placedNames, setPlacedNames] = useState<string[]>(['Green Grass']);
  const [chainHint, setChainHint] = useState<string | null>(null);
  const [t1Energy, setT1Energy] = useState<number>(10000);
  const [removedSpecies, setRemovedSpecies] = useState<'none' | 'frog' | 'rabbit'>('none');
  const [webPrediction, setWebPrediction] = useState<number | null>(null);
  const [cfcLevel, setCfcLevel] = useState<number>(45);
  const [tasksDone, setTasksDone] = useState<Record<string, boolean>>({});

  const pyramidRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const currentBiome = BIOME_CHAINS[biome];
  const chainComplete = placedNames.length === 4;
  const ozoneHealth = Math.max(10, 100 - Math.round(cfcLevel * 0.85));

  const markTask = (key: string) => {
    setTasksDone((prev) => {
      if (prev[key]) return prev;
      const next = { ...prev, [key]: true };
      const count = Object.values(next).filter(Boolean).length;
      onComplete(Math.min(100, count * 35));
      return next;
    });
  };

  useEffect(() => {
    const el = pyramidRef.current;
    if (!el || reducedMotion || tab !== 'pyramid') return;
    const scope = createScope({ root: el }).add(() => {
      const tiers = el.querySelectorAll('.pyramid-tier');
      if (tiers.length > 0) {
        animate(tiers, {
          scaleX: [0.92, 1],
          duration: 320,
          delay: (_node, idx) => (idx ?? 0) * 55,
        });
      }
    });
    return () => scope.revert();
  }, [placedNames.length, biome, tab, reducedMotion]);

  const selectBiome = (nextBiome: BiomeId) => {
    setBiome(nextBiome);
    setPlacedNames([BIOME_CHAINS[nextBiome].ordered[0]!.name]);
    setChainHint(null);
  };

  const handlePickOrganism = (candidate: string) => {
    if (placedNames.includes(candidate)) return;
    const nextExpected = currentBiome.ordered[placedNames.length];
    if (!nextExpected) return;

    if (candidate === nextExpected.name) {
      const next = [...placedNames, candidate];
      setPlacedNames(next);
      setChainHint(null);
      if (next.length === 4) {
        markTask('chainBuilt');
      }
    } else {
      setChainHint(
        `Remember who eats whom: next slot needs ${nextExpected.role}. Try picking what feeds directly on ${placedNames[placedNames.length - 1]}.`
      );
    }
  };

  const tasksCount = Object.values(tasksDone).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#15803D]">
            Ch. 13 Native Ecology &amp; Ozone Lab
          </div>
          <h3 className="text-lg font-semibold text-[#141413]">
            Food Chain, Web &amp; 10% Ecological Pyramid Builder
          </h3>
          <p className="text-xs text-[#575651]">
            Construct food chains across ecosystems, watch 10% energy drop while DDT concentrates upward, test food web balance, and protect ozone.
          </p>
        </div>

        <div className="flex flex-wrap border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
          {(
            [
              { id: 'pyramid', label: '1. Chain & 10% Pyramid' },
              { id: 'foodweb', label: '2. Food Web Balance' },
              { id: 'ozone', label: '3. Ozone & CFC Shield' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 font-medium transition-colors ${
                tab === item.id ? 'bg-[#15803D] text-white' : 'text-[#575651] hover:text-[#141413]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Food Chain Constructor + 10% Energy Pyramid */}
      {tab === 'pyramid' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['grassland', 'pond', 'forest'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => selectBiome(b)}
                    className={`border px-2.5 py-1 text-xs font-medium ${
                      biome === b ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-white text-[#141413]'
                    }`}
                  >
                    {BIOME_CHAINS[b].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlacedNames(currentBiome.ordered.map((o) => o.name));
                  setChainHint(null);
                  markTask('chainBuilt');
                }}
                className="text-[11px] font-medium text-[#15803D] underline"
              >
                Auto-Complete
              </button>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                Tap Organisms in Feeding Order (Producer → Top Consumer)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {currentBiome.pool.map((name) => {
                  const used = placedNames.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      disabled={used}
                      onClick={() => handlePickOrganism(name)}
                      className={`border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        used
                          ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                          : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                      }`}
                    >
                      {name} {used ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {chainHint && (
              <div className="border border-[#B45309]/40 bg-white p-2.5 text-xs text-[#B45309]">
                {chainHint}
              </div>
            )}

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>Sunlight Energy at T1 Producer</span>
                <span className="font-mono tabular-nums text-[#15803D]">
                  {t1Energy.toLocaleString()} J
                </span>
              </div>
              <input
                aria-label="Producer energy in Joules"
                type="range"
                min={1000}
                max={50000}
                step={1000}
                value={t1Energy}
                onChange={(e) => setT1Energy(Number(e.target.value))}
                className="mt-2 w-full accent-[#15803D]"
              />
            </div>

            <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2 text-xs">
              <KatexFormula latex={String.raw`E_{n+1} = 0.10 \times E_n \quad (\text{90\% lost as heat/metabolism})`} displayMode />
            </div>
          </div>

          {/* Live Energy Pyramid + DDT Biomagnification Bars */}
          <div ref={pyramidRef} className="flex flex-col justify-between gap-4 border border-[#E5E3DC] bg-white p-4 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="text-xs font-semibold text-[#141413]">
                  Ecological Energy Pyramid vs. DDT Biomagnification
                </div>
                {chainComplete && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Chain Built (+35 XP)
                  </span>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2">
                {currentBiome.ordered.map((org, idx) => {
                  const isPlaced = idx < placedNames.length;
                  const levelEnergy = t1Energy / Math.pow(10, idx);
                  const widthPct = [100, 82, 66, 52][idx] ?? 52;
                  const colors = ['#15803D', '#16A34A', '#D97706', '#B45309'];
                  const ddtWidth = [12, 26, 56, 100][idx] ?? 100;

                  return (
                    <div key={org.role} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                      <div className="flex flex-col items-center sm:col-span-8">
                        <div
                          className="pyramid-tier flex min-h-[42px] items-center justify-between border border-[#141413] px-3 py-1.5 text-xs font-medium text-white transition-all"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: isPlaced ? colors[idx] : '#CBD5E1',
                            color: isPlaced ? '#FFFFFF' : '#141413',
                          }}
                        >
                          <span className="truncate font-semibold">
                            {isPlaced ? org.name : org.role}
                          </span>
                          <span className="ml-2 shrink-0 font-mono text-[11px] tabular-nums">
                            {levelEnergy >= 1 ? `${levelEnergy.toLocaleString()} J` : `${levelEnergy.toFixed(1)} J`}
                          </span>
                        </div>
                      </div>

                      <div className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1.5 sm:col-span-4">
                        <div className="flex justify-between font-mono text-[10px] text-[#575651]">
                          <span>DDT Level</span>
                          <span className="font-semibold text-[#B45309]">{org.ddtPpm}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full bg-[#E5E3DC]">
                          <div className="h-full bg-[#D9381E]" style={{ width: `${ddtWidth}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
              Notice the opposite trends: <strong className="text-[#15803D]">Energy decreases by 90% per step</strong> upward, while non-biodegradable <strong className="text-[#D9381E]">DDT biomagnifies upward</strong> toward apex consumers.
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Food Web & Disturbance Simulation */}
      {tab === 'foodweb' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#141413]">
                Simulate Trophic Cascade Removal
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'none' as const, label: 'Balanced Web' },
                  { id: 'frog' as const, label: 'Remove Frogs' },
                  { id: 'rabbit' as const, label: 'Remove Rabbits' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setRemovedSpecies(b.id)}
                    className={`border px-2.5 py-1 text-xs font-medium ${
                      removedSpecies === b.id
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-[#E5E3DC] bg-white text-[#141413]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <svg viewBox="0 0 560 220" className="h-auto w-full border border-[#E5E3DC] bg-white" role="img" aria-label="Interactive grassland food web">
              {/* Edges */}
              {[
                [280, 185, 130, 125],
                [280, 185, 280, 125],
                [280, 185, 430, 125],
                [130, 125, 190, 72],
                [130, 125, 360, 72],
                [280, 125, 280, 26],
                [430, 125, 360, 72],
                [190, 72, 280, 26],
                [360, 72, 280, 26],
              ].map(([x1, y1, x2, y2], idx) => (
                <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#CBD5E1" strokeWidth={1.8} />
              ))}

              {/* Nodes */}
              {[
                { id: 'plants', x: 280, y: 185, label: 'Green Plants (T1)', fill: '#DCFCE7', stroke: '#15803D' },
                {
                  id: 'hopper',
                  x: 130,
                  y: 125,
                  label: removedSpecies === 'frog' ? 'Grasshoppers ↑ Surge' : 'Grasshopper (T2)',
                  fill: removedSpecies === 'frog' ? '#FEF3C7' : '#ECFDF5',
                  stroke: '#B45309',
                },
                {
                  id: 'rabbit',
                  x: 280,
                  y: 125,
                  label: removedSpecies === 'rabbit' ? 'Rabbits Removed ✕' : 'Rabbit (T2)',
                  fill: removedSpecies === 'rabbit' ? '#FEE2E2' : '#ECFDF5',
                  stroke: removedSpecies === 'rabbit' ? '#D9381E' : '#047857',
                },
                { id: 'mouse', x: 430, y: 125, label: 'Field Mouse (T2)', fill: '#ECFDF5', stroke: '#047857' },
                {
                  id: 'frog',
                  x: 190,
                  y: 72,
                  label: removedSpecies === 'frog' ? 'Frogs Removed ✕' : 'Frog (T3)',
                  fill: removedSpecies === 'frog' ? '#FEE2E2' : '#FEF3C7',
                  stroke: removedSpecies === 'frog' ? '#D9381E' : '#B45309',
                },
                {
                  id: 'snake',
                  x: 360,
                  y: 72,
                  label: removedSpecies === 'frog' ? 'Snake Diet ↓ Stressed' : 'Snake (T3)',
                  fill: removedSpecies === 'frog' ? '#FEF3C7' : '#FEF3C7',
                  stroke: '#B45309',
                },
                { id: 'hawk', x: 280, y: 26, label: 'Hawk (Apex T4)', fill: '#DBEAFE', stroke: '#1D4ED8' },
              ].map((node) => (
                <g key={node.id}>
                  <rect
                    x={node.x - 62}
                    y={node.y - 14}
                    width={124}
                    height={28}
                    fill={node.fill}
                    stroke={node.stroke}
                    strokeWidth={1.6}
                  />
                  <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize={10.5} fontWeight="bold" fill="#141413">
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex flex-col justify-between gap-4 border border-[#E5E3DC] bg-white p-4 lg:col-span-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#15803D]">
                Food Web Resilience Check (+35 XP)
              </div>
              <h4 className="mt-1 text-sm font-semibold text-[#141413]">
                Why is a Food Web more stable than a single linear Food Chain?
              </h4>

              <div className="mt-3 flex flex-col gap-2">
                {[
                  'Predators have alternate prey pathways if one organism population dips',
                  'Each animal stops breathing heat away into the environment',
                  'DDT disappears permanently whenever one predator leaves',
                ].map((opt, idx) => {
                  const picked = webPrediction === idx;
                  const right = idx === 0;
                  let cls = 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]';
                  if (picked && right) cls = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
                  else if (picked && !right) cls = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setWebPrediction(idx);
                        if (right) markTask('foodWebChecked');
                      }}
                      className={`border px-3 py-2 text-left text-xs font-medium ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {webPrediction !== null && (
              <div className="border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
                {webPrediction === 0
                  ? 'Correct! Multiple feeding links buffer ecosystems against single-species shocks.'
                  : 'Hint: Look at Hawk in the diagram above — Hawks eat Rabbit AND Snake AND Frog, so removing Rabbits still leaves alternative food paths!'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Stratospheric Ozone & CFC Depletion */}
      {tab === 'ozone' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-5 lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
              <Shield className="h-4 w-4" />
              <span>Stratospheric Ozone Formation &amp; CFC Impact</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>Synthetic CFC Emission Level</span>
                <span className="font-mono tabular-nums">{cfcLevel}%</span>
              </div>
              <input
                aria-label="CFC emission percentage"
                type="range"
                min={0}
                max={100}
                step={5}
                value={cfcLevel}
                onChange={(e) => {
                  const nextVal = Number(e.target.value);
                  setCfcLevel(nextVal);
                  if (nextVal <= 15) markTask('ozoneProtected');
                }}
                className="mt-2 w-full accent-[#15803D]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setCfcLevel(5);
                markTask('ozoneProtected');
              }}
              className="inline-flex w-fit items-center gap-1.5 border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white"
            >
              <Leaf className="h-3.5 w-3.5" />
              <span>Enforce 1987 Montreal Protocol CFC Freeze</span>
            </button>

            <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2">
              <KatexFormula
                latex={String.raw`\text{O}_2 \xrightarrow{\text{High-Energy UV}} \text{O} + \text{O}, \qquad \text{O} + \text{O}_2 \rightarrow \text{O}_3`}
                displayMode
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border border-[#E5E3DC] bg-white p-5 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#141413]">Stratospheric Ozone Shield Integrity</span>
                <span
                  className="font-mono text-lg font-semibold tabular-nums"
                  style={{ color: ozoneHealth >= 80 ? '#15803D' : '#D9381E' }}
                >
                  {ozoneHealth}%
                </span>
              </div>
              <div className="mt-2 h-5 w-full border border-[#141413] bg-[#FAF9F6]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${ozoneHealth}%`,
                    backgroundColor: ozoneHealth >= 80 ? '#15803D' : ozoneHealth >= 50 ? '#D97706' : '#D9381E',
                  }}
                />
              </div>
            </div>

            {ozoneHealth < 80 ? (
              <div className="flex items-start gap-2 border border-[#D9381E]/40 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Chlorine radicals from CFCs break down protective ozone into oxygen, allowing harmful UV radiation through. Lower CFC emissions below 15% (+35 XP).
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2 border border-[#15803D]/40 bg-[#ECFDF5] p-3 text-xs text-[#065F46]">
                <DoodleIcon name="globe" size={16} strokeWidth={3.2} className="mt-0.5 shrink-0" />
                <span>
                  Ozone shield stabilized! UV-B radiation is safely blocked in the stratosphere (+35 XP earned).
                </span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#E5E3DC] pt-3 text-xs text-[#575651]">
              <span>Completed Lab Milestones: {tasksCount}/3</span>
              <button
                type="button"
                onClick={() => {
                  setCfcLevel(45);
                  setRemovedSpecies('none');
                  setWebPrediction(null);
                  setPlacedNames([currentBiome.ordered[0]!.name]);
                }}
                className="inline-flex items-center gap-1 text-[#141413] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Lab
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
