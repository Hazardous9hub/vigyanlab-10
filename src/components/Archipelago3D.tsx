import { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Edges, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ArrowUpRight, Compass } from 'lucide-react';
import { CHAPTERS, ISLANDS, ISLAND_BY_ID } from '../data/curriculum';
import type { ChapterMeta, IslandMeta, VigyanProgress } from '../types/vigyan';

interface Archipelago3DProps {
  progress: VigyanProgress;
  onEnterPortal: (chapter: ChapterMeta) => void;
  onFallback2D: () => void;
}

const BRIDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
];

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled via fallback UI
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function IslandLandmark({ island }: { island: IslandMeta }) {
  switch (island.id) {
    case 'chemistry':
      return (
        <group position={[0, 0.55, 0]}>
          {/* Flask base */}
          <mesh position={[-1.1, 0.7, 0.6]} castShadow>
            <coneGeometry args={[0.95, 1.8, 6]} />
            <meshStandardMaterial color={island.accent} transparent opacity={0.85} />
            <Edges color="#141413" />
          </mesh>
          {/* Floating crystal */}
          <mesh position={[1.2, 1.5, -0.4]} rotation={[0.4, 0.6, 0.2]} castShadow>
            <octahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial color="#93C5FD" />
            <Edges color="#141413" />
          </mesh>
        </group>
      );
    case 'biology':
      return (
        <group position={[0, 0.4, 0]}>
          {/* Glass Bio-Dome */}
          <mesh position={[0, 0.3, 0]} castShadow>
            <sphereGeometry args={[2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#A7F3D0" transparent opacity={0.42} />
            <Edges color="#141413" />
          </mesh>
          {/* Botanical trunk + canopy inside */}
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.26, 1.3, 6]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <dodecahedronGeometry args={[0.8, 0]} />
            <meshStandardMaterial color={island.accent} />
            <Edges color="#141413" />
          </mesh>
        </group>
      );
    case 'optics':
      return (
        <group position={[0, 0.55, 0]}>
          {/* Glass Prism */}
          <mesh position={[-1.1, 0.75, 0.8]} rotation={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.9, 0.9, 1.5, 3]} />
            <meshStandardMaterial color="#FECACA" transparent opacity={0.78} />
            <Edges color="#141413" />
          </mesh>
          {/* Telescope tube */}
          <mesh position={[0.9, 1.15, -0.5]} rotation={[0.5, 0.3, -0.4]} castShadow>
            <cylinderGeometry args={[0.28, 0.42, 2.2, 8]} />
            <meshStandardMaterial color={island.accent} />
            <Edges color="#141413" />
          </mesh>
        </group>
      );
    case 'electromagnetics':
      return (
        <group position={[0, 0.55, 0]}>
          {/* Copper Solenoid Torus */}
          <mesh position={[-0.9, 1.1, 0.4]} rotation={[Math.PI / 2, 0, 0.4]} castShadow>
            <torusGeometry args={[0.9, 0.24, 8, 18]} />
            <meshStandardMaterial color={island.accent} />
            <Edges color="#141413" />
          </mesh>
          {/* Pylon */}
          <mesh position={[1.3, 1.2, -0.4]} castShadow>
            <coneGeometry args={[0.6, 2.4, 4]} />
            <meshStandardMaterial color="#E5E3DC" />
            <Edges color="#141413" />
          </mesh>
        </group>
      );
    case 'environment':
      return (
        <group position={[0, 0.4, 0]}>
          {/* Terraced ecological pyramid */}
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[2.6, 0.45, 2.6]} />
            <meshStandardMaterial color="#FDE68A" />
            <Edges color="#141413" />
          </mesh>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[1.7, 0.45, 1.7]} />
            <meshStandardMaterial color="#F59E0B" />
            <Edges color="#141413" />
          </mesh>
          <mesh position={[0, 1.35, 0]} castShadow>
            <coneGeometry args={[0.85, 0.9, 4]} />
            <meshStandardMaterial color={island.accent} />
            <Edges color="#141413" />
          </mesh>
        </group>
      );
  }
}

