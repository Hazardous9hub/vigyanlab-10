import { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Sparkles } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';

interface Ch09OpticalBenchProps {
  onComplete: (score: number) => void;
}

type MirrorType = 'concave' | 'convex';

interface OpticsTelemetry {
  u: number;
  f: number;
  v: number | null;
  m: number | null;
  nature: string;
  sizeLabel: string;
  orientation: string;
}

const SVG_WIDTH = 760;
const SVG_HEIGHT = 340;
const POLE_X = 480;
const AXIS_Y = 175;
const PX_PER_CM = 6.2;
const CANDLE_HEIGHT_PX = 58;

export default function Ch09OpticalBench({ onComplete }: Ch09OpticalBenchProps) {
  const [mirrorType, setMirrorType] = useState<MirrorType>('concave');
  const [focalMag, setFocalMag] = useState<number>(15); // cm
  const [objectDistMag, setObjectDistMag] = useState<number>(36); // |u| in cm
  const [challengesHit, setChallengesHit] = useState<Record<string, boolean>>({});
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const telemetry = useMemo<OpticsTelemetry>(() => {
    const u = -objectDistMag;
    const f = mirrorType === 'concave' ? -focalMag : focalMag;
    const denom = u - f;

    if (Math.abs(denom) < 0.25) {
      return {
        u,
        f,
        v: null,
        m: null,
        nature: 'At Infinity (Parallel reflected rays)',
        sizeLabel: 'Highly enlarged',
        orientation: 'Real & Inverted',
      };
    }

    const v = (u * f) / denom;
    const m = -v / u;
    const absM = Math.abs(m);
    const isVirtual = v > 0;
    const sizeLabel =
      Math.abs(absM - 1) < 0.08
        ? 'Same size (|m| ≈ 1)'
        : absM > 1
          ? `Magnified (${absM.toFixed(2)}×)`
          : `Diminished (${absM.toFixed(2)}×)`;

    return {
      u,
      f,
      v,
      m,
      nature: isVirtual ? 'Virtual (behind mirror)' : 'Real (in front of mirror)',
      sizeLabel,
      orientation: m > 0 ? 'Erect' : 'Inverted',
    };
  }, [mirrorType, focalMag, objectDistMag]);

  // Evaluate discovery milestones directly when optical parameters change
  const evaluateChallenges = (nextMirror: MirrorType, nextFocal: number, nextDist: number) => {
    const next = { ...challengesHit };
    let changed = false;

    if (nextMirror === 'concave' && Math.abs(nextDist - 2 * nextFocal) <= 1.5 && !next.sameSize) {
      next.sameSize = true;
      changed = true;
    }
    if (nextMirror === 'concave' && nextDist < nextFocal - 1 && !next.virtualMagnified) {
      next.virtualMagnified = true;
      changed = true;
    }
    if (nextMirror === 'convex' && !next.convexWide) {
      next.convexWide = true;
      changed = true;
    }

    if (changed) {
      setChallengesHit(next);
      const count = Object.values(next).filter(Boolean).length;
      onComplete(count * 40);
    }
  };

  const applyMirrorType = (nextMirror: MirrorType) => {
    setMirrorType(nextMirror);
    evaluateChallenges(nextMirror, focalMag, objectDistMag);
  };

  const applyFocalMag = (nextFocal: number) => {
    setFocalMag(nextFocal);
    evaluateChallenges(mirrorType, nextFocal, objectDistMag);
  };

  const applyObjectDist = (nextDist: number) => {
    setObjectDistMag(nextDist);
    evaluateChallenges(mirrorType, focalMag, nextDist);
  };

  const updateCandleFromPointer = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = SVG_WIDTH / rect.width;
    const svgX = (clientX - rect.left) * scaleX;
    const distCm = (POLE_X - svgX) / PX_PER_CM;
    const clamped = Math.round(Math.max(4, Math.min(62, distCm)) * 2) / 2;
    applyObjectDist(clamped);
  };

  // Screen coordinates for key optical points
  const objX = POLE_X - objectDistMag * PX_PER_CM;
  const objTipY = AXIS_Y - CANDLE_HEIGHT_PX;
  const focusX = mirrorType === 'concave' ? POLE_X - focalMag * PX_PER_CM : POLE_X + focalMag * PX_PER_CM;
  const centerX =
    mirrorType === 'concave' ? POLE_X - 2 * focalMag * PX_PER_CM : POLE_X + 2 * focalMag * PX_PER_CM;

  const imgX = telemetry.v !== null ? POLE_X + telemetry.v * PX_PER_CM : null;
  const imgTipY =
    telemetry.m !== null ? AXIS_Y - CANDLE_HEIGHT_PX * telemetry.m : null;

  // Compute ray paths cleanly:
  // Ray 1: Parallel to axis from (objX, objTipY) -> mirror (POLE_X, objTipY) -> through focusX
  const ray1Slope = (AXIS_Y - objTipY) / (focusX - POLE_X);
  const ray1FrontEndX = 40;
  const ray1FrontEndY =
    mirrorType === 'concave'
      ? objTipY + ray1Slope * (ray1FrontEndX - POLE_X)
      : objTipY - ray1Slope * (POLE_X - ray1FrontEndX);

  // Ray 2: Object tip -> Pole (POLE_X, AXIS_Y), reflects with angle of incidence = angle of reflection
  const poleSlope = (AXIS_Y - objTipY) / (POLE_X - objX); // positive going down-right
  const ray2FrontEndX = 40;
  const ray2FrontEndY = AXIS_Y + poleSlope * (POLE_X - ray2FrontEndX);

  const vText = telemetry.v === null ? '\\infty' : telemetry.v.toFixed(1);
  const mText = telemetry.m === null ? '\\infty' : telemetry.m.toFixed(2);
  const equationLatex = String.raw`\frac{1}{v} + \frac{1}{u} = \frac{1}{f} \;\Longrightarrow\; \frac{1}{${vText}} + \frac{1}{(${telemetry.u.toFixed(1)})} = \frac{1}{(${telemetry.f.toFixed(1)})}`;
  const magLatex = String.raw`m = -\frac{v}{u} = -\frac{${vText}}{${telemetry.u.toFixed(1)}} = ${mText}`;

  const completedCount = Object.values(challengesHit).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#D9381E]">
            Ch. 9 Native Optics Simulation
          </div>
          <h3 className="text-lg font-semibold text-[#141413]">Live Spherical Mirror Optical Bench</h3>
          <p className="text-xs text-[#575651]">
            Drag the candle directly along the principal axis or use presets to observe real vs. virtual ray convergence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => applyMirrorType('concave')}
              className={`px-3 py-1.5 font-medium transition-colors ${
                mirrorType === 'concave'
                  ? 'bg-[#D9381E] text-white'
                  : 'text-[#575651] hover:text-[#141413]'
              }`}
            >
              Concave Mirror
            </button>
            <button
              type="button"
              onClick={() => applyMirrorType('convex')}
              className={`px-3 py-1.5 font-medium transition-colors ${
                mirrorType === 'convex'
                  ? 'bg-[#D9381E] text-white'
                  : 'text-[#575651] hover:text-[#141413]'
              }`}
            >
              Convex Mirror
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMirrorType('concave');
              setFocalMag(15);
              setObjectDistMag(36);
            }}
            className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-xs text-[#141413] hover:border-[#141413]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Interactive SVG Optical Bench */}
      <div className="drafting-grid relative min-w-0 max-w-full overflow-hidden border border-[#141413]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-auto w-full touch-none select-none"
          onPointerMove={(e) => {
            if (isDragging) updateCandleFromPointer(e.clientX);
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
        >
          {/* Principal Axis */}
          <line
            x1={24}
            y1={AXIS_Y}
            x2={SVG_WIDTH - 24}
            y2={AXIS_Y}
            stroke="#141413"
            strokeWidth={1.25}
            strokeDasharray="6 4"
          />

          {/* Mirror Backing Hatch + Reflective Curve */}
          {mirrorType === 'concave' ? (
            <path
              d={`M ${POLE_X - 18} ${AXIS_Y - 125} Q ${POLE_X + 16} ${AXIS_Y} ${POLE_X - 18} ${AXIS_Y + 125}`}
              fill="none"
              stroke="#141413"
              strokeWidth={4}
            />
          ) : (
            <path
              d={`M ${POLE_X + 18} ${AXIS_Y - 125} Q ${POLE_X - 16} ${AXIS_Y} ${POLE_X + 18} ${AXIS_Y + 125}`}
              fill="none"
              stroke="#141413"
              strokeWidth={4}
            />
          )}

          {/* Key Optical Points: C, F, P */}
          {[
            { label: 'P', x: POLE_X },
            { label: 'F', x: focusX },
            { label: 'C', x: centerX },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={AXIS_Y} r={3.5} fill="#141413" />
              <text
                x={pt.x}
                y={AXIS_Y + 18}
                textAnchor="middle"
                fontSize={12}
                fontFamily="monospace"
                fill="#141413"
              >
                {pt.label}
              </text>
            </g>
          ))}

          {/* Incident Ray 1 (Parallel to Axis) */}
          <line
            x1={objX}
            y1={objTipY}
            x2={POLE_X}
            y2={objTipY}
            stroke="#D9381E"
            strokeWidth={1.8}
          />
          {/* Reflected Ray 1 (Front of Mirror) */}
          <line
            x1={POLE_X}
            y1={objTipY}
            x2={ray1FrontEndX}
            y2={ray1FrontEndY}
            stroke="#D9381E"
            strokeWidth={1.8}
          />
          {/* Virtual extension behind mirror for Ray 1 */}
          {(mirrorType === 'convex' || (telemetry.v !== null && telemetry.v > 0)) && (
            <line
              x1={POLE_X}
              y1={objTipY}
              x2={mirrorType === 'convex' ? focusX : (imgX ?? POLE_X + 120)}
              y2={mirrorType === 'convex' ? AXIS_Y : (imgTipY ?? objTipY)}
              stroke="#D9381E"
              strokeWidth={1.3}
              strokeDasharray="4 4"
            />
          )}

          {/* Incident Ray 2 (Object tip to Pole P) */}
          <line
            x1={objX}
            y1={objTipY}
            x2={POLE_X}
            y2={AXIS_Y}
            stroke="#1D4ED8"
            strokeWidth={1.8}
          />
          {/* Reflected Ray 2 (Equal angle below axis) */}
          <line
            x1={POLE_X}
            y1={AXIS_Y}
            x2={ray2FrontEndX}
            y2={ray2FrontEndY}
            stroke="#1D4ED8"
            strokeWidth={1.8}
          />
          {/* Virtual extension behind mirror for Ray 2 */}
          {telemetry.v !== null && telemetry.v > 0 && imgX !== null && imgTipY !== null && (
            <line
              x1={POLE_X}
              y1={AXIS_Y}
              x2={imgX}
              y2={imgTipY}
              stroke="#1D4ED8"
              strokeWidth={1.3}
              strokeDasharray="4 4"
            />
          )}

          {/* Formed Image Candle (clamped visually inside viewport) */}
          {imgX !== null &&
            imgTipY !== null &&
            imgX >= 20 &&
            imgX <= SVG_WIDTH - 20 &&
            Math.abs(imgTipY - AXIS_Y) <= 165 && (
              <g opacity={telemetry.v !== null && telemetry.v > 0 ? 0.62 : 0.92}>
                <line
                  x1={imgX}
                  y1={AXIS_Y}
                  x2={imgX}
                  y2={imgTipY}
                  stroke="#047857"
                  strokeWidth={5}
                  strokeDasharray={telemetry.v !== null && telemetry.v > 0 ? '4 3' : undefined}
                />
                <circle
                  cx={imgX}
                  cy={imgTipY}
                  r={5.5}
                  fill={telemetry.v !== null && telemetry.v > 0 ? '#A7F3D0' : '#047857'}
                  stroke="#141413"
                  strokeWidth={1.2}
                />
                <text
                  x={imgX}
                  y={imgTipY + (imgTipY < AXIS_Y ? -12 : 18)}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="monospace"
                  fill="#047857"
                >
                  Image ({telemetry.v !== null && telemetry.v > 0 ? 'Virtual' : 'Real'})
                </text>
              </g>
            )}

          {/* Draggable Object Candle */}
          <g
            className="cursor-ew-resize"
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.target as Element).setPointerCapture?.(e.pointerId);
              setIsDragging(true);
              updateCandleFromPointer(e.clientX);
            }}
          >
            {/* Invisible wider hit target */}
            <rect
              x={objX - 18}
              y={objTipY - 18}
              width={36}
              height={CANDLE_HEIGHT_PX + 30}
              fill="transparent"
            />
            {/* Candle body */}
            <rect
              x={objX - 5}
              y={objTipY + 10}
              width={10}
              height={CANDLE_HEIGHT_PX - 10}
              fill="#FAF9F6"
              stroke="#141413"
              strokeWidth={1.6}
            />
            {/* Flame */}
            <path
              d={`M ${objX} ${objTipY} C ${objX + 6} ${objTipY + 6}, ${objX + 4} ${objTipY + 11}, ${objX} ${objTipY + 11} C ${objX - 4} ${objTipY + 11}, ${objX - 6} ${objTipY + 6}, ${objX} ${objTipY} Z`}
              fill="#D9381E"
              stroke="#141413"
              strokeWidth={1}
            />
            <text
              x={objX}
              y={AXIS_Y + 34}
              textAnchor="middle"
              fontSize={11}
              fontFamily="monospace"
              fill="#141413"
            >
              Object (Drag)
            </text>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DC] bg-white px-4 py-2 text-[11px] text-[#575651]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 bg-[#D9381E]" /> Parallel → Focus ray
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 bg-[#1D4ED8]" /> Pole reflection ray
            </span>
          </div>
          <span className="font-mono">
            Cartesian Sign Convention: Incident light → (+x), Pole P = (0, 0)
          </span>
        </div>
      </div>

      {/* Controls + Live Sign-Convention Telemetry */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-5">
          <div>
            <div className="flex justify-between text-xs font-medium text-[#141413]">
              <span>Object Distance (|u|)</span>
              <span className="font-mono tabular-nums">u = -{objectDistMag.toFixed(1)} cm</span>
            </div>
            <input
              aria-label="Object distance magnitude"
              type="range"
              min={4}
              max={60}
              step={0.5}
              value={objectDistMag}
              onChange={(e) => applyObjectDist(Number(e.target.value))}
              className="mt-2 w-full accent-[#D9381E]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-[#141413]">
              <span>Focal Length (|f|)</span>
              <span className="font-mono tabular-nums">
                f = {telemetry.f > 0 ? `+${telemetry.f}` : telemetry.f} cm
              </span>
            </div>
            <input
              aria-label="Focal length magnitude"
              type="range"
              min={10}
              max={24}
              step={1}
              value={focalMag}
              onChange={(e) => applyFocalMag(Number(e.target.value))}
              className="mt-2 w-full accent-[#141413]"
            />
          </div>

          <div>
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
              Quick NCERT Positions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Beyond C', val: Math.min(60, focalMag * 2.5) },
                { label: 'At C (2f)', val: focalMag * 2 },
                { label: 'Between C & F', val: focalMag * 1.4 },
                { label: 'At F', val: focalMag },
                { label: 'Between F & P', val: Math.max(4, focalMag * 0.6) },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyObjectDist(Number(preset.val.toFixed(1)))}
                  className="border border-[#E5E3DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:border-[#141413]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Telemetry & KaTeX Formula Substitution */}
        <div className="flex min-w-0 flex-col justify-between gap-3 border border-[#E5E3DC] bg-white p-4 lg:col-span-7">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
              <div className="font-mono text-[10px] uppercase text-[#575651]">Object (u)</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#141413]">
                {telemetry.u.toFixed(1)} cm
              </div>
            </div>
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
              <div className="font-mono text-[10px] uppercase text-[#575651]">Focal (f)</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#141413]">
                {telemetry.f > 0 ? `+${telemetry.f.toFixed(1)}` : telemetry.f.toFixed(1)} cm
              </div>
            </div>
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
              <div className="font-mono text-[10px] uppercase text-[#575651]">Image (v)</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#047857]">
                {telemetry.v === null
                  ? '∞'
                  : `${telemetry.v > 0 ? '+' : ''}${telemetry.v.toFixed(1)} cm`}
              </div>
            </div>
            <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-2.5">
              <div className="font-mono text-[10px] uppercase text-[#575651]">Magnification</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#1D4ED8]">
                {telemetry.m === null
                  ? '∞'
                  : `${telemetry.m > 0 ? '+' : ''}${telemetry.m.toFixed(2)}`}
              </div>
            </div>
          </div>

          <div className="min-w-0 max-w-full overflow-x-auto border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs">
            <KatexFormula latex={equationLatex} displayMode />
            <div className="mt-1 border-t border-[#E5E3DC] pt-1">
              <KatexFormula latex={magLatex} displayMode />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#141413]">
              <Flame className="h-4 w-4 text-[#D9381E]" />
              <span>
                <strong>{telemetry.nature}</strong> • {telemetry.orientation} • {telemetry.sizeLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Discovery Verification Checklist (awards XP up to 120 XP) */}
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
            <Sparkles className="h-4 w-4 text-[#D9381E]" />
            <span>Optical Discovery Checklist ({completedCount}/3)</span>
          </div>
          <span className="font-mono text-xs text-[#047857]">+{completedCount * 40} XP Earned</span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            {
              key: 'sameSize',
              text: 'Concave: Place candle at C (2f) for real, same-size image',
            },
            {
              key: 'virtualMagnified',
              text: 'Concave: Move inside F (|u| < |f|) for virtual erect image',
            },
            {
              key: 'convexWide',
              text: 'Convex: Switch to Convex Mirror & verify virtual diminished image',
            },
          ].map((item) => {
            const done = Boolean(challengesHit[item.key]);
            return (
              <div
                key={item.key}
                className={`flex items-start gap-2 border p-2.5 text-xs ${
                  done
                    ? 'border-[#047857] bg-white text-[#141413]'
                    : 'border-[#E5E3DC] bg-white/60 text-[#575651]'
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    done ? 'text-[#047857]' : 'text-[#C8C4B8]'
                  }`}
                />
                <span>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
