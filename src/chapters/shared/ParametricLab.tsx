import { useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CheckCircle2, Flame, RotateCcw, Zap } from 'lucide-react';
import { KatexFormula, RichTextWithMath } from '../../components/KatexFormula';

interface ParametricLabProps {
  chapterId: number;
  onComplete: (score: number) => void;
}

/* ───────────────────────── CH. 3: REACTIVITY SERIES ───────────────────────── */
const METALS = [
  { id: 'Mg', name: 'Magnesium (Mg)', rank: 4, stripHex: '#CBD5E1' },
  { id: 'Zn', name: 'Zinc (Zn)', rank: 3, stripHex: '#94A3B8' },
  { id: 'Fe', name: 'Iron (Fe)', rank: 2, stripHex: '#64748B' },
  { id: 'Cu', name: 'Copper (Cu)', rank: 1, stripHex: '#B45309' },
  { id: 'Ag', name: 'Silver (Ag)', rank: 0, stripHex: '#E2E8F0' },
] as const;

const SALTS = [
  { id: 'ZnSO4', cation: 'Zn', rank: 3, latex: String.raw`\text{ZnSO}_4(aq)`, beforeHex: '#F1F5F9', beforeName: 'Colourless $\\text{ZnSO}_4$' },
  { id: 'FeSO4', cation: 'Fe', rank: 2, latex: String.raw`\text{FeSO}_4(aq)`, beforeHex: '#86EFAC', beforeName: 'Pale green $\\text{FeSO}_4$' },
  { id: 'CuSO4', cation: 'Cu', rank: 1, latex: String.raw`\text{CuSO}_4(aq)`, beforeHex: '#2563EB', beforeName: 'Blue $\\text{CuSO}_4$' },
  { id: 'AgNO3', cation: 'Ag', rank: 0, latex: String.raw`\text{AgNO}_3(aq)`, beforeHex: '#F8FAFC', beforeName: 'Clear $\\text{AgNO}_3$' },
] as const;

