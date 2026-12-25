import { useState } from 'react';
import { motion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { formatChemicalText } from '@/lib/formatChemicalMath';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { RichTextWithMath } from '../KatexFormula';

interface BioHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  role: string;
  examNote: string;
}

interface BioDiagramDef {
  id: string;
  title: string;
  ref: string;
  summary: string;
  result: string;
  hotspots: BioHotspot[];
}

const BIO_DIAGRAMS_BY_CHAPTER: Record<number, BioDiagramDef[]> = {
  5: [
    {
      id: 'heart-double-circ',
      title: 'Human Heart & Double Circulation',
      ref: 'NCERT Fig. 5.10',
      summary: 'Blood flows twice through the heart in one complete cardiac cycle: pulmonary (heart ↔ lungs) and systemic (heart ↔ body).',
      result: 'Prevents mixing of oxygenated and deoxygenated blood, maintaining high energy supply for warm-blooded mammals.',
      hotspots: [
        { id: 'ra', label: 'Right Atrium', x: 118, y: 78, role: 'Receives deoxygenated blood from body via Vena Cava.', examNote: 'Contracts to push blood into right ventricle.' },
        { id: 'rv', label: 'Right Ventricle', x: 118, y: 146, role: 'Pumps deoxygenated blood to lungs via Pulmonary Artery.', examNote: 'Thinner wall than left ventricle.' },
        { id: 'la', label: 'Left Atrium', x: 242, y: 78, role: 'Receives oxygen-rich blood from lungs via Pulmonary Vein.', examNote: 'Only vein carrying oxygenated blood.' },
        { id: 'lv', label: 'Left Ventricle', x: 242, y: 146, role: 'Pumps oxygenated blood to whole body via Aorta.', examNote: 'Thickest muscular wall to push blood far.' },
        { id: 'sep', label: 'Septum', x: 180, y: 120, role: 'Dividing wall separating left and right chambers.', examNote: 'Blocks mixing of O2-rich and CO2-rich blood.' },
      ],
    },
    {
      id: 'nephron',
      title: 'Nephron (Excretory Unit)',
      ref: 'NCERT Fig. 5.14',
      summary: 'Each kidney holds ~1 million nephrons filtering nitrogenous waste (urea) from blood to form urine.',
      result: 'Useful glucose, amino acids, salts, and water are selectively reabsorbed into surrounding capillaries.',
      hotspots: [
        { id: 'glom', label: 'Glomerulus', x: 74, y: 82, role: 'High-pressure capillary tuft inside Bowman’s capsule.', examNote: 'Site of ultrafiltration.' },
        { id: 'bow', label: 'Bowman’s Capsule', x: 126, y: 108, role: 'Cup-shaped structure collecting initial filtrate.', examNote: 'Filters water, salts, glucose, urea.' },
        { id: 'tub', label: 'Renal Tubule', x: 215, y: 126, role: 'Coiled duct where selective reabsorption happens.', examNote: 'Reabsorbs glucose & excess water.' },
        { id: 'cd', label: 'Collecting Duct', x: 292, y: 86, role: 'Gathers concentrated urine toward ureter.', examNote: 'Leads to urinary bladder.' },
      ],
    },
    {
      id: 'stomata',
      title: 'Leaf Stomata & Guard Cells',
      ref: 'NCERT Fig. 5.3',
      summary: 'Tiny epidermal pores controlled by bean-shaped guard cells for CO2/O2 exchange and transpiration.',
      result: 'Water enters guard cells → swell/curve outward → stomatal pore opens for photosynthesis.',
      hotspots: [
        { id: 'gc1', label: 'Guard Cell', x: 122, y: 105, role: 'Contains chloroplasts; regulates pore opening.', examNote: 'Turgid = open; flaccid = closed.' },
        { id: 'pore', label: 'Stomatal Pore', x: 180, y: 105, role: 'Opening for CO2 uptake, O2 release & water vapour.', examNote: 'Closes in dry heat to prevent wilting.' },
        { id: 'ch', label: 'Chloroplast', x: 238, y: 92, role: 'Green organelle trapping sunlight energy.', examNote: '6CO2 + 12H2O → C6H12O6 + 6O2 + 6H2O.' },
      ],
    },
  ],
  6: [
    {
      id: 'reflex-arc',
      title: 'Reflex Arc Pathway',
      ref: 'NCERT Fig. 6.2',
      summary: 'Rapid, involuntary response pathway routed directly through the spinal cord to protect the body.',
      result: 'Saves critical reaction time; brain receives the pain message slightly afterward.',
      hotspots: [
        { id: 'rec', label: 'Receptor (Skin)', x: 54, y: 112, role: 'Detects heat/pain stimulus instantly.', examNote: 'Starts electrical impulse.' },
        { id: 'sen', label: 'Sensory Neuron', x: 122, y: 74, role: 'Carries impulse to spinal cord.', examNote: 'Travels via dendrite → cell body → axon.' },
        { id: 'rel', label: 'Relay (Spinal Cord)', x: 184, y: 54, role: 'Connects sensory & motor neurons immediately.', examNote: 'Forms the reflex arc center.' },
        { id: 'mot', label: 'Motor Neuron', x: 248, y: 74, role: 'Sends command back to arm muscle.', examNote: 'Crosses synaptic gap via chemicals.' },
        { id: 'eff', label: 'Effector (Muscle)', x: 306, y: 112, role: 'Contracts to pull hand away from stimulus.', examNote: 'Produces instant protective action.' },
      ],
    },
    {
      id: 'brain-regions',
      title: 'Human Brain Regions',
      ref: 'NCERT Fig. 6.3',
      summary: 'Central coordinating organ divided into Forebrain, Midbrain, and Hindbrain.',
      result: 'Cerebrum governs thinking & memory; Cerebellum keeps balance; Medulla handles involuntary BP & breathing.',
      hotspots: [
        { id: 'cer', label: 'Cerebrum', x: 165, y: 66, role: 'Thinking, memory, voluntary control & senses.', examNote: 'Largest part of forebrain.' },
        { id: 'cb', label: 'Cerebellum', x: 236, y: 128, role: 'Posture, precision, and body balance.', examNote: 'Hindbrain — cycling/walking smoothly.' },
        { id: 'med', label: 'Medulla', x: 196, y: 158, role: 'Involuntary BP, salivation, vomiting, heartbeat.', examNote: 'Continues directly into spinal cord.' },
      ],
    },
  ],
  7: [
    {
      id: 'flower-ls',
      title: 'Longitudinal Section of Flower',
      ref: 'NCERT Fig. 7.7',
      summary: 'Reproductive organ of angiosperms housing male stamen (anther + filament) and female carpel (stigma + style + ovary).',
      result: 'Post-fertilisation: Ovule develops into seed, Ovary ripens into fruit, Zygote becomes embryo.',
      hotspots: [
        { id: 'anther', label: 'Anther (Stamen)', x: 96, y: 64, role: 'Produces yellow pollen grains (male gametes).', examNote: 'Part of male whorl.' },
        { id: 'stigma', label: 'Stigma', x: 180, y: 50, role: 'Sticky top platform receiving pollen.', examNote: 'Site of pollination.' },
        { id: 'style', label: 'Style', x: 180, y: 98, role: 'Hollow tube guiding pollen tube downward.', examNote: 'Links stigma to ovary.' },
        { id: 'ovary', label: 'Ovary & Ovule', x: 180, y: 152, role: 'Houses egg cell; fuses with pollen nucleus.', examNote: 'Ovule → Seed; Ovary → Fruit.' },
      ],
    },
  ],
  8: [
    {
      id: 'mendel-cross',
      title: 'Mendel Monohybrid Cross (TT × tt)',
      ref: 'NCERT Fig. 8.3',
      summary: 'Crossing pure tall (TT) and pure dwarf (tt) pea plants gives 100% tall (Tt) in F1, then 3:1 in F2.',
      result: 'Phenotypic Ratio: 3 Tall : 1 Dwarf | Genotypic Ratio: 1 TT : 2 Tt : 1 tt.',
      hotspots: [
        { id: 'p', label: 'Parents (TT × tt)', x: 180, y: 44, role: 'Pure-breeding contrasting pea parents.', examNote: 'Gametes are T and t.' },
        { id: 'f1', label: 'F1 Generation (Tt)', x: 180, y: 98, role: 'All tall — dominant allele T masks t.', examNote: 'Self-pollinate F1 for F2.' },
        { id: 'f2', label: 'F2 Ratio (3 : 1)', x: 180, y: 154, role: 'TT, Tt, Tt (tall) and tt (dwarf).', examNote: 'Recessive trait reappears cleanly.' },
      ],
    },
  ],
};

