import { useEffect, useRef, useState } from 'react';
import { animate, createScope } from 'animejs';
import { CheckCircle2, Flame, Zap } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Ch11OhmCircuitLabProps {
  onComplete: (score: number) => void;
}

type CircuitTopology = 'series' | 'parallel';

export default function Ch11OhmCircuitLab({ onComplete }: Ch11OhmCircuitLabProps) {
  const [topology, setTopology] = useState<CircuitTopology>('series');
  const [voltage, setVoltage] = useState<number>(12); // V
  const [r1, setR1] = useState<number>(6); // Ohm
  const [r2, setR2] = useState<number>(6); // Ohm
  const [timeSec, setTimeSec] = useState<number>(10); // s
  const [milestones, setMilestones] = useState<{ series: boolean; parallel: boolean }>({
    series: true,
    parallel: false,
  });

  const circuitRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const rEq = topology === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const current = voltage / rEq;
  const power = voltage * current;
  const heatJoules = current * current * rEq * timeSec;

  // Animate electron/current flow pulse speed via animejs createScope
  useEffect(() => {
    const root = circuitRef.current;
    if (!root || reducedMotion) return;

    const durationMs = Math.max(350, Math.min(2600, Math.round(3200 / Math.max(0.4, current))));

    const scope = createScope({ root }).add(() => {
      const dots = root.querySelectorAll('.current-dot');
      if (dots.length > 0) {
        animate(dots, {
          opacity: [0.25, 1, 0.25],
          scale: [0.85, 1.25, 0.85],
          duration: durationMs,
          loop: true,
          delay: (_el, idx) => (idx ?? 0) * Math.round(durationMs / 4),
        });
      }
    });

    return () => scope.revert();
  }, [current, topology, reducedMotion]);

  const handleSwitchTopology = (next: CircuitTopology) => {
    setTopology(next);
    const updated = { ...milestones, [next]: true };
    setMilestones(updated);
    const count = (updated.series ? 1 : 0) + (updated.parallel ? 1 : 0);
    onComplete(count * 50);
  };

  const reqLatex =
    topology === 'series'
      ? String.raw`R_s = R_1 + R_2 = ${r1} + ${r2} = ${rEq.toFixed(2)}\;\Omega`
      : String.raw`\frac{1}{R_p} = \frac{1}{${r1}} + \frac{1}{${r2}} \implies R_p = ${rEq.toFixed(2)}\;\Omega`;

  const ohmLatex = String.raw`I = \frac{V}{R_{\text{eq}}} = \frac{${voltage}}{${rEq.toFixed(2)}} = ${current.toFixed(2)}\;\text{A}`;
  const powerHeatLatex = String.raw`P = VI = ${power.toFixed(1)}\;\text{W}, \qquad H = I^2 R_{\text{eq}} t = ${heatJoules.toFixed(0)}\;\text{J}`;

  const filamentGlow = Math.min(1, power / 120);

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Topology Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => handleSwitchTopology('series')}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
              topology === 'series'
                ? 'border-[#141413] bg-[#D9381E] text-white'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <span>Series Circuit</span>
            {milestones.series && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTopology('parallel')}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
              topology === 'parallel'
                ? 'border-[#141413] bg-[#D9381E] text-white'
                : 'border-[#E5E3DC] bg-[#FAF9F6] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <span>Parallel Circuit</span>
            {milestones.parallel && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-[#575651]">
          <Zap className="h-4 w-4 text-[#D9381E]" strokeWidth={1.5} />
          <span>Switch to Parallel to compare lower equivalent resistance</span>
        </div>
      </div>

      {/* Circuit Diagram + Live Telemetry */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          ref={circuitRef}
          className="drafting-grid flex min-w-0 flex-col justify-between border border-[#141413] p-4 lg:col-span-7"
        >
          <svg viewBox="0 0 560 240" className="h-auto w-full select-none">
            {/* Outer loop */}
            <rect
              x={70}
              y={45}
              width={420}
              height={150}
              fill="none"
              stroke="#141413"
              strokeWidth={2.5}
            />

            {/* Battery on bottom */}
            <rect x={250} y={180} width={60} height={30} fill="#FAF9F6" />
            <line x1={266} y1={178} x2={266} y2={212} stroke="#141413" strokeWidth={3} />
            <line x1={278} y1={186} x2={278} y2={204} stroke="#141413" strokeWidth={2} />
            <line x1={290} y1={178} x2={290} y2={212} stroke="#141413" strokeWidth={3} />
            <line x1={302} y1={186} x2={302} y2={204} stroke="#141413" strokeWidth={2} />
            <text
              x={280}
              y={228}
              textAnchor="middle"
              fontSize={12}
              fontFamily="monospace"
              fill="#141413"
            >
              V = {voltage} V
            </text>

            {/* Ammeter on left */}
            <circle cx={70} cy={120} r={20} fill="#FFFFFF" stroke="#141413" strokeWidth={2} />
            <text
              x={70}
              y={124}
              textAnchor="middle"
              fontSize={12}
              fontFamily="monospace"
              fontWeight="bold"
              fill="#1D4ED8"
            >
              A
            </text>

            {/* Resistors */}
            {topology === 'series' ? (
              <g>
                <rect
                  x={155}
                  y={31}
                  width={90}
                  height={28}
                  fill={`rgba(217, 56, 30, ${0.15 + filamentGlow * 0.5})`}
                  stroke="#141413"
                  strokeWidth={2}
                />
                <text x={200} y={49} textAnchor="middle" fontSize={12} fontFamily="monospace">
                  R₁ = {r1} Ω
                </text>

                <rect
                  x={315}
                  y={31}
                  width={90}
                  height={28}
                  fill={`rgba(217, 56, 30, ${0.15 + filamentGlow * 0.5})`}
                  stroke="#141413"
                  strokeWidth={2}
                />
                <text x={360} y={49} textAnchor="middle" fontSize={12} fontFamily="monospace">
                  R₂ = {r2} Ω
                </text>
              </g>
            ) : (
              <g>
                {/* Parallel Branch */}
                <line x1={170} y1={45} x2={170} y2={95} stroke="#141413" strokeWidth={2} />
                <line x1={390} y1={45} x2={390} y2={95} stroke="#141413" strokeWidth={2} />
                <line x1={170} y1={95} x2={390} y2={95} stroke="#141413" strokeWidth={2} />

                <rect
                  x={235}
                  y={31}
                  width={90}
                  height={28}
                  fill={`rgba(217, 56, 30, ${0.15 + filamentGlow * 0.5})`}
                  stroke="#141413"
                  strokeWidth={2}
                />
                <text x={280} y={49} textAnchor="middle" fontSize={12} fontFamily="monospace">
                  R₁ = {r1} Ω
                </text>

                <rect
                  x={235}
                  y={81}
                  width={90}
                  height={28}
                  fill={`rgba(217, 56, 30, ${0.15 + filamentGlow * 0.5})`}
                  stroke="#141413"
                  strokeWidth={2}
                />
                <text x={280} y={99} textAnchor="middle" fontSize={12} fontFamily="monospace">
                  R₂ = {r2} Ω
                </text>
              </g>
            )}

            {/* Animated Current Flow Nodes (always on exposed wire segments) */}
            {[
              { x: 115, y: 45 },
              { x: 445, y: 45 },
              { x: 490, y: 120 },
              { x: 165, y: 195 },
            ].map((pt, i) => (
              <circle
                key={i}
                className="current-dot svg-origin-center"
                cx={pt.x}
                cy={pt.y}
                r={5}
                fill="#D9381E"
                stroke="#141413"
                strokeWidth={1}
              />
            ))}
          </svg>

          <div className="mt-2 flex items-center justify-between border-t border-[#E5E3DC] bg-white px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#141413]">
              <Flame className="h-4 w-4 text-[#D9381E]" strokeWidth={1.5} />
              <span>Joule Heating Intensity: {power.toFixed(1)} W</span>
            </span>
            <span className="font-mono text-[#1D4ED8] tabular-nums">
              I = {current.toFixed(2)} A
            </span>
          </div>
        </div>

        {/* Sliders + KaTeX Telemetry */}
        <div className="flex min-w-0 flex-col justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>Supply Voltage (V)</span>
                <span className="font-mono tabular-nums">{voltage} V</span>
              </div>
              <input
                aria-label="Supply Voltage"
                type="range"
                min={2}
                max={24}
                step={1}
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="mt-1 w-full accent-[#D9381E]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>
                  Resistor <KatexFormula latex="R_1" />
                </span>
                <span className="font-mono tabular-nums">{r1} Ω</span>
              </div>
              <input
                aria-label="Resistor R1"
                type="range"
                min={2}
                max={20}
                step={1}
                value={r1}
                onChange={(e) => setR1(Number(e.target.value))}
                className="mt-1 w-full accent-[#141413]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>
                  Resistor <KatexFormula latex="R_2" />
                </span>
                <span className="font-mono tabular-nums">{r2} Ω</span>
              </div>
              <input
                aria-label="Resistor R2"
                type="range"
                min={2}
                max={20}
                step={1}
                value={r2}
                onChange={(e) => setR2(Number(e.target.value))}
                className="mt-1 w-full accent-[#141413]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>Duration (t) for Joule Heating</span>
                <span className="font-mono tabular-nums">{timeSec} s</span>
              </div>
              <input
                aria-label="Time duration in seconds"
                type="range"
                min={5}
                max={60}
                step={5}
                value={timeSec}
                onChange={(e) => setTimeSec(Number(e.target.value))}
                className="mt-1 w-full accent-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 border border-[#E5E3DC] bg-white p-3 text-xs">
            <div className="overflow-x-auto">
              <KatexFormula latex={reqLatex} displayMode />
            </div>
            <div className="overflow-x-auto border-t border-[#E5E3DC] pt-1">
              <KatexFormula latex={ohmLatex} displayMode />
            </div>
            <div className="overflow-x-auto border-t border-[#E5E3DC] pt-1">
              <KatexFormula latex={powerHeatLatex} displayMode />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
