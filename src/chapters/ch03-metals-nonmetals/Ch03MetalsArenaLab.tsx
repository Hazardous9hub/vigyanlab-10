import { useState } from 'react';
import { CheckCircle2, Flame, Layers, Zap } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';

interface Ch03MetalsArenaLabProps {
  onComplete: (score: number) => void;
}

type ArenaModule = 'ionic' | 'refining' | 'thermit';

export default function Ch03MetalsArenaLab({ onComplete }: Ch03MetalsArenaLabProps) {
  const [module, setModule] = useState<ArenaModule>('ionic');
  const [transferred, setTransferred] = useState(false);
  const [voltageOn, setVoltageOn] = useState(false);
  const [thermitIgnited, setThermitIgnited] = useState(false);
  const [done, setDone] = useState<Record<ArenaModule, boolean>>({
    ionic: false,
    refining: false,
    thermit: false,
  });

  const markDone = (m: ArenaModule) => {
    setDone((prev) => {
      const next = { ...prev, [m]: true };
      const count = Object.values(next).filter(Boolean).length;
      onComplete(Math.min(100, count * 35));
      return next;
    });
  };

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'ionic', label: 'NaCl Ionic Electron Transfer', icon: Layers },
              { id: 'refining', label: 'Electrolytic Cu Refining', icon: Zap },
              { id: 'thermit', label: 'Thermit Railway Welding', icon: Flame },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = module === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setModule(t.id)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'border-[#141413] bg-[#1D4ED8] text-white'
                    : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                {done[t.id] && <CheckCircle2 className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {module === 'ionic' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="drafting-grid border border-[#141413] p-4 lg:col-span-7">
            <svg viewBox="0 0 540 210" className="h-auto w-full select-none">
              <circle cx={145} cy={105} r={54} fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={2} />
              <text x={145} y={98} textAnchor="middle" fontSize={14} fontWeight="bold" fill="#1D4ED8">
                {transferred ? 'Na+ (2, 8)' : 'Na (2, 8, 1)'}
              </text>
              <text x={145} y={118} textAnchor="middle" fontSize={10} fill="#575651">
                {transferred ? 'Stable Octet Cation' : '1 valence e-'}
              </text>

              <circle cx={395} cy={105} r={54} fill="#ECFDF5" stroke="#047857" strokeWidth={2} />
              <text x={395} y={98} textAnchor="middle" fontSize={14} fontWeight="bold" fill="#047857">
                {transferred ? 'Cl- (2, 8, 8)' : 'Cl (2, 8, 7)'}
              </text>
              <text x={395} y={118} textAnchor="middle" fontSize={10} fill="#575651">
                {transferred ? 'Stable Octet Anion' : 'Needs 1 e-'}
              </text>

              <path d="M 206 90 Q 270 42 334 90" fill="none" stroke="#D9381E" strokeWidth={2.2} strokeDasharray="5 4" />
              <circle cx={transferred ? 334 : 206} cy={90} r={8} fill="#D9381E" />
              <text x={270} y={54} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#D9381E">
                {transferred ? '1e- Transferred!' : '1e- Ready'}
              </text>
            </svg>
          </div>
          <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">Ionic Compound Formation</div>
              <p className="mt-1 text-xs leading-relaxed text-[#575651]">
                Sodium transfers its 1 outer shell electron to Chlorine, creating strong electrostatic attraction in a solid NaCl lattice (high melting point, conducts only when molten or aqueous).
              </p>
              <div className="mt-3 border border-[#E5E3DC] bg-white p-2.5">
                <KatexFormula latex={String.raw`\text{Na} \rightarrow \text{Na}^+ + e^-, \qquad \text{Cl} + e^- \rightarrow \text{Cl}^-`} displayMode />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTransferred((t) => !t);
                markDone('ionic');
              }}
              className="border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white"
            >
              {transferred ? 'Reset Neutral Atoms' : 'Transfer Valence Electron (+35 XP)'}
            </button>
          </div>
        </div>
      )}

      {module === 'refining' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="drafting-grid border border-[#141413] p-4 lg:col-span-7">
            <svg viewBox="0 0 540 210" className="h-auto w-full select-none">
              <rect x={110} y={48} width={320} height={135} fill="#DBEAFE" fillOpacity={0.7} stroke="#141413" strokeWidth={2} />
              <rect x={155} y={32} width={36} height={110} fill="#B45309" stroke="#141413" strokeWidth={2} />
              <text x={173} y={24} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#B45309">Anode (+ Impure Cu)</text>
              <rect x={349} y={32} width={voltageOn ? 24 : 12} height={110} fill="#EA580C" stroke="#141413" strokeWidth={2} />
              <text x={360} y={24} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#EA580C">Cathode (- Pure Cu)</text>
              <text x={270} y={110} textAnchor="middle" fontSize={12} fontFamily="monospace" fill="#1D4ED8">
                {voltageOn ? 'Cu2+ →→→ Cathode' : 'Acidified CuSO4(aq)'}
              </text>
              {voltageOn && (
                <g>
                  <ellipse cx={173} cy={174} rx={30} ry={6} fill="#575651" />
                  <text x={173} y={196} textAnchor="middle" fontSize={10} fill="#141413">Anode Mud (Ag, Au)</text>
                </g>
              )}
            </svg>
          </div>
          <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">Electrolytic Copper Refining</div>
              <p className="mt-1 text-xs leading-relaxed text-[#575651]">
                On passing current, pure copper from the thick impure anode dissolves into CuSO4 solution and deposits on the thin pure cathode; insoluble Ag and Au settle as anode mud.
              </p>
              <div className="mt-3 border border-[#E5E3DC] bg-white p-2.5">
                <KatexFormula latex={String.raw`\text{Cu}^{2+}(aq) + 2e^- \rightarrow \text{Cu}(s)\;\text{(at Cathode)}`} displayMode />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setVoltageOn((v) => !v);
                markDone('refining');
              }}
              className="border border-[#141413] bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white"
            >
              {voltageOn ? 'Switch Off DC Cell' : 'Pass Current Through Cell (+35 XP)'}
            </button>
          </div>
        </div>
      )}

      {module === 'thermit' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="drafting-grid border border-[#141413] p-4 lg:col-span-7">
            <svg viewBox="0 0 540 210" className="h-auto w-full select-none">
              <polygon points="210,32 330,32 290,104 250,104" fill="#E5E3DC" stroke="#141413" strokeWidth={2} />
              <text x={270} y={66} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">Fe2O3 + 2Al</text>
              <rect x={95} y={148} width={155} height={24} fill="#64748B" stroke="#141413" strokeWidth={2} />
              <rect x={290} y={148} width={155} height={24} fill="#64748B" stroke="#141413" strokeWidth={2} />
              {thermitIgnited ? (
                <g>
                  <line x1={270} y1={104} x2={270} y2={156} stroke="#F97316" strokeWidth={6} />
                  <rect x={250} y={148} width={40} height={24} fill="#F97316" stroke="#141413" strokeWidth={1.5} />
                  <text x={270} y={194} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#D9381E">
                    Molten 2Fe(l) Welds Broken Railway Track!
                  </text>
                </g>
              ) : (
                <text x={270} y={194} textAnchor="middle" fontSize={11} fill="#575651">
                  Cracked Steel Rail Gap — Ignite Thermit Mixture Above
                </text>
              )}
            </svg>
          </div>
          <div className="flex flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#D9381E]">Exothermic Thermit Welding</div>
              <p className="mt-1 text-xs leading-relaxed text-[#575651]">
                Aluminium is more reactive than Iron and reduces Fe2O3 with intense heat, producing molten iron that joins cracked railway tracks and machine parts.
              </p>
              <div className="mt-3 border border-[#E5E3DC] bg-white p-2.5">
                <KatexFormula latex={String.raw`\text{Fe}_2\text{O}_3(s) + 2\text{Al}(s) \rightarrow 2\text{Fe}(l) + \text{Al}_2\text{O}_3(s) + \text{Heat}`} displayMode />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setThermitIgnited((t) => !t);
                markDone('thermit');
              }}
              className="border border-[#141413] bg-[#D9381E] px-3.5 py-2 text-xs font-semibold text-white"
            >
              {thermitIgnited ? 'Reset Rail Joint' : 'Ignite Thermit Reaction (+35 XP)'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
