import { useEffect, useRef } from 'react';
import { animate, createScope } from 'animejs';

interface ChapterLessonAnimationProps {
  chapterId: number;
  segmentIdx: number;
  isPlaying: boolean;
  accent: string;
  reducedMotion: boolean;
}

export function ChapterLessonAnimation({
  chapterId,
  segmentIdx,
  isPlaying,
  accent,
  reducedMotion,
}: ChapterLessonAnimationProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const seg = Math.max(0, Math.min(2, segmentIdx));

  useEffect(() => {
    const root = svgRef.current;
    if (!root || reducedMotion) return;

    const scope = createScope({ root }).add(() => {
      const floaters = root.querySelectorAll('.anim-rise');
      if (floaters.length > 0) {
        animate(floaters, {
          translateY: [6, -14],
          opacity: [0.9, 0.15],
          duration: isPlaying ? 1100 : 1900,
          loop: true,
          delay: (_el, i) => (i ?? 0) * 180,
          ease: 'outQuad',
        });
      }

      const travellers = root.querySelectorAll('.anim-travel');
      if (travellers.length > 0) {
        animate(travellers, {
          translateX: [-24, 24],
          opacity: [0.2, 1, 0.2],
          duration: isPlaying ? 1050 : 1850,
          loop: true,
          delay: (_el, i) => (i ?? 0) * 160,
          ease: 'inOutSine',
        });
      }

      const pulses = root.querySelectorAll('.anim-glow');
      if (pulses.length > 0) {
        animate(pulses, {
          scale: [0.94, 1.07, 0.94],
          opacity: [0.75, 1, 0.75],
          duration: isPlaying ? 1000 : 1800,
          loop: true,
          delay: (_el, i) => (i ?? 0) * 140,
          ease: 'inOutQuad',
        });
      }
    });

    return () => scope.revert();
  }, [chapterId, seg, isPlaying, reducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 560 220"
      className="mt-2 h-[72%] w-full select-none"
      aria-label={`Chapter ${chapterId} interactive concept animation`}
    >
      {/* CH 1: Chemical Reactions & Equations */}
      {chapterId === 1 && seg === 0 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            Combination: Magnesium Ribbon Burns in Oxygen → White MgO Ash
          </text>
          <rect x={90} y={96} width={110} height={14} fill="#94A3B8" stroke="#141413" strokeWidth={1.5} />
          <text x={145} y={130} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">Mg Ribbon</text>
          <circle cx={215} cy={103} r={18} fill="#FEF08A" stroke="#F59E0B" strokeWidth={2} className="anim-glow svg-origin-center" />
          <text x={215} y={76} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#B45309">Dazzling Flame</text>
          <path d="M 255 103 L 325 103" stroke={accent} strokeWidth={2.5} />
          <polygon points="335,103 323,97 323,109" fill={accent} />
          <path d="M 355 110 Q 415 155 475 110 Z" fill="#FFFFFF" stroke="#141413" strokeWidth={2} />
          <circle cx={400} cy={118} r={4} fill="#CBD5E1" className="anim-rise svg-origin-center" />
          <circle cx={425} cy={122} r={4} fill="#94A3B8" className="anim-rise svg-origin-center" />
          <text x={415} y={154} textAnchor="middle" fontSize={11} fontFamily="monospace" fontWeight="bold" fill="#141413">
            White MgO(s) Powder
          </text>
        </g>
      )}
      {chapterId === 1 && seg === 1 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            Thermal Decomposition: Green FeSO4 → Brown Fe2O3 + SO2 / SO3 Gas
          </text>
          <rect x={120} y={66} width={100} height={84} fill="#DCFCE7" stroke="#141413" strokeWidth={2} />
          <text x={170} y={112} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#047857">FeSO4·7H2O</text>
          <text x={170} y={128} textAnchor="middle" fontSize={10} fill="#047857">(Pale Green)</text>
          <polygon points="170,158 158,180 182,180" fill="#F97316" className="anim-glow svg-origin-center" />
          <text x={170} y={196} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#D9381E">Heat (Δ)</text>
          <path d="M 240 108 L 315 108" stroke={accent} strokeWidth={2.5} />
          <polygon points="325,108 313,102 313,114" fill={accent} />
          <rect x={345} y={66} width={105} height={84} fill="#FFEDD5" stroke="#141413" strokeWidth={2} />
          <text x={397} y={112} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#9A3412">Fe2O3(s)</text>
          <text x={397} y={128} textAnchor="middle" fontSize={10} fill="#9A3412">(Reddish-Brown)</text>
          <circle cx={380} cy={56} r={5} fill="#64748B" className="anim-rise svg-origin-center" />
          <circle cx={414} cy={54} r={5} fill="#64748B" className="anim-rise svg-origin-center" />
          <text x={397} y={40} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#575651">SO2 + SO3 ↑</text>
        </g>
      )}
      {chapterId === 1 && seg === 2 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            Redox Reaction: CuO is Reduced to Cu, while H2 is Oxidised to H2O
          </text>
          <rect x={95} y={76} width={115} height={70} fill="#1E293B" stroke="#141413" strokeWidth={2} />
          <text x={152} y={110} textAnchor="middle" fontSize={12} fontFamily="monospace" fill="#FFFFFF">CuO (Black)</text>
          <text x={152} y={126} textAnchor="middle" fontSize={10} fill="#CBD5E1">Loses O (Reduced)</text>
          <circle cx={280} cy={110} r={14} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={2} className="anim-travel svg-origin-center" />
          <text x={280} y={114} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#1D4ED8">H2</text>
          <text x={280} y={84} textAnchor="middle" fontSize={10} fill="#1D4ED8">Gains O (Oxidised)</text>
          <rect x={350} y={76} width={120} height={70} fill="#FED7AA" stroke="#141413" strokeWidth={2} />
          <text x={410} y={110} textAnchor="middle" fontSize={12} fontFamily="monospace" fill="#9A3412">Cu (Brown)</text>
          <text x={410} y={126} textAnchor="middle" fontSize={10} fill="#1D4ED8">+ H2O Steam</text>
        </g>
      )}

      {/* CH 2: Acids, Bases & Salts */}
      {chapterId === 2 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Acidic Solution: Excess H+ Ions Turn Blue Litmus Red'
              : seg === 1
                ? 'Basic Solution: Excess OH- Ions Turn Red Litmus Blue'
                : 'Neutralisation: H+(aq) + OH-(aq) → H2O(l) at pH 7.0'}
          </text>
          {[
            { p: '1', c: '#DC2626' },
            { p: '4', c: '#EA580C' },
            { p: '7', c: '#16A34A' },
            { p: '10', c: '#0284C7' },
            { p: '14', c: '#4338CA' },
          ].map((b, i) => (
            <g key={b.p}>
              <rect x={125 + i * 64} y={144} width={54} height={26} fill={b.c} stroke="#141413" strokeWidth={1.5} />
              <text x={152 + i * 64} y={161} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#FFFFFF">
                pH {b.p}
              </text>
            </g>
          ))}
          <polygon
            points={
              seg === 0
                ? '152,138 145,126 159,126'
                : seg === 1
                  ? '408,138 401,126 415,126'
                  : '280,138 273,126 287,126'
            }
            fill="#141413"
          />
          <circle cx={195} cy={78} r={22} fill="#FEE2E2" stroke="#DC2626" strokeWidth={2} className="anim-glow svg-origin-center" />
          <text x={195} y={82} textAnchor="middle" fontSize={12} fontWeight="bold" fontFamily="monospace" fill="#DC2626">H+</text>
          <text x={280} y={83} textAnchor="middle" fontSize={16} fontFamily="monospace" fill="#141413">
            {seg === 2 ? '⇌' : '+'}
          </text>
          <circle cx={365} cy={78} r={22} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={2} className="anim-glow svg-origin-center" />
          <text x={365} y={82} textAnchor="middle" fontSize={12} fontWeight="bold" fontFamily="monospace" fill="#1D4ED8">OH-</text>
        </g>
      )}

      {/* CH 3: Metals & Non-metals */}
      {chapterId === 3 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Reactivity Series: More Reactive Zn Displaces Cu from CuSO4'
              : seg === 1
                ? 'Ionic Bonding: Metal (Na) Transfers 1 Valence Electron to Non-Metal (Cl)'
                : 'Metallurgy: Roasting Sulphide Ores & Reduction with Carbon'}
          </text>
          <circle cx={165} cy={108} r={34} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={2} />
          <text x={165} y={106} textAnchor="middle" fontSize={13} fontWeight="bold" fontFamily="monospace" fill="#1D4ED8">
            {seg === 0 ? 'Zn' : seg === 1 ? 'Na+' : 'ZnS'}
          </text>
          <text x={165} y={122} textAnchor="middle" fontSize={9} fontFamily="monospace" fill="#575651">
            {seg === 0 ? 'More Reactive' : seg === 1 ? '2, 8 (Cation)' : '+ O2 Roast'}
          </text>
          <circle cx={280} cy={108} r={9} fill="#D9381E" className="anim-travel svg-origin-center" />
          <text x={280} y={86} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="#D9381E">
            {seg === 1 ? 'e- transfer →' : '→'}
          </text>
          <circle cx={395} cy={108} r={34} fill="#DCFCE7" stroke="#047857" strokeWidth={2} />
          <text x={395} y={106} textAnchor="middle" fontSize={13} fontWeight="bold" fontFamily="monospace" fill="#047857">
            {seg === 0 ? 'Cu' : seg === 1 ? 'Cl-' : 'Zn + CO'}
          </text>
          <text x={395} y={122} textAnchor="middle" fontSize={9} fontFamily="monospace" fill="#575651">
            {seg === 0 ? 'Displaced' : seg === 1 ? '2, 8, 8 (Anion)' : 'Pure Metal'}
          </text>
        </g>
      )}

      {/* CH 4: Carbon & its Compounds */}
      {chapterId === 4 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Catenation: Carbon Forms Strong Single, Double & Triple Covalent Chains'
              : seg === 1
                ? 'Unsaturated C=C Alkenes Undergo Addition & Decolourise Bromine Water'
                : 'Soap Micelle: Hydrophobic Tails Trap Oil Inside, Ionic Heads Face Water'}
          </text>
          {seg < 2 ? (
            [145, 235, 325, 415].map((cx, i) => (
              <g key={cx}>
                {i < 3 && (
                  <g>
                    <line x1={cx + 20} y1={108} x2={cx + 70} y2={108} stroke="#141413" strokeWidth={2.5} />
                    {seg === 1 && i === 1 && (
                      <line x1={cx + 20} y1={116} x2={cx + 70} y2={116} stroke={accent} strokeWidth={2.5} />
                    )}
                  </g>
                )}
                <circle cx={cx} cy={112} r={19} fill="#FFFFFF" stroke={accent} strokeWidth={2.2} className="anim-glow svg-origin-center" />
                <text x={cx} y={117} textAnchor="middle" fontSize={13} fontWeight="bold" fontFamily="monospace" fill="#141413">C</text>
              </g>
            ))
          ) : (
            <g>
              <circle cx={280} cy={114} r={22} fill="#F59E0B" stroke="#141413" strokeWidth={2} className="anim-glow svg-origin-center" />
              <text x={280} y={118} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#141413">Oil Drop</text>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 280 + Math.cos(rad) * 26;
                const y1 = 114 + Math.sin(rad) * 26;
                const x2 = 280 + Math.cos(rad) * 58;
                const y2 = 114 + Math.sin(rad) * 58;
                return (
                  <g key={deg}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#141413" strokeWidth={1.6} />
                    <circle cx={x2} cy={y2} r={6} fill="#1D4ED8" />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      )}

      {/* CH 5: Life Processes */}
      {chapterId === 5 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Autotrophic Nutrition: Sunlight + CO2 + H2O → Glucose + O2'
              : seg === 1
                ? 'Double Circulation: Oxygenated (Red) & Deoxygenated (Blue) Separation'
                : 'Nephron Excretion: Ultrafiltration & Selective Reabsorption'}
          </text>
          <rect x={95} y={70} width={115} height={74} fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={2} />
          <text x={152} y={104} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#1D4ED8">
            {seg === 0 ? 'Stomata (CO2)' : seg === 1 ? 'Lungs (O2 In)' : 'Glomerulus'}
          </text>
          <text x={152} y={122} textAnchor="middle" fontSize={10} fill="#575651">
            {seg === 0 ? '+ Water (Xylem)' : seg === 1 ? 'Pulmonary Vein' : 'Filters Blood'}
          </text>
          <path d="M 210 92 L 350 92" stroke="#D9381E" strokeWidth={2.5} />
          <path d="M 350 124 L 210 124" stroke="#1D4ED8" strokeWidth={2.5} />
          <circle cx={280} cy={92} r={6} fill="#D9381E" className="anim-travel svg-origin-center" />
          <circle cx={280} cy={124} r={6} fill="#1D4ED8" className="anim-travel svg-origin-center" />
          <rect x={350} y={70} width={115} height={74} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
          <text x={407} y={104} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#047857">
            {seg === 0 ? 'Chloroplast' : seg === 1 ? 'Body Tissues' : 'Collecting Duct'}
          </text>
          <text x={407} y={122} textAnchor="middle" fontSize={10} fill="#575651">
            {seg === 0 ? 'Glucose + O2 ↑' : seg === 1 ? 'ATP Respiration' : 'Urea Removed'}
          </text>
        </g>
      )}

      {/* CH 6: Control & Coordination */}
      {chapterId === 6 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Reflex Arc: Stimulus → Sensory Neuron → Spinal Cord → Motor Response'
              : seg === 1
                ? 'Brain Regions: Forebrain (Thinking), Cerebellum (Balance), Medulla (Involuntary)'
                : 'Phototropism: Auxin Accumulates on Shaded Side → Stem Bends Toward Light'}
          </text>
          {[
            { x: 110, label: seg === 2 ? 'Sunlight' : 'Receptor', c: '#047857' },
            { x: 280, label: seg === 2 ? 'Auxin Shift' : 'Spinal Cord', c: '#1D4ED8' },
            { x: 450, label: seg === 2 ? 'Stem Bends' : 'Muscle', c: '#D9381E' },
          ].map((n, i) => (
            <g key={n.label}>
              <rect x={n.x - 48} y={84} width={96} height={50} fill="#FFFFFF" stroke={n.c} strokeWidth={2} className="anim-glow svg-origin-center" />
              <text x={n.x} y={113} textAnchor="middle" fontSize={11} fontWeight="bold" fill={n.c}>{n.label}</text>
              {i < 2 && <line x1={n.x + 48} y1={109} x2={n.x + 122} y2={109} stroke="#141413" strokeWidth={2} />}
            </g>
          ))}
          <circle cx={195} cy={109} r={6} fill="#F59E0B" className="anim-travel svg-origin-center" />
          <circle cx={365} cy={109} r={6} fill="#D9381E" className="anim-travel svg-origin-center" />
        </g>
      )}

      {/* CH 7: How do Organisms Reproduce? */}
      {chapterId === 7 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Asexual Fission & Budding: Parent Cell Divides into Identical Daughter Cells'
              : seg === 1
                ? 'Floral Fertilisation: Pollen Tube Carries Male Gamete Down Style to Ovule'
                : 'Reproductive Health: Gamete Fusion, Placenta Nutrition & Contraception'}
          </text>
          <circle cx={165} cy={112} r={32} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
          <circle cx={165} cy={112} r={9} fill="#047857" />
          <path d="M 218 112 L 292 112" stroke={accent} strokeWidth={2.4} />
          <polygon points="302,112 290,106 290,118" fill={accent} />
          <circle cx={356} cy={90} r={23} fill="#DCFCE7" stroke="#047857" strokeWidth={2} className="anim-glow svg-origin-center" />
          <circle cx={356} cy={90} r={6} fill="#047857" />
          <circle cx={412} cy={132} r={23} fill="#DCFCE7" stroke="#047857" strokeWidth={2} className="anim-glow svg-origin-center" />
          <circle cx={412} cy={132} r={6} fill="#047857" />
        </g>
      )}

      {/* CH 8: Heredity */}
      {chapterId === 8 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Mendel F1 Cross: Pure Tall (TT) × Pure Dwarf (tt) → 100% Tall (Tt)'
              : seg === 1
                ? 'F2 Generation: Tt × Tt Produces 3 Tall : 1 Dwarf Phenotypic Ratio'
                : 'Sex Determination: XX (Mother) × XY (Father) → 50% Girl : 50% Boy'}
          </text>
          <rect x={115} y={76} width={76} height={70} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
          <text x={153} y={116} textAnchor="middle" fontSize={17} fontWeight="bold" fontFamily="monospace" fill="#047857">
            {seg === 2 ? 'XX' : seg === 1 ? 'Tt' : 'TT'}
          </text>
          <rect x={369} y={76} width={76} height={70} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
          <text x={407} y={116} textAnchor="middle" fontSize={17} fontWeight="bold" fontFamily="monospace" fill="#B45309">
            {seg === 2 ? 'XY' : seg === 1 ? 'Tt' : 'tt'}
          </text>
          <line x1={191} y1={111} x2={242} y2={111} stroke="#141413" strokeWidth={2} />
          <line x1={369} y1={111} x2={318} y2={111} stroke="#141413" strokeWidth={2} />
          <circle cx={280} cy={111} r={34} fill="#FFFFFF" stroke={accent} strokeWidth={2.5} className="anim-glow svg-origin-center" />
          <text x={280} y={108} textAnchor="middle" fontSize={15} fontWeight="bold" fontFamily="monospace" fill={accent}>
            {seg === 2 ? 'XX / XY' : seg === 1 ? '3 : 1' : 'Tt'}
          </text>
          <text x={280} y={126} textAnchor="middle" fontSize={9} fontFamily="monospace" fill="#575651">
            {seg === 2 ? '50% / 50%' : seg === 1 ? 'Tall : Dwarf' : 'All F1 Tall'}
          </text>
        </g>
      )}

      {/* CH 9: Light - Reflection & Refraction */}
      {chapterId === 9 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Concave Mirror: Parallel Rays Reflect & Converge at Principal Focus (F)'
              : seg === 1
                ? 'Convex Lens: Refracted Rays Converge at F2 (Real Inverted Image)'
                : 'Snell’s Law: Light Bends Toward Normal in Denser Medium (n = c/v)'}
          </text>
          <line x1={60} y1={114} x2={500} y2={114} stroke="#575651" strokeWidth={1.5} strokeDasharray="4 4" />
          <ellipse cx={280} cy={114} rx={13} ry={64} fill="#DBEAFE" fillOpacity={0.65} stroke="#1D4ED8" strokeWidth={2} />
          <line x1={90} y1={76} x2={280} y2={76} stroke="#D9381E" strokeWidth={2.2} />
          <line x1={280} y1={76} x2={415} y2={134} stroke="#D9381E" strokeWidth={2.2} />
          <line x1={90} y1={152} x2={280} y2={152} stroke="#D9381E" strokeWidth={2.2} />
          <line x1={280} y1={152} x2={415} y2={94} stroke="#D9381E" strokeWidth={2.2} />
          <circle cx={368} cy={114} r={6} fill="#D9381E" className="anim-glow svg-origin-center" />
          <text x={368} y={136} textAnchor="middle" fontSize={11} fontWeight="bold" fontFamily="monospace" fill="#D9381E">F</text>
          <circle cx={190} cy={76} r={4} fill="#F59E0B" className="anim-travel svg-origin-center" />
        </g>
      )}

      {/* CH 10: Human Eye & Colourful World */}
      {chapterId === 10 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Eye Accommodation: Ciliary Muscles Adjust Focal Length onto Retina'
              : seg === 1
                ? 'Myopia Correction: Concave Lens Diverges Rays Back onto Retina'
                : 'Prism Dispersion: Violet Bends Most, Red Bends Least (VIBGYOR)'}
          </text>
          <polygon points="240,56 175,162 305,162" fill="#EFF6FF" stroke="#141413" strokeWidth={2.2} />
          <line x1={75} y1={118} x2={208} y2={110} stroke="#141413" strokeWidth={3} />
          {[
            { y: 82, c: '#DC2626', label: 'Red' },
            { y: 102, c: '#F59E0B', label: '' },
            { y: 120, c: '#16A34A', label: '' },
            { y: 138, c: '#1D4ED8', label: '' },
            { y: 156, c: '#7C3AED', label: 'Violet' },
          ].map((ray) => (
            <g key={ray.c}>
              <line x1={276} y1={118} x2={440} y2={ray.y} stroke={ray.c} strokeWidth={2.4} />
              {ray.label && (
                <text x={450} y={ray.y + 4} fontSize={10} fontWeight="bold" fill={ray.c}>
                  {ray.label}
                </text>
              )}
              <circle cx={360} cy={(118 + ray.y) / 2} r={3.5} fill={ray.c} className="anim-travel svg-origin-center" />
            </g>
          ))}
        </g>
      )}

      {/* CH 11: Electricity */}
      {chapterId === 11 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Ohm’s Law (V = IR): Current I Flows Proportional to Potential Difference V'
              : seg === 1
                ? 'Series (Rs = R1 + R2) vs Parallel (1/Rp = 1/R1 + 1/R2) Circuits'
                : 'Joule Heating (H = I²Rt): High Resistance Wire Glows & Emits Heat'}
          </text>
          <rect x={115} y={62} width={330} height={96} fill="none" stroke="#141413" strokeWidth={2.5} />
          <rect
            x={230}
            y={48}
            width={100}
            height={28}
            fill={seg === 2 ? '#FCA5A5' : '#FEE2E2'}
            stroke="#141413"
            strokeWidth={2}
            className={seg === 2 ? 'anim-glow svg-origin-center' : undefined}
          />
          <text x={280} y={66} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
            {seg === 2 ? 'H = I²Rt' : 'R = V / I'}
          </text>
          <circle cx={170} cy={62} r={5} fill="#D9381E" className="anim-travel svg-origin-center" />
          <circle cx={390} cy={62} r={5} fill="#D9381E" className="anim-travel svg-origin-center" />
          <circle cx={280} cy={158} r={5} fill="#1D4ED8" className="anim-travel svg-origin-center" />
        </g>
      )}

      {/* CH 12: Magnetic Effects of Electric Current */}
      {chapterId === 12 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? 'Magnetic Field Lines: Emerge from North (N) and Enter South (S) Pole'
              : seg === 1
                ? 'Solenoid: Current-Carrying Coil Acts Like a Uniform Bar Magnet'
                : 'Domestic Wiring: Live (Red 220V), Neutral (Black 0V) & Earth (Green)'}
          </text>
          <rect x={210} y={96} width={140} height={32} fill="#FEE2E2" stroke="#141413" strokeWidth={2} />
          <text x={245} y={116} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#D9381E">N</text>
          <text x={315} y={116} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#1D4ED8">S</text>
          <ellipse cx={280} cy={112} rx={128} ry={54} fill="none" stroke={accent} strokeWidth={1.6} strokeDasharray="5 4" className="anim-glow svg-origin-center" />
          <ellipse cx={280} cy={112} rx={96} ry={36} fill="none" stroke="#1D4ED8" strokeWidth={1.4} strokeDasharray="4 4" className="anim-glow svg-origin-center" />
        </g>
      )}

      {/* CH 13: Our Environment */}
      {chapterId === 13 && (
        <g>
          <text x={280} y={24} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#141413">
            {seg === 0
              ? '10% Energy Law: Only 10% Transfers Up Each Trophic Level (90% Lost as Heat)'
              : seg === 1
                ? 'Biological Magnification: Non-Biodegradable DDT Concentrates Upwards'
                : 'Ozone Shield (O3): Absorbs Harmful Solar UV Radiation'}
          </text>
          {[
            { w: 112, y: 50, label: seg === 1 ? 'T4: 25 ppm DDT' : 'T4: 10 J', c: '#D9381E' },
            { w: 174, y: 80, label: seg === 1 ? 'T3: 0.5 ppm' : 'T3: 100 J', c: '#B45309' },
            { w: 242, y: 110, label: seg === 1 ? 'T2: 0.04 ppm' : 'T2: 1,000 J', c: '#1D4ED8' },
            { w: 316, y: 140, label: seg === 1 ? 'T1: 0.003 ppm' : 'T1 Producers: 10,000 J', c: '#047857' },
          ].map((tier) => (
            <g key={tier.label} className="anim-glow svg-origin-center">
              <rect
                x={280 - tier.w / 2}
                y={tier.y}
                width={tier.w}
                height={24}
                fill={tier.c}
                fillOpacity={0.14}
                stroke={tier.c}
                strokeWidth={1.8}
              />
              <text x={280} y={tier.y + 16} textAnchor="middle" fontSize={11} fontFamily="monospace" fontWeight="bold" fill="#141413">
                {tier.label}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