interface BioDiagramInspectorProps {
  chapterId: number;
  accent: string;
}

export function BioDiagramInspector({ chapterId, accent }: BioDiagramInspectorProps) {
  const diagrams = BIO_DIAGRAMS_BY_CHAPTER[chapterId];
  const [diagramIdx, setDiagramIdx] = useState(0);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  if (!diagrams || diagrams.length === 0) return null;
  const diagram = diagrams[diagramIdx] ?? diagrams[0]!;
  const activeSpot = diagram.hotspots.find((h) => h.id === activeSpotId) ?? diagram.hotspots[0]!;

  return (
    <div className="journal-card p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--journal-border)] pb-2.5">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            <DoodleIcon name="eye" size={16} strokeWidth={3.2} />
            <span>Labelled Biology Diagram • {diagram.ref}</span>
          </div>
          <h4 className="mt-0.5 text-sm font-bold text-[var(--journal-ink)]">{diagram.title}</h4>
        </div>

        {diagrams.length > 1 && (
          <div className="flex flex-wrap gap-1">
            {diagrams.map((d, i) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={i === diagramIdx}
                onClick={() => {
                  setDiagramIdx(i);
                  setActiveSpotId(null);
                }}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                  i === diagramIdx
                    ? 'text-white'
                    : 'border border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-ink)]'
                }`}
                style={i === diagramIdx ? { backgroundColor: accent } : undefined}
              >
                {d.title.split('(')[0]?.trim()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive SVG Diagram with Clickable Labels */}
      <div className="drafting-grid mt-3 overflow-hidden rounded-xl border-2 border-dashed border-[var(--journal-border)] p-2">
        <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px]" role="img" aria-label={diagram.title}>
          {/* Schematic shapes tailored per diagram */}
          {diagram.id === 'heart-double-circ' && (
            <g>
              <rect x="82" y="54" width="96" height="114" rx="22" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="182" y="54" width="96" height="114" rx="22" fill="#FEE2E2" stroke="#D9381E" strokeWidth="2.5" />
              <line x1="82" y1="110" x2="278" y2="110" stroke="#141413" strokeWidth="2" strokeDasharray="4 3" />
              <line x1="180" y1="48" x2="180" y2="172" stroke="#141413" strokeWidth="4" />
              <text x="130" y="38" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1D4ED8">Deoxygenated → Lungs</text>
              <text x="230" y="38" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#D9381E">Oxygenated → Body</text>
            </g>
          )}
          {diagram.id === 'nephron' && (
            <g fill="none" strokeLinecap="round">
              <circle cx="74" cy="82" r="24" fill="#FEE2E2" stroke="#D9381E" strokeWidth="2.5" />
              <path d="M98 60 C128 52, 134 128, 102 124" stroke="#B45309" strokeWidth="5" />
              <path d="M126 108 Q165 162 215 126 T292 86" stroke="#1D4ED8" strokeWidth="6" />
              <line x1="292" y1="36" x2="292" y2="156" stroke="#047857" strokeWidth="8" />
            </g>
          )}
          {diagram.id === 'stomata' && (
            <g>
              <ellipse cx="128" cy="105" rx="46" ry="56" fill="#BBF7D0" stroke="#047857" strokeWidth="2.5" />
              <ellipse cx="232" cy="105" rx="46" ry="56" fill="#BBF7D0" stroke="#047857" strokeWidth="2.5" />
              <ellipse cx="180" cy="105" rx="18" ry="40" fill="#FFFFFF" stroke="#141413" strokeWidth="2" />
            </g>
          )}
          {diagram.id === 'reflex-arc' && (
            <g fill="none" strokeWidth="3">
              <path d="M54 112 Q110 60 184 54 Q260 60 306 112" stroke="#0F766E" strokeDasharray="5 3" />
              <ellipse cx="184" cy="54" rx="42" ry="20" fill="#CCFBF1" stroke="#0F766E" />
              <rect x="26" y="96" width="56" height="32" rx="10" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
              <rect x="278" y="96" width="56" height="32" rx="10" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
            </g>
          )}
          {diagram.id === 'brain-regions' && (
            <g>
              <ellipse cx="170" cy="84" rx="92" ry="52" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
              <ellipse cx="236" cy="128" rx="38" ry="28" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
              <rect x="180" y="136" width="32" height="44" rx="8" fill="#FEE2E2" stroke="#D9381E" strokeWidth="2" />
            </g>
          )}
          {diagram.id === 'flower-ls' && (
            <g>
              <path d="M180 162 Q100 100 84 48 Q138 66 180 132 Z" fill="#FCE7F3" stroke="#BE123C" strokeWidth="2" />
              <path d="M180 162 Q260 100 276 48 Q222 66 180 132 Z" fill="#FCE7F3" stroke="#BE123C" strokeWidth="2" />
              <line x1="180" y1="50" x2="180" y2="146" stroke="#047857" strokeWidth="6" />
              <ellipse cx="180" cy="152" rx="28" ry="22" fill="#DCFCE7" stroke="#047857" strokeWidth="2.5" />
              <circle cx="96" cy="64" r="10" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
              <circle cx="264" cy="64" r="10" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
            </g>
          )}
          {diagram.id === 'mendel-cross' && (
            <g>
              <line x1="180" y1="60" x2="180" y2="140" stroke="#3F6212" strokeWidth="2.5" strokeDasharray="4 3" />
              <rect x="108" y="24" width="144" height="36" rx="12" fill="#ECFCCB" stroke="#3F6212" strokeWidth="2" />
              <rect x="116" y="80" width="128" height="36" rx="12" fill="#DCFCE7" stroke="#047857" strokeWidth="2" />
              <rect x="96" y="136" width="168" height="36" rx="12" fill="#FEF9C3" stroke="#B45309" strokeWidth="2" />
            </g>
          )}

          {/* Clickable numbered pins */}
          {diagram.hotspots.map((spot, idx) => {
            const selected = activeSpot.id === spot.id;
            return (
              <g
                key={spot.id}
                aria-hidden="true"
                onClick={() => setActiveSpotId(spot.id)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={spot.x}
                  cy={spot.y}
                  r={selected ? 13 : 11}
                  fill={selected ? accent : '#FFFFFF'}
                  stroke="#141413"
                  strokeWidth={2}
                />
                <text
                  x={spot.x}
                  y={spot.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill={selected ? '#FFFFFF' : '#141413'}
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Label Pill Selector */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {diagram.hotspots.map((spot, idx) => {
          const selected = activeSpot.id === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setActiveSpotId(spot.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                selected
                  ? 'text-white'
                  : 'border border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-ink)]'
              }`}
              style={selected ? { backgroundColor: accent } : undefined}
            >
              {idx + 1}. {spot.label}
            </button>
          );
        })}
      </div>

      {/* Active Part Explanation */}
      <motion.div
        key={activeSpot.id}
        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-2.5 rounded-xl border border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-xs"
      >
        <div className="font-bold text-[var(--journal-ink)]">{activeSpot.label}</div>
        <p className="mt-0.5 leading-relaxed text-[var(--journal-ink)]">
          <RichTextWithMath text={formatChemicalText(activeSpot.role)} />
        </p>
        <p className="mt-1 font-medium text-[var(--journal-muted)]">
          Exam note: <RichTextWithMath text={formatChemicalText(activeSpot.examNote)} />
        </p>
      </motion.div>

      <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[var(--marker-green)] px-3 py-2 text-xs text-[var(--journal-ink)]">
        <DoodleIcon name="leaf" size={15} strokeWidth={3.2} className="mt-0.5 shrink-0" style={{ color: accent }} />
        <span>
          <strong>Result / Conclusion:</strong> {diagram.result}
        </span>
      </div>
    </div>
  );
}