function Ch03ReactivityLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [metalIdx, setMetalIdx] = useState(2); // Fe
  const [saltIdx, setSaltIdx] = useState(2); // CuSO4
  const [hits, setHits] = useState<Record<string, boolean>>({});

  const metal = METALS[metalIdx]!;
  const salt = SALTS[saltIdx]!;
  const reacts = metal.rank > salt.rank;

  const afterHex = !reacts
    ? salt.beforeHex
    : salt.cation === 'Cu'
      ? metal.id === 'Fe'
        ? '#86EFAC'
        : '#F1F5F9'
      : salt.cation === 'Ag' && metal.id === 'Cu'
        ? '#2563EB'
        : '#F8FAFC';

  const recordHit = (key: string) => {
    setHits((prev) => {
      if (prev[key]) return prev;
      const next = { ...prev, [key]: true };
      onComplete(Math.min(100, Object.values(next).filter(Boolean).length * 35));
      return next;
    });
  };

  const handleSelect = (nextM: number, nextS: number) => {
    setMetalIdx(nextM);
    setSaltIdx(nextS);
    const m = METALS[nextM]!;
    const s = SALTS[nextS]!;
    if (m.id === 'Fe' && s.id === 'CuSO4') recordHit('feCu');
    if (m.id === 'Cu' && s.id === 'AgNO3') recordHit('cuAg');
    if (m.id === 'Ag' && s.id === 'CuSO4') recordHit('noReact');
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="flex flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
        <div>
          <div className="mb-1.5 font-mono text-[10px] uppercase text-[#575651]">
            1. Pick Metal Strip (High → Low Reactivity)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {METALS.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelect(idx, saltIdx)}
                className={`border px-2.5 py-1.5 text-xs font-medium ${
                  metalIdx === idx ? 'border-[#141413] bg-[#0369A1] text-white' : 'border-[#E5E3DC] bg-white text-[#141413]'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 font-mono text-[10px] uppercase text-[#575651]">
            2. Pick Aqueous Salt Solution
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {SALTS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelect(metalIdx, idx)}
                className={`border px-2.5 py-1.5 text-left text-xs font-medium ${
                  saltIdx === idx ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-white text-[#141413]'
                }`}
              >
                <RichTextWithMath text={s.beforeName} />
              </button>
            ))}
          </div>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-3 text-xs text-[#575651]">
          <strong className="text-[#141413]">Activity Sequence:</strong> Mg &gt; Zn &gt; Fe &gt; Cu &gt; Ag. A higher metal displaces a lower metal ion from its salt solution.
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 border border-[#E5E3DC] bg-white p-4 lg:col-span-7">
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <svg viewBox="0 0 220 170" className="h-auto w-full border border-[#E5E3DC] bg-[#FAF9F6] sm:col-span-5" role="img" aria-label="Displacement test tube">
            <line x1={20} y1={146} x2={200} y2={146} stroke="#141413" strokeWidth={1.5} />
            <path d="M 80 28 L 80 112 A 30 30 0 0 0 140 112 L 140 28 Z" fill="#FFFFFF" stroke="#141413" strokeWidth={2} />
            <path d="M 82 72 L 82 112 A 28 28 0 0 0 138 112 L 138 72 Z" fill={afterHex} fillOpacity={0.85} />
            <rect
              x={104}
              y={36}
              width={12}
              height={94}
              rx={3}
              fill={reacts ? (salt.cation === 'Cu' ? '#B45309' : '#CBD5E1') : metal.stripHex}
              stroke="#141413"
              strokeWidth={1.4}
            />
            <text x={110} y={162} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#141413">
              {reacts ? 'Displacement Occurred' : 'No Reaction'}
            </text>
          </svg>

          <div className="flex flex-col gap-2 sm:col-span-7">
            <div className="font-mono text-[10px] uppercase text-[#0369A1]">
              {reacts ? 'Single Displacement Verified' : 'Below Salt Metal in Series'}
            </div>
            <h4 className="text-sm font-semibold text-[#141413]">
              {reacts
                ? `${metal.id} displaces ${salt.cation} from solution`
                : `${metal.id} is less reactive than ${salt.cation} — no displacement`}
            </h4>
            <div className="overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs">
              <KatexFormula
                latex={
                  reacts
                    ? String.raw`\text{${metal.id}}(s) + ${salt.latex} \rightarrow \text{${metal.id} Salt}(aq) + \text{${salt.cation}}(s)`
                    : String.raw`\text{${metal.id}}(s) + ${salt.latex} \rightarrow \text{No Reaction}`
                }
                displayMode
              />
            </div>
            <p className="text-xs text-[#575651]">
              Milestones hit: {Object.values(hits).filter(Boolean).length}/3 (Try Fe + CuSO4, Cu + AgNO3, and Ag + CuSO4).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── CH. 5: LIFE PROCESSES ───────────────────────── */
function Ch05LifeLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [scene, setScene] = useState<'heart' | 'stomata'>('heart');
  const [oxygenStep, setOxygenStep] = useState<number>(0);
  const [lightOn, setLightOn] = useState<boolean>(true);
  const [, setDone] = useState<Record<string, boolean>>({});

  const mark = (k: string) => {
    setDone((prev) => {
      if (prev[k]) return prev;
      const next = { ...prev, [k]: true };
      onComplete(Math.min(100, Object.values(next).filter(Boolean).length * 50));
      return next;
    });
  };

  const routeSteps = [
    'Body Organs (deoxygenated) -> Vena Cava -> Right Atrium -> Right Ventricle',
    'Pulmonary Artery -> Lungs (CO2 leaves, O2 binds haemoglobin)',
    'Pulmonary Vein -> Left Atrium -> Left Ventricle -> Aorta -> Systemic Organs',
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setScene('heart');
            mark('heart');
          }}
          className={`border px-3 py-1.5 text-xs font-medium ${scene === 'heart' ? 'border-[#141413] bg-[#047857] text-white' : 'border-[#E5E3DC] bg-white text-[#141413]'}`}
        >
          Double Circulation Heart Route
        </button>
        <button
          type="button"
          onClick={() => {
            setScene('stomata');
            mark('stomata');
          }}
          className={`border px-3 py-1.5 text-xs font-medium ${scene === 'stomata' ? 'border-[#141413] bg-[#047857] text-white' : 'border-[#E5E3DC] bg-white text-[#141413]'}`}
        >
          Stomata Guard-Cell Opening
        </button>
      </div>

      {scene === 'heart' ? (
        <div className="grid grid-cols-1 gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:grid-cols-12">
          <svg viewBox="0 0 360 190" className="h-auto w-full border border-[#E5E3DC] bg-white lg:col-span-6" role="img" aria-label="Double circulation schematic">
            <rect x={140} y={14} width={80} height={30} fill="#ECFDF5" stroke="#047857" strokeWidth={1.6} />
            <text x={180} y={33} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#065F46">LUNGS</text>

            {/* Right heart = deoxygenated (blue) */}
            <rect x={76} y={76} width={92} height={42} fill={oxygenStep === 0 ? '#93C5FD' : '#DBEAFE'} stroke="#1D4ED8" strokeWidth={1.8} />
            <text x={122} y={100} textAnchor="middle" fontSize={10.5} fontWeight="bold" fill="#1E3A8A">Right Heart (CO2)</text>

            {/* Left heart = oxygenated (red) */}
            <rect x={192} y={76} width={92} height={42} fill={oxygenStep === 2 ? '#FCA5A5' : '#FEE2E2'} stroke="#D9381E" strokeWidth={1.8} />
            <text x={238} y={100} textAnchor="middle" fontSize={10.5} fontWeight="bold" fill="#991B1B">Left Heart (O2)</text>

            <rect x={120} y={144} width={120} height={32} fill="#FAF9F6" stroke="#141413" strokeWidth={1.6} />
            <text x={180} y={164} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#141413">BODY TISSUES</text>

            <line x1={122} y1={76} x2={155} y2={44} stroke="#1D4ED8" strokeWidth={2} />
            <line x1={205} y1={44} x2={238} y2={76} stroke="#D9381E" strokeWidth={2} />
            <line x1={238} y1={118} x2={215} y2={144} stroke="#D9381E" strokeWidth={2} />
            <line x1={145} y1={144} x2={122} y2={118} stroke="#1D4ED8" strokeWidth={2} />
          </svg>

          <div className="flex flex-col justify-between gap-3 lg:col-span-6">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setOxygenStep(i);
                    mark('heart');
                  }}
                  className={`border px-3 py-1.5 text-xs font-semibold ${oxygenStep === i ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-white'}`}
                >
                  Phase {i + 1}
                </button>
              ))}
            </div>
            <div className="border border-[#E5E3DC] bg-white p-3.5 text-xs leading-relaxed text-[#141413]">
              <strong>Current Blood Path:</strong> {routeSteps[oxygenStep]}
            </div>
            <p className="text-xs text-[#575651]">
              Blood passes twice through the heart per complete cycle (pulmonary + systemic), keeping O2-rich blood separate from CO2-rich blood to meet high mammalian energy demand.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:grid-cols-12">
          <svg viewBox="0 0 240 160" className="h-auto w-full border border-[#E5E3DC] bg-white lg:col-span-5" role="img" aria-label="Stomatal pore guard cells">
            <path d={lightOn ? 'M 92 32 Q 62 80 92 128 Q 108 80 92 32 Z' : 'M 104 32 Q 86 80 104 128 Q 112 80 104 32 Z'} fill="#4ADE80" stroke="#141413" strokeWidth={1.8} />
            <path d={lightOn ? 'M 148 32 Q 178 80 148 128 Q 132 80 148 32 Z' : 'M 136 32 Q 154 80 136 128 Q 128 80 136 32 Z'} fill="#4ADE80" stroke="#141413" strokeWidth={1.8} />
            {lightOn && <ellipse cx={120} cy={80} rx={15} ry={34} fill="#FEF9C3" stroke="#141413" strokeDasharray="3 3" />}
            <text x={120} y={148} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="#141413">
              {lightOn ? 'Turgid Guard Cells -> Pore OPEN' : 'Flaccid Guard Cells -> Pore CLOSED'}
            </text>
          </svg>
          <div className="flex flex-col justify-center gap-3 lg:col-span-7">
            <button
              type="button"
              onClick={() => {
                setLightOn((v) => !v);
                mark('stomata');
              }}
              className="w-fit border border-[#141413] bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white"
            >
              Toggle Water Osmosis ({lightOn ? 'Light / Turgid' : 'Dark / Flaccid'})
            </button>
            <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2 text-xs">
              <KatexFormula latex={String.raw`6\text{CO}_2 + 12\text{H}_2\text{O} \xrightarrow{\text{Chlorophyll, Sunlight}} \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2 + 6\text{H}_2\text{O}`} displayMode />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── CH. 6: CONTROL & COORDINATION ───────────────────────── */
function Ch06ControlLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [pulseStage, setPulseStage] = useState(0);
  const [sunSide, setSunSide] = useState<'left' | 'top' | 'right'>('right');

  const stageNames = [
    'Ready — Click Flame Stimulus to Trigger Reflex',
    '1. Pain Receptor + Sensory Neuron -> Spinal Cord Relay',
    '2. Spinal Motor Neuron -> Arm Effector Pulls Hand Away Safely',
  ];

  const bendAngle = sunSide === 'left' ? -24 : sunSide === 'right' ? 24 : 0;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="flex flex-col gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-6">
        <div className="font-mono text-[10px] uppercase text-[#0F766E]">
          1. Spinal Reflex Arc vs. Conscious Thought
        </div>
        <div className="border border-[#E5E3DC] bg-white p-3.5 text-xs">
          <div className="font-semibold text-[#141413]">{stageNames[pulseStage]}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setPulseStage((s) => (s + 1) % 3);
                onComplete(100);
              }}
              className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Advance Reflex Impulse</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2 text-xs">
          <KatexFormula latex={String.raw`\text{Receptor} \rightarrow \text{Sensory} \rightarrow \text{Spinal Cord} \rightarrow \text{Motor} \rightarrow \text{Muscle}`} displayMode />
        </div>
      </div>

      <div className="flex flex-col gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase text-[#0F766E]">2. Auxin Phototropism</span>
          <div className="flex gap-1">
            {(['left', 'top', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => {
                  setSunSide(pos);
                  onComplete(100);
                }}
                className={`border px-2.5 py-1 text-[11px] font-medium ${sunSide === pos ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-[#FAF9F6]'}`}
              >
                Sun {pos}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 280 140" className="h-auto w-full border border-[#E5E3DC] bg-[#FAF9F6]" role="img" aria-label="Auxin phototropism bending stem">
          <circle cx={sunSide === 'left' ? 44 : sunSide === 'right' ? 236 : 140} cy={26} r={14} fill="#FACC15" stroke="#B45309" strokeWidth={1.6} />
          <line x1={30} y1={126} x2={250} y2={126} stroke="#141413" strokeWidth={1.5} />
          <g transform={`rotate(${bendAngle} 140 126)`}>
            <rect x={134} y={56} width={12} height={70} rx={4} fill="#10B981" stroke="#141413" strokeWidth={1.5} />
            <circle cx={140} cy={52} r={8} fill="#34D399" stroke="#141413" strokeWidth={1.3} />
          </g>
        </svg>
        <p className="text-xs text-[#575651]">
          Auxin diffuses to the shaded side opposite the sun, stimulating greater cell elongation there so the shoot bends toward light.
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── CH. 7: REPRODUCTION ───────────────────────── */
function Ch07ReproductionLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [stage, setStage] = useState<'flower' | 'asexual'>('flower');
  const [organ, setOrgan] = useState<'stigma' | 'anther' | 'ovary'>('stigma');

  const organNotes: Record<'stigma' | 'anther' | 'ovary', string> = {
    stigma: 'Pollen grain lands on sticky Stigma and grows a pollen tube carrying male germ cells down the Style.',
    anther: 'Swollen Anther (part of male Stamen) produces haploid pollen grains.',
    ovary: 'Inside the swollen basal Ovary, Ovules hold female egg cells: fusion forms zygote (2n), ovule forms seed, ovary forms fruit.',
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setStage('flower');
            onComplete(100);
          }}
          className={`border px-3 py-1.5 text-xs font-medium ${stage === 'flower' ? 'border-[#141413] bg-[#BE123C] text-white' : 'border-[#E5E3DC] bg-white'}`}
        >
          Floral Pollination &amp; Fertilization
        </button>
        <button
          type="button"
          onClick={() => {
            setStage('asexual');
            onComplete(100);
          }}
          className={`border px-3 py-1.5 text-xs font-medium ${stage === 'asexual' ? 'border-[#141413] bg-[#BE123C] text-white' : 'border-[#E5E3DC] bg-white'}`}
        >
          Asexual Division Atlas
        </button>
      </div>

      {stage === 'flower' ? (
        <div className="grid grid-cols-1 gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:grid-cols-12">
          <svg viewBox="0 0 260 175" className="h-auto w-full border border-[#E5E3DC] bg-white lg:col-span-5" role="img" aria-label="Bisexual flower pistil and stamen">
            <ellipse cx={130} cy={128} rx={32} ry={22} fill={organ === 'ovary' ? '#FECDD3' : '#FAF9F6'} stroke="#BE123C" strokeWidth={2} />
            <rect x={123} y={56} width={14} height={60} fill="#FFF1F2" stroke="#BE123C" strokeWidth={1.6} />
            <ellipse cx={130} cy={52} rx={18} ry={8} fill={organ === 'stigma' ? '#FB7185' : '#FFE4E6'} stroke="#141413" strokeWidth={1.4} />
            <line x1={130} y1={54} x2={130} y2={125} stroke="#BE123C" strokeDasharray="4 3" strokeWidth={2} />
            <circle cx={130} cy={128} r={7} fill="#BE123C" />
            <line x1={74} y1={135} x2={82} y2={62} stroke="#575651" strokeWidth={2} />
            <ellipse cx={82} cy={60} rx={11} ry={6} fill={organ === 'anther' ? '#FACC15' : '#FEF08A'} stroke="#141413" strokeWidth={1.4} />
            <line x1={186} y1={135} x2={178} y2={62} stroke="#575651" strokeWidth={2} />
            <ellipse cx={178} cy={60} rx={11} ry={6} fill={organ === 'anther' ? '#FACC15' : '#FEF08A'} stroke="#141413" strokeWidth={1.4} />
          </svg>
          <div className="flex flex-col justify-between gap-3 lg:col-span-7">
            <div className="flex flex-wrap gap-1.5">
              {(['stigma', 'anther', 'ovary'] as const).map((part) => (
                <button
                  key={part}
                  type="button"
                  onClick={() => {
                    setOrgan(part);
                    onComplete(100);
                  }}
                  className={`border px-3 py-1.5 text-xs font-medium capitalize ${organ === part ? 'border-[#141413] bg-[#141413] text-white' : 'border-[#E5E3DC] bg-white'}`}
                >
                  Inspect {part}
                </button>
              ))}
            </div>
            <div className="border border-[#E5E3DC] bg-white p-3.5 text-xs leading-relaxed text-[#141413]">
              {organNotes[organ]}
            </div>
            <div className="overflow-x-auto border border-[#E5E3DC] bg-white px-3 py-2 text-xs">
              <KatexFormula latex={String.raw`\text{Pollen }(n) + \text{Egg Cell }(n) \rightarrow \text{Zygote }(2n) \rightarrow \text{Seed Embryo}`} displayMode />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Binary Fission', eg: 'Amoeba (any plane) & Leishmania (longitudinal)' },
            { name: 'Budding', eg: 'Yeast & Hydra form regenerative cell outgrowths' },
            { name: 'Fragmentation / Regeneration', eg: 'Spirogyra filaments; Planaria stem-cell regrowth' },
            { name: 'Spore Formation', eg: 'Rhizopus sporangia protect thick-walled spores' },
          ].map((item) => (
            <div key={item.name} className="border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs">
              <div className="font-semibold text-[#BE123C]">{item.name}</div>
              <p className="mt-1 leading-relaxed text-[#575651]">{item.eg}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── CH. 10: HUMAN EYE & PRISM ───────────────────────── */
function Ch10EyePrismLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [condition, setCondition] = useState<'normal' | 'myopia' | 'hypermetropia'>('myopia');
  const [correctiveOn, setCorrectiveOn] = useState(false);

  const focalTargetX = correctiveOn || condition === 'normal' ? 278 : condition === 'myopia' ? 236 : 306;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="flex flex-col gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
        <div className="font-mono text-[10px] uppercase text-[#4F46E5]">
          Human Eye Defect &amp; Corrective Lens
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'normal', label: 'Normal Vision' },
              { id: 'myopia', label: 'Myopia (Near-sighted)' },
              { id: 'hypermetropia', label: 'Hypermetropia (Far)' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCondition(c.id);
                setCorrectiveOn(false);
                onComplete(60);
              }}
              className={`border px-2.5 py-1.5 text-xs font-medium ${condition === c.id ? 'border-[#141413] bg-[#4F46E5] text-white' : 'border-[#E5E3DC] bg-white'}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {condition !== 'normal' && (
          <button
            type="button"
            onClick={() => {
              setCorrectiveOn((v) => !v);
              onComplete(100);
            }}
            className="w-fit border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white"
          >
            {correctiveOn
              ? 'Remove Corrective Spectacles'
              : condition === 'myopia'
                ? 'Insert Concave Lens (- Power)'
                : 'Insert Convex Lens (+ Power)'}
          </button>
        )}

        <div className="border border-[#E5E3DC] bg-white p-3 text-xs text-[#575651]">
          {condition === 'myopia' && 'Far point sits closer than infinity; eyeball is elongated or lens power too high -> Concave lens diverges rays onto retina.'}
          {condition === 'hypermetropia' && 'Near point shifts beyond 25 cm -> Convex converging lens brings rays forward onto retina.'}
          {condition === 'normal' && 'Ciliary muscles accommodate between 25 cm (near point) and infinity.'}
        </div>
      </div>

      <div className="border border-[#E5E3DC] bg-white p-4 lg:col-span-7">
        <svg viewBox="0 0 340 160" className="h-auto w-full border border-[#E5E3DC] bg-[#FAF9F6]" role="img" aria-label="Retina ray focus diagram">
          <circle cx={216} cy={80} r={62} fill="#FFFFFF" stroke="#141413" strokeWidth={2} />
          <line x1={278} y1={28} x2={278} y2={132} stroke="#047857" strokeWidth={2.5} strokeDasharray="3 3" />
          <ellipse cx={166} cy={80} rx={8} ry={28} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={1.6} />

          {correctiveOn && condition !== 'normal' && (
            <rect x={112} y={48} width={10} height={64} fill="#E0E7FF" stroke="#4F46E5" strokeWidth={1.8} />
          )}

          <line x1={26} y1={56} x2={166} y2={56} stroke="#D9381E" strokeWidth={1.8} />
          <line x1={26} y1={104} x2={166} y2={104} stroke="#D9381E" strokeWidth={1.8} />
          <line x1={166} y1={56} x2={focalTargetX} y2={80} stroke="#D9381E" strokeWidth={1.8} />
          <line x1={166} y1={104} x2={focalTargetX} y2={80} stroke="#D9381E" strokeWidth={1.8} />
          <circle cx={focalTargetX} cy={80} r={4.5} fill={focalTargetX === 278 ? '#047857' : '#D9381E'} />

          <text x={278} y={150} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#047857">
            Retina Screen
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ───────────────────────── CH. 12: SOLENOID & FUSE ───────────────────────── */
function Ch12MagnetismLab({ onComplete }: { onComplete: (score: number) => void }) {
  const [reversed, setReversed] = useState(false);
  const [appliancesWatt, setAppliancesWatt] = useState(1100);
  const currentAmps = appliancesWatt / 220;
  const fuseTripped = currentAmps > 5;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="flex flex-col gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-6">
        <div className="font-mono text-[10px] uppercase text-[#1E40AF]">
          1. Solenoid Polarity &amp; Clock Face Rule
        </div>
        <svg viewBox="0 0 280 120" className="h-auto w-full border border-[#E5E3DC] bg-white" role="img" aria-label="Solenoid North South poles">
          <rect x={80} y={36} width={120} height={44} fill="#DBEAFE" stroke="#1E40AF" strokeWidth={1.8} />
          <text x={54} y={64} textAnchor="middle" fontSize={16} fontWeight="bold" fill={reversed ? '#D9381E' : '#1E40AF'}>
            {reversed ? 'N' : 'S'}
          </text>
          <text x={226} y={64} textAnchor="middle" fontSize={16} fontWeight="bold" fill={reversed ? '#1E40AF' : '#D9381E'}>
            {reversed ? 'S' : 'N'}
          </text>
        </svg>
        <button
          type="button"
          onClick={() => {
            setReversed((r) => !r);
            onComplete(100);
          }}
          className="w-fit border border-[#141413] bg-[#1E40AF] px-3.5 py-1.5 text-xs font-medium text-white"
        >
          Reverse Battery Current Direction
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-6">
        <div>
          <div className="font-mono text-[10px] uppercase text-[#1E40AF]">
            2. Domestic 220 V / 5A Lighting Fuse Simulator
          </div>
          <div className="mt-2 flex justify-between text-xs font-medium text-[#141413]">
            <span>Connected Parallel Load (P)</span>
            <span className="font-mono tabular-nums">{appliancesWatt} W → {currentAmps.toFixed(1)} A</span>
          </div>
          <input
            aria-label="Domestic circuit power in watts"
            type="range"
            min={220}
            max={2200}
            step={220}
            value={appliancesWatt}
            onChange={(e) => {
              setAppliancesWatt(Number(e.target.value));
              onComplete(100);
            }}
            className="mt-2 w-full accent-[#1E40AF]"
          />
        </div>

        <div className={`border p-3 text-xs ${fuseTripped ? 'border-[#D9381E] bg-[#FEF2F2] text-[#991B1B]' : 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'}`}>
          {fuseTripped
            ? `FUSE MELTED! Current ${currentAmps.toFixed(1)} A exceeds 5 A rating — Joule heat cuts the Live wire safely.`
            : `Circuit safe (${currentAmps.toFixed(1)} A <= 5 A fuse rating).`}
        </div>
      </div>
    </div>
  );
}

export default function ParametricLab({ chapterId, onComplete }: ParametricLabProps) {
  const [nonce, setNonce] = useState(0);

  return (
    <div key={`${chapterId}-${nonce}`} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
          <DoodleIcon name="bulb" size={15} strokeWidth={3.2} className="text-[#1D4ED8]" />
          <span>Interactive Concept Simulation — Chapter {chapterId}</span>
        </span>
        <button
          type="button"
          onClick={() => setNonce((n) => n + 1)}
          className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#575651] hover:border-[#141413]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Controls</span>
        </button>
      </div>

      {chapterId === 3 && <Ch03ReactivityLab onComplete={onComplete} />}
      {chapterId === 5 && <Ch05LifeLab onComplete={onComplete} />}
      {chapterId === 6 && <Ch06ControlLab onComplete={onComplete} />}
      {chapterId === 7 && <Ch07ReproductionLab onComplete={onComplete} />}
      {chapterId === 10 && <Ch10EyePrismLab onComplete={onComplete} />}
      {chapterId === 12 && <Ch12MagnetismLab onComplete={onComplete} />}
      {![3, 5, 6, 7, 10, 12].includes(chapterId) && (
        <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs text-[#575651]">
          <CheckCircle2 className="h-4 w-4 text-[#047857]" />
          <Flame className="h-4 w-4 text-[#D9381E]" />
          <span>Simulation ready.</span>
        </div>
      )}
    </div>
  );
}
