import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function StaticPrismFallback() {
  return (
    <svg
      viewBox="0 0 320 320"
      role="img"
      aria-label="Class 10 Science prism and atomic orbital diagram"
      className="h-full w-full max-w-[320px]"
    >
      <circle cx="160" cy="160" r="118" fill="none" stroke="#E5E3DC" strokeWidth="1.5" strokeDasharray="5 5" />
      <ellipse
        cx="160"
        cy="160"
        rx="126"
        ry="46"
        transform="rotate(-24 160 160)"
        fill="none"
        stroke="#1D4ED8"
        strokeWidth="1.6"
      />
      <ellipse
        cx="160"
        cy="160"
        rx="126"
        ry="46"
        transform="rotate(34 160 160)"
        fill="none"
        stroke="#047857"
        strokeWidth="1.6"
      />
      <ellipse
        cx="160"
        cy="160"
        rx="116"
        ry="42"
        transform="rotate(86 160 160)"
        fill="none"
        stroke="#D9381E"
        strokeWidth="1.4"
      />
      <polygon
        points="160,82 224,196 96,196"
        fill="#FFFFFF"
        stroke="#141413"
        strokeWidth="2"
      />
      <line x1="56" y1="154" x2="128" y2="140" stroke="#141413" strokeWidth="2" />
      <line x1="192" y1="140" x2="274" y2="118" stroke="#1D4ED8" strokeWidth="1.75" />
      <line x1="198" y1="152" x2="278" y2="152" stroke="#047857" strokeWidth="1.75" />
      <line x1="204" y1="164" x2="272" y2="188" stroke="#D9381E" strokeWidth="1.75" />
    </svg>
  );
}

function detectWebglSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function SciencePrismCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [webglSupported] = useState<boolean>(() => detectWebglSupport());
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !webglSupported || !hostRef.current) return;
    const container = hostRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const width = Math.max(240, container.clientWidth);
    const height = Math.max(240, container.clientHeight);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0, 7.0);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
    keyLight.position.set(4, 5, 5);
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.4);
    rimLight.position.set(-4, -3, 2);
    scene.add(ambient, keyLight, rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Core crystalline octahedron prism
    const prismGeo = new THREE.OctahedronGeometry(1.15, 0);
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.05,
      transmission: 0.35,
      transparent: true,
      opacity: 0.88,
    });
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    group.add(prismMesh);

    const edgesGeo = new THREE.EdgesGeometry(prismGeo);
    const edgesMat = new THREE.LineBasicMaterial({ color: 0x141413 });
    const prismEdges = new THREE.LineSegments(edgesGeo, edgesMat);
    prismMesh.add(prismEdges);

    // Three orbital unit rings (Chemistry #1D4ED8, Biology #047857, Physics #D9381E)
    const ringColors = [0x1d4ed8, 0x047857, 0xd9381e];
    const ringTilts: Array<[number, number, number]> = [
      [Math.PI / 3, 0.35, 0],
      [-Math.PI / 3.4, -0.4, 0.5],
      [0.25, Math.PI / 2.2, -0.4],
    ];
    const ringGeos: THREE.TorusGeometry[] = [];
    const ringMats: THREE.MeshBasicMaterial[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const rings: Array<{ pivot: THREE.Group; speed: number }> = [];

    ringColors.forEach((hex, idx) => {
      const rGeo = new THREE.TorusGeometry(1.78 + idx * 0.16, 0.016, 12, 72);
      const rMat = new THREE.MeshBasicMaterial({ color: hex });
      const ring = new THREE.Mesh(rGeo, rMat);

      const electron = new THREE.Mesh(nodeGeo, rMat);
      electron.position.set(1.78 + idx * 0.16, 0, 0);

      const pivot = new THREE.Group();
      pivot.rotation.set(...ringTilts[idx]);
      pivot.add(ring, electron);
      group.add(pivot);

      ringGeos.push(rGeo);
      ringMats.push(rMat);
      rings.push({ pivot, speed: 0.45 + idx * 0.18 });
    });

    const timer = new THREE.Timer();
    timer.connect(document);
    let rafId = 0;

    const tick = () => {
      timer.update();
      const dt = Math.min(0.05, timer.getDelta());
      const elapsed = timer.getElapsed();

      prismMesh.rotation.y += dt * 0.45;
      prismMesh.rotation.x = Math.sin(elapsed * 0.6) * 0.18;

      rings.forEach(({ pivot, speed }) => {
        pivot.rotation.z += dt * speed;
      });

      const targetX = pointerRef.current.y * 0.28;
      const targetY = pointerRef.current.x * 0.34;
      group.rotation.x += (targetX - group.rotation.x) * 0.08;
      group.rotation.y += (targetY - group.rotation.y) * 0.08;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      timer.disconnect();
      prismGeo.dispose();
      prismMat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      nodeGeo.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, webglSupported]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hostRef.current) return;
    const rect = hostRef.current.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  if (reducedMotion || !webglSupported) {
    return (
      <div className="flex h-[280px] w-full items-center justify-center sm:h-[340px]">
        <StaticPrismFallback />
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      onPointerDown={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      onPointerCancel={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      aria-label="Interactive 3D science prism and atomic orbitals"
      className="h-[280px] w-full touch-none cursor-grab active:cursor-grabbing sm:h-[360px]"
    />
  );
}
