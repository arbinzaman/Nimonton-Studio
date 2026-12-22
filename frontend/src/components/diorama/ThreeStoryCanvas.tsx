'use client';

import * as React from 'react';
import * as THREE from 'three';

export type StoryCanvasVariant =
  | 'crimson-ribbon'
  | 'dhaka-twilight'
  | 'kraft-bokeh'
  | 'festival-lanterns';

function makeGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.4, mid);
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Scroll-synced, pointer-parallax Three.js WebGL 3D scene layer providing true
 * volumetric depth behind storytelling invitations:
 * - `crimson-ribbon`: 3D braided silk TubeGeometry ribbon + fine gold zari strand + tumbling petals
 * - `dhaka-twilight`: Horizontal-panning Old Dhaka warm lanterns shifting into Modern Dhaka Hatirjheel teal/gold sparkles
 * - `kraft-bokeh`: Warm candlelit golden bokeh orbs & drifting gold-leaf diamonds
 * - `festival-lanterns`: Rising translucent 3D paper fanush cylinders
 */
export function ThreeStoryCanvas({
  variant,
  progressRef,
  className = '',
}: {
  variant: StoryCanvasVariant;
  progressRef?: React.MutableRefObject<number>;
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    const disposables: Array<{ dispose: () => void }> = [];

    // Lighting for 3D meshes
    const ambient = new THREE.AmbientLight(0xfff4e0, 0.85);
    const keyLight = new THREE.PointLight(0xffd27d, 2.2, 40);
    keyLight.position.set(3, 5, 7);
    const rimLight = new THREE.PointLight(0xd96b70, 1.4, 30);
    rimLight.position.set(-4, -3, 5);
    scene.add(ambient, keyLight, rimLight);

    // Variant-specific scene objects
    let ribbonGroup: THREE.Group | null = null;
    let petalMeshes: Array<{ mesh: THREE.Mesh; speed: number; phase: number; sway: number }> = [];
    let lanternMeshes: Array<{ mesh: THREE.Mesh; speed: number; phase: number; baseX: number }> = [];
    let diamondMeshes: Array<{ mesh: THREE.Mesh; speed: number; phase: number }> = [];
    let pointSystem: THREE.Points | null = null;
    let pointPhases: Float32Array | null = null;
    let pointSpeeds: Float32Array | null = null;

    if (variant === 'crimson-ribbon') {
      ribbonGroup = new THREE.Group();
      const mainPts: THREE.Vector3[] = [];
      const goldPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = 7.5 - t * 15;
        const x = Math.sin(t * Math.PI * 3.2) * 2.1;
        const z = Math.cos(t * Math.PI * 2.6) * 0.9 - 1.1;
        mainPts.push(new THREE.Vector3(x, y, z));
        goldPts.push(new THREE.Vector3(x + 0.14, y + 0.06, z + 0.16));
      }
      const mainCurve = new THREE.CatmullRomCurve3(mainPts);
      const mainGeo = new THREE.TubeGeometry(mainCurve, 96, 0.055, 8, false);
      const mainMat = new THREE.MeshStandardMaterial({
        color: 0x9e2228,
        roughness: 0.35,
        metalness: 0.25,
        transparent: true,
        opacity: 0.72,
      });
      ribbonGroup.add(new THREE.Mesh(mainGeo, mainMat));

      const goldCurve = new THREE.CatmullRomCurve3(goldPts);
      const goldGeo = new THREE.TubeGeometry(goldCurve, 80, 0.018, 6, false);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xdcb45c,
        roughness: 0.25,
        metalness: 0.75,
        transparent: true,
        opacity: 0.8,
      });
      ribbonGroup.add(new THREE.Mesh(goldGeo, goldMat));
      scene.add(ribbonGroup);
      disposables.push(mainGeo, mainMat, goldGeo, goldMat);

      // 3D tumbling crimson & blush petals
      const pGeo = new THREE.PlaneGeometry(0.24, 0.15);
      const pMatA = new THREE.MeshStandardMaterial({
        color: 0xc84b52,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
        roughness: 0.6,
      });
      const pMatB = new THREE.MeshStandardMaterial({
        color: 0xe6c37a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
        roughness: 0.3,
        metalness: 0.5,
      });
      disposables.push(pGeo, pMatA, pMatB);

      petalMeshes = Array.from({ length: 18 }).map((_, idx) => {
        const mesh = new THREE.Mesh(pGeo, idx % 3 === 0 ? pMatB : pMatA);
        mesh.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 11,
          (Math.random() - 0.5) * 3
        );
        mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        scene.add(mesh);
        return {
          mesh,
          speed: 0.008 + Math.random() * 0.01,
          phase: Math.random() * Math.PI * 2,
          sway: 0.4 + Math.random() * 0.7,
        };
      });
    } else if (variant === 'dhaka-twilight') {
      // Wide horizontal cloud of warm Old Dhaka marigold orbs on left -> Hatirjheel teal/gold sparkles on right
      const count = 88;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      pointPhases = new Float32Array(count);
      pointSpeeds = new Float32Array(count);

      const cWarm = new THREE.Color('#ffcb6b');
      const cMarigold = new THREE.Color('#eb8334');
      const cTeal = new THREE.Color('#7de3db');
      const cGold = new THREE.Color('#ffe8a3');

      for (let i = 0; i < count; i++) {
        const x = -4 + Math.random() * 17; // pans across 0..8 camera travel
        const y = (Math.random() - 0.5) * 9;
        const z = -2.5 + Math.random() * 4.5;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        const isModernSide = x > 6.2 && x < 10.5;
        const col = isModernSide
          ? i % 2 === 0
            ? cTeal
            : cGold
          : i % 2 === 0
            ? cWarm
            : cMarigold;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
        pointPhases[i] = Math.random() * Math.PI * 2;
        pointSpeeds[i] = 0.004 + Math.random() * 0.008;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const tex = makeGlowTexture(
        'rgba(255,255,255,0.95)',
        'rgba(255,235,190,0.45)',
        'rgba(255,220,160,0)'
      );
      const mat = new THREE.PointsMaterial({
        size: 0.42,
        map: tex,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
      });
      pointSystem = new THREE.Points(geo, mat);
      scene.add(pointSystem);
      disposables.push(geo, mat, tex);
    } else if (variant === 'kraft-bokeh') {
      const count = 48;
      const positions = new Float32Array(count * 3);
      pointPhases = new Float32Array(count);
      pointSpeeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = -2 + Math.random() * 3.5;
        pointPhases[i] = Math.random() * Math.PI * 2;
        pointSpeeds[i] = 0.003 + Math.random() * 0.005;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const tex = makeGlowTexture(
        'rgba(255,244,210,0.95)',
        'rgba(232,188,92,0.48)',
        'rgba(204,148,58,0)'
      );
      const mat = new THREE.PointsMaterial({
        size: 0.65,
        map: tex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.65,
      });
      pointSystem = new THREE.Points(geo, mat);
      scene.add(pointSystem);
      disposables.push(geo, mat, tex);

      // Tiny tumbling gold-leaf diamonds
      const dGeo = new THREE.OctahedronGeometry(0.11, 0);
      const dMat = new THREE.MeshStandardMaterial({
        color: 0xe6be63,
        metalness: 0.85,
        roughness: 0.22,
        transparent: true,
        opacity: 0.72,
      });
      disposables.push(dGeo, dMat);
      diamondMeshes = Array.from({ length: 10 }).map(() => {
        const mesh = new THREE.Mesh(dGeo, dMat);
        mesh.position.set(
          (Math.random() - 0.5) * 7,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 2
        );
        scene.add(mesh);
        return { mesh, speed: 0.006 + Math.random() * 0.006, phase: Math.random() * Math.PI * 2 };
      });
    } else {
      // festival-lanterns
      const lGeo = new THREE.CylinderGeometry(0.22, 0.14, 0.36, 10, 1, false);
      const lMat = new THREE.MeshStandardMaterial({
        color: 0xffc166,
        emissive: 0xff8c2b,
        emissiveIntensity: 0.7,
        roughness: 0.45,
        transparent: true,
        opacity: 0.82,
      });
      disposables.push(lGeo, lMat);
      lanternMeshes = Array.from({ length: 12 }).map(() => {
        const mesh = new THREE.Mesh(lGeo, lMat);
        const baseX = (Math.random() - 0.5) * 7.5;
        mesh.position.set(baseX, (Math.random() - 0.5) * 10, -2 + Math.random() * 3);
        scene.add(mesh);
        return { mesh, speed: 0.012 + Math.random() * 0.01, phase: Math.random() * Math.PI * 2, baseX };
      });
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.65;
      pointerY = -((e.clientY - rect.top) / rect.height - 0.5) * 0.45;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const prog = progressRef ? Math.max(0, Math.min(1, progressRef.current)) : 0;

      if (ribbonGroup) {
        ribbonGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.14 + prog * Math.PI * 0.35;
        ribbonGroup.position.y = (prog - 0.5) * 1.4;
      }

      for (const p of petalMeshes) {
        p.mesh.position.y -= p.speed;
        p.mesh.position.x += Math.sin(elapsed * p.sway + p.phase) * 0.005;
        p.mesh.rotation.x += 0.012;
        p.mesh.rotation.z += 0.009;
        if (p.mesh.position.y < -6.2) p.mesh.position.y = 6.2;
      }

      for (const d of diamondMeshes) {
        d.mesh.position.y += Math.sin(elapsed * 0.8 + d.phase) * 0.004;
        d.mesh.rotation.x += d.speed;
        d.mesh.rotation.y += d.speed * 1.4;
      }

      for (const l of lanternMeshes) {
        l.mesh.position.y += l.speed;
        l.mesh.position.x = l.baseX + Math.sin(elapsed * 0.7 + l.phase) * 0.25;
        l.mesh.rotation.y += 0.008;
        if (l.mesh.position.y > 6.5) l.mesh.position.y = -6.5;
      }

      if (pointSystem && pointPhases && pointSpeeds) {
        const attr = pointSystem.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          let y = attr.getY(i);
          y += pointSpeeds[i];
          const x = attr.getX(i) + Math.sin(elapsed * 0.65 + pointPhases[i]) * 0.0025;
          if (y > 5.2) y = -5.2;
          attr.setXY(i, x, y);
        }
        attr.needsUpdate = true;
      }

      // Smooth scroll-linked camera travel for Old-to-Modern Dhaka panorama
      const targetCamX =
        variant === 'dhaka-twilight' ? prog * 8.2 + pointerX * 0.6 : pointerX * 0.8;
      const targetCamY =
        variant === 'dhaka-twilight' ? pointerY * 0.35 : (0.5 - prog) * 0.4 + pointerY * 0.5;
      camera.position.x += (targetCamX - camera.position.x) * 0.07;
      camera.position.y += (targetCamY - camera.position.y) * 0.07;
      camera.lookAt(camera.position.x, camera.position.y * 0.3, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant, progressRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