function useCanvasBadgeTexture(eyebrow: string, title: string, accent: string): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#141413';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
      ctx.fillStyle = accent;
      ctx.fillRect(2, 2, 12, canvas.height - 4);

      ctx.fillStyle = accent;
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(eyebrow, 26, 38);

      ctx.fillStyle = '#141413';
      ctx.font = '600 24px system-ui, sans-serif';
      const clipped = title.length > 25 ? `${title.slice(0, 24)}…` : title;
      ctx.fillText(clipped, 26, 78);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [eyebrow, title, accent]);
}

function IslandMesh({ island }: { island: IslandMeta }) {
  const badgeTexture = useCanvasBadgeTexture(`ISLAND ${island.roman}`, island.name, island.accent);

  useEffect(() => {
    return () => badgeTexture.dispose();
  }, [badgeTexture]);

  return (
    <group position={island.position}>
      {/* Main architectural plinth */}
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[island.radius, island.radius * 0.88, 0.9, 10]} />
        <meshStandardMaterial color="#FFFFFF" />
        <Edges color="#141413" />
      </mesh>
      {/* Unit accent rim */}
      <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[island.radius * 0.92, island.radius * 0.98, 24]} />
        <meshBasicMaterial color={island.accent} />
      </mesh>

      <IslandLandmark island={island} />

      <sprite position={[0, 3.6, 0]} scale={[5.4, 1.55, 1]}>
        <spriteMaterial map={badgeTexture} transparent />
      </sprite>
    </group>
  );
}

function BridgeMesh({ a, b }: { a: IslandMeta; b: IslandMeta }) {
  const start = new THREE.Vector3(...a.position);
  const end = new THREE.Vector3(...b.position);
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const dir = end.clone().sub(start);
  const length = dir.length();
  const angle = Math.atan2(dir.x, dir.z);

  return (
    <mesh position={[mid.x, 0.18, mid.z]} rotation={[0, angle, 0]} receiveShadow>
      <boxGeometry args={[1.4, 0.18, Math.max(2, length - a.radius - b.radius + 1.4)]} />
      <meshStandardMaterial color="#EFECE3" />
      <Edges color="#141413" />
    </mesh>
  );
}

function PortalNode({
  chapter,
  isCompleted,
  isNear,
  onSelect,
  onHoverChange,
}: {
  chapter: ChapterMeta;
  isCompleted: boolean;
  isNear: boolean;
  onSelect: (chapter: ChapterMeta) => void;
  onHoverChange: (chapter: ChapterMeta | null) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const island = ISLAND_BY_ID[chapter.unitId];
  const labelTexture = useCanvasBadgeTexture(
    `CH. ${chapter.id}${isCompleted ? ' ✓' : ''}`,
    chapter.title,
    isCompleted ? '#047857' : island.accent,
  );

  useEffect(() => {
    return () => labelTexture.dispose();
  }, [labelTexture]);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = clock.getElapsedTime() * 0.8 + chapter.id;
      ringRef.current.position.y = 1.4 + Math.sin(clock.getElapsedTime() * 2 + chapter.id) * 0.1;
    }
  });

  return (
    <group position={chapter.portalPosition}>
      {/* Base pad */}
      <mesh
        position={[0, 0.48, 0]}
        receiveShadow
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(chapter);
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHoverChange(chapter);
        }}
        onPointerOut={() => onHoverChange(null)}
      >
        <cylinderGeometry args={[0.95, 1.05, 0.14, 16]} />
        <meshStandardMaterial color={isNear ? island.accent : '#FAF9F6'} />
        <Edges color="#141413" />
      </mesh>

      {/* Floating Portal Ring */}
      <mesh
        ref={ringRef}
        position={[0, 1.4, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(chapter);
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHoverChange(chapter);
        }}
        onPointerOut={() => onHoverChange(null)}
        castShadow
      >
        <torusGeometry args={[0.72, 0.1, 8, 24]} />
        <meshStandardMaterial
          color={isCompleted ? '#047857' : island.accent}
          emissive={island.accent}
          emissiveIntensity={isNear || chapter.phase1Ready ? 0.35 : 0.1}
        />
        <Edges color="#141413" />
      </mesh>

      <sprite
        position={[0, 2.7, 0]}
        scale={[3.4, 0.98, 1]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(chapter);
        }}
      >
        <spriteMaterial map={labelTexture} transparent />
      </sprite>
    </group>
  );
}

