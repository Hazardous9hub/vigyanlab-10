import { useMemo, useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { CheckCircle2, Flame, RotateCcw } from 'lucide-react';
import { KatexFormula } from '../../components/KatexFormula';

interface Ch09OpticalBenchProps {
  onComplete: (score: number) => void;
}

type OpticalDevice = 'concave-mirror' | 'convex-mirror' | 'convex-lens' | 'concave-lens';

interface OpticsTelemetry {
  u: number;
  f: number;
  v: number | null;
  m: number | null;
  isMirror: boolean;
  isVirtual: boolean;
  nature: string;
  sizeLabel: string;
  orientation: string;
  powerDioptre: number | null;
}

const SVG_WIDTH = 760;
const SVG_HEIGHT = 340;
const CENTER_X = 410;
const AXIS_Y = 175;
const PX_PER_CM = 5.4;
const CANDLE_HEIGHT_PX = 54;

export default function Ch09OpticalBench({ onComplete }: Ch09OpticalBenchProps) {
  const [device, setDevice] = useState<OpticalDevice>('concave-mirror');
  const [focalMag, setFocalMag] = useState<number>(15);
  const [objectDistMag, setObjectDistMag] = useState<number>(36);
  const [challengesHit, setChallengesHit] = useState<Record<string, boolean>>({});
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const telemetry = useMemo<OpticsTelemetry>(() => {
    const isMirror = device === 'concave-mirror' || device === 'convex-mirror';
    const u = -objectDistMag;
    const f =
      device === 'concave-mirror' || device === 'concave-lens'
        ? -focalMag
        : focalMag;

    // Mirror: 1/v = 1/f - 1/u => v = u*f / (u - f); m = -v/u
    // Lens:   1/v = 1/f + 1/u => v = u*f / (u + f); m = +v/u
    const denom = isMirror ? u - f : u + f;

    if (Math.abs(denom) < 0.25) {
      return {
        u,
        f,
        v: null,
        m: null,
        isMirror,
        isVirtual: false,
        nature: isMirror ? 'At Infinity (Parallel reflected rays)' : 'At Infinity (Parallel refracted rays)',
        sizeLabel: 'Highly enlarged',
        orientation: 'Real & Inverted',
        powerDioptre: isMirror ? null : 100 / f,
      };
    }

    const v = (u * f) / denom;
    const m = isMirror ? -v / u : v / u;
    const absM = Math.abs(m);
    const isVirtual = isMirror ? v > 0 : v < 0;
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
      isMirror,
      isVirtual,
      nature: isVirtual
        ? isMirror
          ? 'Virtual (behind mirror)'
          : 'Virtual (same side as object)'
        : isMirror
          ? 'Real (in front of mirror)'
          : 'Real (opposite side of lens)',
      sizeLabel,
      orientation: m > 0 ? 'Erect' : 'Inverted',
      powerDioptre: isMirror ? null : 100 / f,
    };
  }, [device, focalMag, objectDistMag]);

  const evaluateChallenges = (nextDev: OpticalDevice, nextFocal: number, nextDist: number) => {
    const next = { ...challengesHit };
    let changed = false;

    if (nextDev === 'concave-mirror' && Math.abs(nextDist - 2 * nextFocal) <= 1.5 && !next.mirrorSameSize) {
      next.mirrorSameSize = true;
      changed = true;
    }
    if (nextDev === 'concave-mirror' && nextDist < nextFocal - 1 && !next.mirrorVirtual) {
      next.mirrorVirtual = true;
      changed = true;
    }
    if (nextDev === 'convex-lens' && nextDist > nextFocal + 2 && nextDist < 2 * nextFocal - 1 && !next.convexLensReal) {
      next.convexLensReal = true;
      changed = true;
    }
    if (nextDev === 'concave-lens' && !next.concaveLensVirtual) {
      next.concaveLensVirtual = true;
      changed = true;
    }

    if (changed) {
      setChallengesHit(next);
      const count = Object.values(next).filter(Boolean).length;
      onComplete(count * 30);
    }
  };

  const applyDevice = (nextDev: OpticalDevice) => {
    setDevice(nextDev);
    evaluateChallenges(nextDev, focalMag, objectDistMag);
  };

  const applyFocalMag = (nextFocal: number) => {
    setFocalMag(nextFocal);
    evaluateChallenges(device, nextFocal, objectDistMag);
  };

  const applyObjectDist = (nextDist: number) => {
    setObjectDistMag(nextDist);
    evaluateChallenges(device, focalMag, nextDist);
  };

  const updateCandleFromPointer = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = SVG_WIDTH / rect.width;
    const svgX = (clientX - rect.left) * scaleX;
    const distCm = (CENTER_X - svgX) / PX_PER_CM;
    const clamped = Math.round(Math.max(4, Math.min(62, distCm)) * 2) / 2;
    applyObjectDist(clamped);
  };

  const objX = CENTER_X - objectDistMag * PX_PER_CM;
  const objTipY = AXIS_Y - CANDLE_HEIGHT_PX;

  const mirrorFocusX = device === 'concave-mirror' ? CENTER_X - focalMag * PX_PER_CM : CENTER_X + focalMag * PX_PER_CM;
  const mirrorCenterX = device === 'concave-mirror' ? CENTER_X - 2 * focalMag * PX_PER_CM : CENTER_X + 2 * focalMag * PX_PER_CM;
  const f1X = CENTER_X - focalMag * PX_PER_CM;
  const f2X = CENTER_X + focalMag * PX_PER_CM;
  const f12X = CENTER_X - 2 * focalMag * PX_PER_CM;
  const f22X = CENTER_X + 2 * focalMag * PX_PER_CM;

  const imgX = telemetry.v !== null ? CENTER_X + telemetry.v * PX_PER_CM : null;
  const imgTipY = telemetry.m !== null ? AXIS_Y - CANDLE_HEIGHT_PX * telemetry.m : null;

  // Mirror reflected ray endpoints
  const ray1MirrorSlope = (AXIS_Y - objTipY) / (mirrorFocusX - CENTER_X);
  const ray1FrontEndX = 36;
  const ray1FrontEndY =
    device === 'concave-mirror'
      ? objTipY + ray1MirrorSlope * (ray1FrontEndX - CENTER_X)
      : objTipY - ray1MirrorSlope * (CENTER_X - ray1FrontEndX);
  const poleSlope = (AXIS_Y - objTipY) / (CENTER_X - objX);
  const ray2MirrorEndX = 36;
  const ray2MirrorEndY = AXIS_Y + poleSlope * (CENTER_X - ray2MirrorEndX);

  // Lens refracted ray endpoints (rightward propagation toward x = SVG_WIDTH - 26)
  const lensRightEndX = SVG_WIDTH - 26;
  const lensRay1Slope =
    device === 'convex-lens'
      ? (AXIS_Y - objTipY) / (f2X - CENTER_X)
      : (objTipY - AXIS_Y) / (CENTER_X - f1X);
  const lensRay1RightY = objTipY + lensRay1Slope * (lensRightEndX - CENTER_X);
  const lensRay2RightY = AXIS_Y + poleSlope * (lensRightEndX - CENTER_X);

  const vText = telemetry.v === null ? '\\infty' : telemetry.v.toFixed(1);
  const mText = telemetry.m === null ? '\\infty' : telemetry.m.toFixed(2);
  const equationLatex = telemetry.isMirror
    ? String.raw`\frac{1}{v} + \frac{1}{u} = \frac{1}{f} \;\Longrightarrow\; \frac{1}{${vText}} + \frac{1}{(${telemetry.u.toFixed(1)})} = \frac{1}{(${telemetry.f.toFixed(1)})}`
    : String.raw`\frac{1}{v} - \frac{1}{u} = \frac{1}{f} \;\Longrightarrow\; \frac{1}{${vText}} - \frac{1}{(${telemetry.u.toFixed(1)})} = \frac{1}{(${telemetry.f.toFixed(1)})}`;
  const magLatex = telemetry.isMirror
    ? String.raw`m = -\frac{v}{u} = -\frac{${vText}}{${telemetry.u.toFixed(1)}} = ${mText}`
    : String.raw`m = \frac{v}{u} = \frac{${vText}}{${telemetry.u.toFixed(1)}} = ${mText}, \qquad P = \frac{1}{f\text{ (m)}} = ${telemetry.powerDioptre?.toFixed(2) ?? '0'}\text{ D}`;

  const completedCount = Object.values(challengesHit).filter(Boolean).length;

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-5">
      {/* Header & All 4 Mirror + Lens Device Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#D9381E]">
            Ch. 9 Native Optics Simulation
          </div>
          <h3 className="text-lg font-semibold text-[#141413]">
            Mirrors &amp; Lenses Interactive Optical Bench
          </h3>
          <p className="text-xs text-[#575651]">
            Switch between spherical mirrors and thin lenses, drag the object candle, and verify ray formation and Cartesian sign conventions live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
            {(
              [
                { id: 'concave-mirror', label: 'Concave Mirror' },
                { id: 'convex-mirror', label: 'Convex Mirror' },
                { id: 'convex-lens', label: 'Convex Lens' },
                { id: 'concave-lens', label: 'Concave Lens' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => applyDevice(opt.id)}
                className={`px-2.5 py-1.5 font-medium transition-colors ${
                  device === opt.id ? 'bg-[#D9381E] text-white' : 'text-[#575651] hover:text-[#141413]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setDevice('concave-mirror');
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

          {/* Optical Instrument Graphic */}
          {device === 'concave-mirror' && (
            <path
              d={`M ${CENTER_X - 18} ${AXIS_Y - 125} Q ${CENTER_X + 16} ${AXIS_Y} ${CENTER_X - 18} ${AXIS_Y + 125}`}
              fill="none"
              stroke="#141413"
              strokeWidth={4}
            />
          )}
          {device === 'convex-mirror' && (
            <path
              d={`M ${CENTER_X + 18} ${AXIS_Y - 125} Q ${CENTER_X - 16} ${AXIS_Y} ${CENTER_X + 18} ${AXIS_Y + 125}`}
              fill="none"
              stroke="#141413"
              strokeWidth={4}
            />
          )}
          {device === 'convex-lens' && (
            <g>
              <line x1={CENTER_X} y1={AXIS_Y - 130} x2={CENTER_X} y2={AXIS_Y + 130} stroke="#575651" strokeDasharray="3 3" strokeWidth={1} />
              <path
                d={`M ${CENTER_X} ${AXIS_Y - 122} Q ${CENTER_X + 26} ${AXIS_Y} ${CENTER_X} ${AXIS_Y + 122} Q ${CENTER_X - 26} ${AXIS_Y} ${CENTER_X} ${AXIS_Y - 122} Z`}
                fill="#DBEAFE"
                fillOpacity={0.7}
                stroke="#141413"
                strokeWidth={2.4}
              />
            </g>
          )}
          {device === 'concave-lens' && (
            <g>
              <line x1={CENTER_X} y1={AXIS_Y - 130} x2={CENTER_X} y2={AXIS_Y + 130} stroke="#575651" strokeDasharray="3 3" strokeWidth={1} />
              <path
                d={`M ${CENTER_X - 18} ${AXIS_Y - 122} L ${CENTER_X + 18} ${AXIS_Y - 122} Q ${CENTER_X + 3} ${AXIS_Y} ${CENTER_X + 18} ${AXIS_Y + 122} L ${CENTER_X - 18} ${AXIS_Y + 122} Q ${CENTER_X - 3} ${AXIS_Y} ${CENTER_X - 18} ${AXIS_Y - 122} Z`}
                fill="#DBEAFE"
                fillOpacity={0.7}
                stroke="#141413"
                strokeWidth={2.4}
              />
            </g>
          )}

          {/* Axis Landmark Points */}
          {(telemetry.isMirror
            ? [
                { label: 'P', x: CENTER_X },
                { label: 'F', x: mirrorFocusX },
                { label: 'C', x: mirrorCenterX },
              ]
            : [
                { label: '2F1', x: f12X },
                { label: 'F1', x: f1X },
                { label: 'O', x: CENTER_X },
                { label: 'F2', x: f2X },
                { label: '2F2', x: f22X },
              ]
          ).map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={AXIS_Y} r={3.5} fill="#141413" />
              <text
                x={pt.x}
                y={AXIS_Y + 18}
                textAnchor="middle"
                fontSize={11.5}
                fontFamily="monospace"
                fill="#141413"
              >
                {pt.label === '2F1' ? (
                  <>2F<tspan dy="3" fontSize="8.5">1</tspan></>
                ) : pt.label === 'F1' ? (
                  <>F<tspan dy="3" fontSize="8.5">1</tspan></>
                ) : pt.label === 'F2' ? (
                  <>F<tspan dy="3" fontSize="8.5">2</tspan></>
                ) : pt.label === '2F2' ? (
                  <>2F<tspan dy="3" fontSize="8.5">2</tspan></>
                ) : (
                  pt.label
                )}
              </text>
            </g>
          ))}

          {/* MIRROR RAYS vs LENS RAYS */}
          {telemetry.isMirror ? (
            <>
              <line x1={objX} y1={objTipY} x2={CENTER_X} y2={objTipY} stroke="#D9381E" strokeWidth={1.8} />
              <line x1={CENTER_X} y1={objTipY} x2={ray1FrontEndX} y2={ray1FrontEndY} stroke="#D9381E" strokeWidth={1.8} />
              {(device === 'convex-mirror' || telemetry.isVirtual) && (
                <line
                  x1={CENTER_X}
                  y1={objTipY}
                  x2={device === 'convex-mirror' ? mirrorFocusX : (imgX ?? CENTER_X + 120)}
                  y2={device === 'convex-mirror' ? AXIS_Y : (imgTipY ?? objTipY)}
                  stroke="#D9381E"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
              )}

              <line x1={objX} y1={objTipY} x2={CENTER_X} y2={AXIS_Y} stroke="#1D4ED8" strokeWidth={1.8} />
              <line x1={CENTER_X} y1={AXIS_Y} x2={ray2MirrorEndX} y2={ray2MirrorEndY} stroke="#1D4ED8" strokeWidth={1.8} />
              {telemetry.isVirtual && imgX !== null && imgTipY !== null && (
                <line
                  x1={CENTER_X}
                  y1={AXIS_Y}
                  x2={imgX}
                  y2={imgTipY}
                  stroke="#1D4ED8"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
              )}
            </>
          ) : (
            <>
              {/* Lens Incident Parallel Ray + Refracted Ray */}
              <line x1={objX} y1={objTipY} x2={CENTER_X} y2={objTipY} stroke="#D9381E" strokeWidth={1.8} />
              <line x1={CENTER_X} y1={objTipY} x2={lensRightEndX} y2={lensRay1RightY} stroke="#D9381E" strokeWidth={1.8} />
              {telemetry.isVirtual && (
                <line
                  x1={CENTER_X}
                  y1={objTipY}
                  x2={device === 'concave-lens' ? f1X : (imgX ?? CENTER_X - 100)}
                  y2={device === 'concave-lens' ? AXIS_Y : (imgTipY ?? objTipY)}
                  stroke="#D9381E"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
              )}

              {/* Lens Optical Centre Ray */}
              <line x1={objX} y1={objTipY} x2={lensRightEndX} y2={lensRay2RightY} stroke="#1D4ED8" strokeWidth={1.8} />
            </>
          )}

          {/* Formed Image Candle */}
          {imgX !== null &&
            imgTipY !== null &&
            imgX >= 20 &&
            imgX <= SVG_WIDTH - 20 &&
            Math.abs(imgTipY - AXIS_Y) <= 165 && (
              <g opacity={telemetry.isVirtual ? 0.65 : 0.95}>
                <line
                  x1={imgX}
                  y1={AXIS_Y}
                  x2={imgX}
                  y2={imgTipY}
                  stroke="#047857"
                  strokeWidth={5}
                  strokeDasharray={telemetry.isVirtual ? '4 3' : undefined}
                />
                <circle
                  cx={imgX}
                  cy={imgTipY}
                  r={5.5}
                  fill={telemetry.isVirtual ? '#A7F3D0' : '#047857'}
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
                  Image ({telemetry.isVirtual ? 'Virtual' : 'Real'})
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
            <rect x={objX - 18} y={objTipY - 18} width={36} height={CANDLE_HEIGHT_PX + 30} fill="transparent" />
            <rect
              x={objX - 5}
              y={objTipY + 10}
              width={10}
              height={CANDLE_HEIGHT_PX - 10}
              fill="#FAF9F6"
              stroke="#141413"
              strokeWidth={1.6}
            />
            <path
              d={`M ${objX} ${objTipY} C ${objX + 6} ${objTipY + 6}, ${objX + 4} ${objTipY + 11}, ${objX} ${objTipY + 11} C ${objX - 4} ${objTipY + 11}, ${objX - 6} ${objTipY + 6}, ${objX} ${objTipY} Z`}
              fill="#D9381E"
              stroke="#141413"
              strokeWidth={1}
            />
            <text x={objX} y={AXIS_Y + 34} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="#141413">
              Object (Drag)
            </text>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DC] bg-white px-4 py-2 text-[11px] text-[#575651]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 bg-[#D9381E]" /> Parallel ray through Focus
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 bg-[#1D4ED8]" /> {telemetry.isMirror ? 'Pole reflection ray' : 'Optical Centre O ray'}
            </span>
          </div>
          <span className="font-mono">
            Cartesian Sign Convention: Light travels left → right (+x), Origin = {telemetry.isMirror ? 'P' : 'O'}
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
                { label: telemetry.isMirror ? 'Beyond C' : 'Beyond 2F1', val: Math.min(60, focalMag * 2.5) },
                { label: telemetry.isMirror ? 'At C (2f)' : 'At 2F1', val: focalMag * 2 },
                { label: telemetry.isMirror ? 'Between C & F' : 'Between 2F1 & F1', val: focalMag * 1.4 },
                { label: telemetry.isMirror ? 'At F' : 'At F1', val: focalMag },
                { label: telemetry.isMirror ? 'Inside F' : 'Between F1 & O', val: Math.max(4, focalMag * 0.6) },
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

      {/* Mirror + Lens Discovery Checklist (up to 120 XP) */}
      <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
            <DoodleIcon name="eye" size={16} strokeWidth={3.2} className="text-[#D9381E]" />
            <span>Mirrors &amp; Lenses Discovery Checklist ({completedCount}/4)</span>
          </div>
          <span className="font-mono text-xs text-[#047857]">+{completedCount * 30} XP Earned</span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { key: 'mirrorSameSize', text: 'Concave Mirror: Place candle at C (2f) for real same-size image' },
            { key: 'mirrorVirtual', text: 'Concave Mirror: Slide inside F for magnified erect image' },
            { key: 'convexLensReal', text: 'Convex Lens: Place between F1 and 2F1 for real magnified image' },
            { key: 'concaveLensVirtual', text: 'Concave Lens: Verify always virtual, erect, diminished image' },
          ].map((item) => {
            const done = Boolean(challengesHit[item.key]);
            return (
              <div
                key={item.key}
                className={`flex items-start gap-2 border p-2.5 text-xs ${
                  done ? 'border-[#047857] bg-white text-[#141413]' : 'border-[#E5E3DC] bg-white/60 text-[#575651]'
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${done ? 'text-[#047857]' : 'text-[#C8C4B8]'}`}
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
