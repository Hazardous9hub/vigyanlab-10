import { useState } from 'react';
import { Layers } from 'lucide-react';

interface DiagramAtlasProps {
  chapterId: number;
  accent: string;
}

interface DiagramSpec {
  id: string;
  title: string;
  ncertRef: string;
  keyTakeaway: string;
}

const CHAPTER_DIAGRAMS: Record<number, DiagramSpec[]> = {
  2: [
    {
      id: 'ch2-chloralkali',
      title: 'Chlor-Alkali Process (Brine Electrolysis)',
      ncertRef: 'NCERT Fig. 2.8',
      keyTakeaway: '2NaCl(aq) + 2H2O(l) → 2NaOH(aq) + Cl2(g) at Anode + H2(g) at Cathode.',
    },
    {
      id: 'ch2-salts',
      title: 'Four Board-Critical Industrial Salts',
      ncertRef: 'NCERT Sec. 2.4.4',
      keyTakeaway: 'Bleaching Powder (CaOCl2), Baking Soda (NaHCO3), Washing Soda (Na2CO3·10H2O), POP (CaSO4·½H2O).',
    },
  ],
  3: [
    {
      id: 'ch3-refining',
      title: 'Electrolytic Refining of Copper',
      ncertRef: 'NCERT Fig. 3.12',
      keyTakeaway: 'Impure Cu Anode dissolves → pure Cu deposits on Cathode; Au/Ag settle as Anode Mud.',
    },
    {
      id: 'ch3-thermit',
      title: 'Thermit Reaction (Railway Welding)',
      ncertRef: 'NCERT Sec. 3.4.4',
      keyTakeaway: 'Fe2O3(s) + 2Al(s) → 2Fe(l) + Al2O3(s) + Heat (highly exothermic displacement).',
    },
  ],
  4: [
    {
      id: 'ch4-reactions',
      title: '5 Carbon Reaction Pathways',
      ncertRef: 'NCERT Sec. 4.3 & 4.4',
      keyTakeaway: 'Combustion, Alkaline KMnO4 Oxidation, Ni-Catalysed Addition, UV Substitution, Esterification/Saponification.',
    },
  ],
  5: [
    {
      id: 'ch5-digestive',
      title: 'Human Alimentary Canal & Enzymes',
      ncertRef: 'NCERT Fig. 5.6',
      keyTakeaway: 'Salivary Amylase (Starch) → Gastric Pepsin/HCl (Protein) → Bile (Emulsification) → Trypsin/Lipase → Villi absorption.',
    },
    {
      id: 'ch5-respiration',
      title: '3 Pathways of Glucose Breakdown',
      ncertRef: 'NCERT Fig. 5.8',
      keyTakeaway: 'Cytoplasm: Glucose (6C) → Pyruvate (3C). Splits into Yeast (Ethanol+CO2), Muscle (Lactic Acid), Mitochondria (CO2+H2O+38 ATP).',
    },
    {
      id: 'ch5-heart',
      title: 'Human Heart & Double Circulation',
      ncertRef: 'NCERT Fig. 5.10 & 5.11',
      keyTakeaway: 'Blood passes twice through heart per cycle: Pulmonary (Right Heart ↔ Lungs) & Systemic (Left Heart ↔ Body).',
    },
    {
      id: 'ch5-nephron',
      title: 'Structure of Nephron & Urine Formation',
      ncertRef: 'NCERT Fig. 5.14',
      keyTakeaway: 'Bowman’s Capsule ultrafiltration → Tubular selective reabsorption (glucose, amino acids, water) → Collecting duct.',
    },
    {
      id: 'ch5-lungs',
      title: 'Human Respiratory System & Alveoli',
      ncertRef: 'NCERT Fig. 5.9',
      keyTakeaway: 'Trachea (cartilage rings) → Bronchi → Bronchioles → Thin-walled Alveoli rich in capillaries for O2/CO2 diffusion.',
    },
    {
      id: 'ch5-photosynthesis',
      title: 'Leaf Cross-Section, Stomata & Photosynthesis',
      ncertRef: 'NCERT Fig. 5.1 & 5.3',
      keyTakeaway: '6CO2 + 12H2O → C6H12O6 + 6O2 + 6H2O in Chloroplast; Guard cells swell to open stomata.',
    },
  ],
  6: [
    {
      id: 'ch6-reflex',
      title: 'Reflex Arc & Synapse Transmission',
      ncertRef: 'NCERT Fig. 6.2',
      keyTakeaway: 'Receptor → Sensory Neuron → Spinal Cord (Relay) → Motor Neuron → Effector Muscle (rapid involuntary arc).',
    },
    {
      id: 'ch6-brain',
      title: 'Human Brain Regions & Functions',
      ncertRef: 'NCERT Fig. 6.3',
      keyTakeaway: 'Cerebrum (thinking/memory), Cerebellum (posture & balance), Medulla (BP, salivation, vomiting).',
    },
  ],
  7: [
    {
      id: 'ch7-flower',
      title: 'Longitudinal Section of Flower (Fertilisation)',
      ncertRef: 'NCERT Fig. 7.7 & 7.8',
      keyTakeaway: 'Pollen on Stigma → Pollen tube grows through Style → Ovule fuses to form Zygote (seed) & Ovary becomes Fruit.',
    },
  ],
};