function SceneWorld({
  progress,
  nearPortalId,
  onEnterPortal,
  onNearPortalChange,
  onHoverPortalChange,
}: {
  progress: VigyanProgress;
  nearPortalId: number | null;
  onEnterPortal: (chapter: ChapterMeta) => void;
  onNearPortalChange: (chapter: ChapterMeta | null) => void;
  onHoverPortalChange: (chapter: ChapterMeta | null) => void;
}) {
  const avatarGroupRef = useRef<THREE.Group>(null);
  const avatarPos = useRef(new THREE.Vector3(0, 0.55, 1.5));
  const clickTarget = useRef<THREE.Vector3 | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lastNearId = useRef<number | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        clickTarget.current = null;
      }
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const keys = keysRef.current;
    let vx = 0;
    let vz = 0;
    if (keys.has('w') || keys.has('arrowup')) vz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) vz += 1;
    if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
    if (keys.has('d') || keys.has('arrowright')) vx += 1;

    const pos = avatarPos.current;
    const speed = 10;

    if (vx !== 0 || vz !== 0) {
      const dir = new THREE.Vector3(vx, 0, vz).normalize();
      pos.x = THREE.MathUtils.clamp(pos.x + dir.x * speed * dt, -22, 22);
      pos.z = THREE.MathUtils.clamp(pos.z + dir.z * speed * dt, -20, 18);
      if (avatarGroupRef.current) {
        avatarGroupRef.current.rotation.y = Math.atan2(dir.x, dir.z);
      }
    } else if (clickTarget.current) {
      const toTarget = clickTarget.current.clone().sub(pos);
      toTarget.y = 0;
      const dist = toTarget.length();
      if (dist < 0.25) {
        clickTarget.current = null;
      } else {
        toTarget.normalize();
        const step = Math.min(dist, speed * dt);
        pos.x += toTarget.x * step;
        pos.z += toTarget.z * step;
        if (avatarGroupRef.current) {
          avatarGroupRef.current.rotation.y = Math.atan2(toTarget.x, toTarget.z);
        }
      }
    }

    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.copy(pos);
    }

    // Gently pan OrbitControls target toward explorer
    if (controlsRef.current) {
      controlsRef.current.target.lerp(new THREE.Vector3(pos.x * 0.45, 0.5, pos.z * 0.45), 0.08);
      controlsRef.current.update();
    }

    // Check portal proximity
    let nearest: ChapterMeta | null = null;
    let minDist = 2.6;
    for (const ch of CHAPTERS) {
      const dx = ch.portalPosition[0] - pos.x;
      const dz = ch.portalPosition[2] - pos.z;
      const d = Math.hypot(dx, dz);
      if (d < minDist) {
        minDist = d;
        nearest = ch;
      }
    }
    const nextId = nearest?.id ?? null;
    if (nextId !== lastNearId.current) {
      lastNearId.current = nextId;
      onNearPortalChange(nearest);
    }
  });

  const handleGroundClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    clickTarget.current = new THREE.Vector3(
      THREE.MathUtils.clamp(e.point.x, -22, 22),
      0.55,
      THREE.MathUtils.clamp(e.point.z, -20, 18),
    );
  };

  return (
    <>
      <color attach="background" args={['#FAF9F6']} />
      <fog attach="fog" args={['#FAF9F6', 38, 82]} />

      <ambientLight intensity={0.85} />
      <directionalLight
        position={[18, 28, 16]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Archival water / drafting plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.45, 0]}
        receiveShadow
        onClick={handleGroundClick}
      >
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#F1EFE7" />
      </mesh>
      <gridHelper args={[90, 45, '#D8D4C8', '#E5E3DC']} position={[0, -0.44, 0]} />

      {/* Bridges */}
      {BRIDGES.map(([a, b], idx) => (
        <BridgeMesh key={idx} a={ISLANDS[a]} b={ISLANDS[b]} />
      ))}

      {/* 5 Unit Islands */}
      {ISLANDS.map((island) => (
        <IslandMesh key={island.id} island={island} />
      ))}

      {/* 13 Chapter Portals */}
      {CHAPTERS.map((chapter) => (
        <PortalNode
          key={chapter.id}
          chapter={chapter}
          isCompleted={progress.completedChapters.includes(chapter.id)}
          isNear={nearPortalId === chapter.id}
          onSelect={onEnterPortal}
          onHoverChange={onHoverPortalChange}
        />
      ))}

      {/* Minimalist Explorer Avatar */}
      <group ref={avatarGroupRef} position={[0, 0.55, 1.5]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <capsuleGeometry args={[0.32, 0.45, 6, 12]} />
          <meshStandardMaterial color="#141413" />
        </mesh>
        <mesh position={[0, 1.08, 0]} castShadow>
          <sphereGeometry args={[0.26, 12, 12]} />
          <meshStandardMaterial color="#FAF9F6" />
          <Edges color="#141413" />
        </mesh>
        {/* Explorer compass visor */}
        <mesh position={[0, 1.08, 0.22]}>
          <boxGeometry args={[0.24, 0.1, 0.08]} />
          <meshStandardMaterial color="#D9381E" />
        </mesh>
      </group>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={14}
        maxDistance={46}
        maxPolarAngle={Math.PI / 2.25}
        minPolarAngle={Math.PI / 6}
      />
    </>
  );
}