export function DiagramAtlas({ chapterId, accent }: DiagramAtlasProps) {
  const specs = CHAPTER_DIAGRAMS[chapterId];
  const [selectedId, setSelectedId] = useState<string>(specs?.[0]?.id ?? '');

  if (!specs || specs.length === 0) return null;
  const active = specs.find((s) => s.id === selectedId) ?? specs[0];
  if (!active) return null;

  return (
    <div className="border border-[#141413] bg-[#FAF9F6] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
            <Layers className="h-3.5 w-3.5" />
            <span>NCERT Labelled Diagrams &amp; Flowcharts • {active.ncertRef}</span>
          </div>
          <h4 className="mt-0.5 text-sm font-semibold text-[#141413]">{active.title}</h4>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {specs.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedId(d.id)}
              className={`border px-2.5 py-1 text-[11px] font-medium ${
                d.id === active.id
                  ? 'border-[#141413] bg-[#141413] text-white'
                  : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
              }`}
            >
              {d.title.split('(')[0]?.trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="drafting-grid mt-4 overflow-x-auto border border-[#E5E3DC] bg-white p-3">
        <svg viewBox="0 0 640 240" className="mx-auto h-auto w-full max-w-[640px] select-none">
          {active.id === 'ch5-digestive' && (
            <g>
              {[
                { x: 25, y: 26, w: 120, title: '1. Mouth', sub: 'Salivary Amylase (Starch→Sugar)', c: '#047857' },
                { x: 175, y: 26, w: 120, title: '2. Oesophagus', sub: 'Peristaltic wave', c: '#575651' },
                { x: 325, y: 26, w: 135, title: '3. Stomach', sub: 'HCl + Pepsin + Mucus', c: '#D9381E' },
                { x: 490, y: 26, w: 125, title: '4. Liver / Pancreas', sub: 'Bile + Trypsin + Lipase', c: '#B45309' },
                { x: 120, y: 136, w: 190, title: '5. Small Intestine (Villi)', sub: 'Complete digestion & absorption', c: '#1D4ED8' },
                { x: 360, y: 136, w: 170, title: '6. Large Intestine', sub: 'Water absorption & egestion', c: '#047857' },
              ].map((b) => (
                <g key={b.title}>
                  <rect x={b.x} y={b.y} width={b.w} height={64} fill="#FAF9F6" stroke={b.c} strokeWidth={2} />
                  <text x={b.x + b.w / 2} y={b.y + 24} textAnchor="middle" fontSize={11} fontWeight="bold" fill={b.c}>{b.title}</text>
                  <text x={b.x + b.w / 2} y={b.y + 42} textAnchor="middle" fontSize={9.5} fill="#141413">{b.sub}</text>
                </g>
              ))}
              <line x1={145} y1={58} x2={175} y2={58} stroke="#141413" strokeWidth={1.8} />
              <line x1={295} y1={58} x2={325} y2={58} stroke="#141413" strokeWidth={1.8} />
              <line x1={460} y1={58} x2={490} y2={58} stroke="#141413" strokeWidth={1.8} />
              <path d="M 392 90 L 215 136" stroke="#141413" strokeWidth={1.8} strokeDasharray="4 3" />
              <path d="M 552 90 L 260 136" stroke="#B45309" strokeWidth={1.8} strokeDasharray="4 3" />
              <line x1={310} y1={168} x2={360} y2={168} stroke="#141413" strokeWidth={1.8} />
            </g>
          )}

          {active.id === 'ch5-respiration' && (
            <g>
              <rect x={25} y={84} width={118} height={64} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
              <text x={84} y={112} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#047857">Glucose (6C)</text>
              <text x={84} y={128} textAnchor="middle" fontSize={10} fill="#575651">In Cytoplasm</text>
              <line x1={143} y1={116} x2={185} y2={116} stroke="#141413" strokeWidth={2} />
              <rect x={185} y={84} width={118} height={64} fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={2} />
              <text x={244} y={112} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#1D4ED8">Pyruvate (3C)</text>
              <text x={244} y={128} textAnchor="middle" fontSize={10} fill="#575651">+ Energy</text>

              <line x1={303} y1={100} x2={375} y2={42} stroke="#B45309" strokeWidth={2} />
              <line x1={303} y1={116} x2={375} y2={116} stroke="#D9381E" strokeWidth={2} />
              <line x1={303} y1={132} x2={375} y2={192} stroke="#047857" strokeWidth={2} />

              <rect x={375} y={16} width={240} height={50} fill="#FEF3C7" stroke="#B45309" strokeWidth={1.8} />
              <text x={495} y={37} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#B45309">Absence of O2 (Yeast)</text>
              <text x={495} y={54} textAnchor="middle" fontSize={10} fill="#141413">Ethanol (2C) + CO2 + 2 ATP</text>

              <rect x={375} y={91} width={240} height={50} fill="#FEE2E2" stroke="#D9381E" strokeWidth={1.8} />
              <text x={495} y={112} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#D9381E">Lack of O2 (Muscle Cells)</text>
              <text x={495} y={129} textAnchor="middle" fontSize={10} fill="#141413">Lactic Acid (3C) + Energy (Cramps)</text>

              <rect x={375} y={166} width={240} height={50} fill="#DCFCE7" stroke="#047857" strokeWidth={1.8} />
              <text x={495} y={187} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#047857">Presence of O2 (Mitochondria)</text>
              <text x={495} y={204} textAnchor="middle" fontSize={10} fill="#141413">CO2 + H2O + 38 ATP (High Energy)</text>
            </g>
          )}

          {active.id === 'ch5-heart' && (
            <g>
              <rect x={240} y={14} width={160} height={44} fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={2} />
              <text x={320} y={40} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#1D4ED8">Lungs (Gas Exchange)</text>

              <rect x={165} y={86} width={145} height={70} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={2} />
              <text x={237} y={114} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#1D4ED8">Right Heart (RA→RV)</text>
              <text x={237} y={132} textAnchor="middle" fontSize={10} fill="#141413">Deoxygenated Blood</text>

              <rect x={330} y={86} width={145} height={70} fill="#FEE2E2" stroke="#D9381E" strokeWidth={2} />
              <text x={402} y={114} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#D9381E">Left Heart (LA→LV)</text>
              <text x={402} y={132} textAnchor="middle" fontSize={10} fill="#141413">Oxygenated Blood</text>

              <rect x={220} y={184} width={200} height={42} fill="#FAF9F6" stroke="#141413" strokeWidth={2} />
              <text x={320} y={209} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">Body Organs (Tissues)</text>

              <path d="M 237 86 L 265 58" stroke="#1D4ED8" strokeWidth={2.5} />
              <text x={175} y={74} fontSize={9.5} fill="#1D4ED8">Pulmonary Artery ↑</text>
              <path d="M 375 58 L 402 86" stroke="#D9381E" strokeWidth={2.5} />
              <text x={410} y={74} fontSize={9.5} fill="#D9381E">↓ Pulmonary Vein</text>
              <path d="M 402 156 L 375 184" stroke="#D9381E" strokeWidth={2.5} />
              <text x={412} y={175} fontSize={9.5} fill="#D9381E">↓ Aorta (Body)</text>
              <path d="M 265 184 L 237 156" stroke="#1D4ED8" strokeWidth={2.5} />
              <text x={148} y={175} fontSize={9.5} fill="#1D4ED8">Vena Cava ↑</text>
            </g>
          )}

          {active.id === 'ch5-nephron' && (
            <g>
              {[
                { x: 30, y: 80, w: 130, t: '1. Glomerulus', s: 'High-pressure blood tuft', c: '#D9381E' },
                { x: 185, y: 80, w: 130, t: '2. Bowman Capsule', s: 'Ultrafiltration cup', c: '#B45309' },
                { x: 340, y: 80, w: 135, t: '3. Renal Tubule', s: 'Reabsorbs glucose, water', c: '#1D4ED8' },
                { x: 495, y: 80, w: 120, t: '4. Collecting Duct', s: 'Urea urine → Ureter', c: '#047857' },
              ].map((b, i) => (
                <g key={b.t}>
                  <rect x={b.x} y={b.y} width={b.w} height={74} fill="#FAF9F6" stroke={b.c} strokeWidth={2} />
                  <text x={b.x + b.w / 2} y={b.y + 30} textAnchor="middle" fontSize={11} fontWeight="bold" fill={b.c}>{b.t}</text>
                  <text x={b.x + b.w / 2} y={b.y + 49} textAnchor="middle" fontSize={9.5} fill="#141413">{b.s}</text>
                  {i < 3 && <line x1={b.x + b.w} y1={117} x2={b.x + b.w + 25} y2={117} stroke="#141413" strokeWidth={2} />}
                </g>
              ))}
            </g>
          )}

          {active.id === 'ch5-lungs' && (
            <g>
              <rect x={250} y={16} width={140} height={36} fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={2} />
              <text x={320} y={38} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#1D4ED8">Trachea (Cartilage Rings)</text>
              <line x1={320} y1={52} x2={210} y2={92} stroke="#141413" strokeWidth={2.5} />
              <line x1={320} y1={52} x2={430} y2={92} stroke="#141413" strokeWidth={2.5} />
              <ellipse cx={190} cy={140} rx={78} ry={58} fill="#FEE2E2" stroke="#D9381E" strokeWidth={2} />
              <text x={190} y={136} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#D9381E">Left Lung</text>
              <text x={190} y={154} textAnchor="middle" fontSize={9.5} fill="#141413">Bronchioles → Alveoli</text>
              <ellipse cx={450} cy={140} rx={78} ry={58} fill="#FEE2E2" stroke="#D9381E" strokeWidth={2} />
              <text x={450} y={136} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#D9381E">Right Lung</text>
              <text x={450} y={154} textAnchor="middle" fontSize={9.5} fill="#141413">O2 in ↔ CO2 out</text>
              <path d="M 110 214 Q 320 194 530 214" fill="none" stroke="#047857" strokeWidth={3} />
              <text x={320} y={228} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#047857">Diaphragm (Flattens on Inhalation)</text>
            </g>
          )}

          {active.id === 'ch5-photosynthesis' && (
            <g>
              <rect x={80} y={36} width={480} height={160} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
              <text x={320} y={64} textAnchor="middle" fontSize={13} fontWeight="bold" fill="#047857">Chloroplast (Mesophyll Cell)</text>
              <ellipse cx={230} cy={126} rx={36} ry={18} fill="#10B981" stroke="#141413" strokeWidth={1.5} />
              <text x={230} y={130} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#FFFFFF">Guard Cell</text>
              <ellipse cx={410} cy={126} rx={36} ry={18} fill="#10B981" stroke="#141413" strokeWidth={1.5} />
              <text x={410} y={130} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#FFFFFF">Guard Cell</text>
              <rect x={282} y={114} width={76} height={24} rx={12} fill="#FFFFFF" stroke="#141413" strokeWidth={1.5} />
              <text x={320} y={130} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#141413">Stomatal Pore</text>
              <text x={320} y={176} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
                6CO2 + 12H2O —(Sunlight + Chlorophyll)→ C6H12O6 + 6O2 + 6H2O
              </text>
            </g>
          )}

          {!['ch5-digestive', 'ch5-respiration', 'ch5-heart', 'ch5-nephron', 'ch5-lungs', 'ch5-photosynthesis'].includes(active.id) && (
            <g>
              <rect x={40} y={56} width={560} height={128} fill="#FAF9F6" stroke={accent} strokeWidth={2} />
              <text x={320} y={102} textAnchor="middle" fontSize={14} fontWeight="bold" fill={accent}>
                {active.title}
              </text>
              <text x={320} y={132} textAnchor="middle" fontSize={11.5} fill="#141413">
                {active.keyTakeaway}
              </text>
              <text x={320} y={162} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">
                Reference: {active.ncertRef}
              </text>
            </g>
          )}
        </svg>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#575651]">
        <strong className="text-[#141413]">Key Exam Takeaway: </strong>
        {active.keyTakeaway}
      </p>
    </div>
  );
}