export function Archipelago3D({ progress, onEnterPortal, onFallback2D }: Archipelago3DProps) {
  const [nearPortal, setNearPortal] = useState<ChapterMeta | null>(null);
  const [hoveredPortal, setHoveredPortal] = useState<ChapterMeta | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && nearPortal) {
        onEnterPortal(nearPortal);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nearPortal, onEnterPortal]);

  const fallbackUi = useMemo(
    () => (
      <div className="flex h-[460px] flex-col items-center justify-center gap-3 border border-[#E5E3DC] bg-white p-6 text-center">
        <Compass className="h-8 w-8 text-[#D9381E]" />
        <p className="max-w-md text-sm text-[#575651]">
          3D WebGL viewport is unavailable on this device. Switch to the lightweight 2D Map Mode for full feature parity.
        </p>
        <button
          type="button"
          onClick={onFallback2D}
          className="border border-[#141413] bg-[#141413] px-4 py-2 text-xs font-medium text-[#FAF9F6]"
        >
          Switch to 2D Map Mode
        </button>
      </div>
    ),
    [onFallback2D],
  );

  return (
    <div className="relative h-[480px] sm:h-[580px] w-full overflow-hidden border border-[#E5E3DC] bg-[#FAF9F6]">
      <WebGLErrorBoundary fallback={fallbackUi}>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 20, 28], fov: 46 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <SceneWorld
            progress={progress}
            nearPortalId={nearPortal?.id ?? null}
            onEnterPortal={onEnterPortal}
            onNearPortalChange={setNearPortal}
            onHoverPortalChange={setHoveredPortal}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* HUD Controls Legend */}
      <div className="pointer-events-none absolute left-3 top-3 border border-[#E5E3DC] bg-[#FAF9F6]/92 px-3 py-1.5 text-[11px] text-[#575651] backdrop-blur-xs">
        {hoveredPortal ? (
          <span className="font-medium text-[#141413]">
            Click to enter Ch. {hoveredPortal.id}: {hoveredPortal.title}
          </span>
        ) : (
          <>
            Drag to orbit • Scroll to zoom • Click floor or use{' '}
            <span className="font-mono text-[#141413]">WASD / Arrows</span> to walk • Click any Portal
          </>
        )}
      </div>

      {/* Proximity prompt */}
      {nearPortal && (
        <div className="absolute bottom-4 left-1/2 z-30 -translate-x-1/2 border border-[#141413] bg-white px-4 py-2 shadow-sm flex items-center gap-3">
          <span className="text-xs font-medium text-[#141413]">
            Portal {nearPortal.id}: <strong>{nearPortal.title}</strong>
          </span>
          <button
            type="button"
            onClick={() => onEnterPortal(nearPortal)}
            className="inline-flex items-center gap-1 bg-[#141413] px-3 py-1 text-xs font-medium text-[#FAF9F6] hover:bg-[#1D4ED8]"
          >
            <span>Enter (↵)</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
