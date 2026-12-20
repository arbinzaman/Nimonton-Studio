'use client';

import * as React from 'react';
import * as THREE from 'three';

export type ParticleMode = 'petals' | 'fireflies' | 'lanterns' | 'marigold';

function createSoftCircleTexture(innerColor: string, outerColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, innerColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

const MODE_PALETTES: Record<ParticleMode, { inner: string; outer: string; count: number; speedY: number; size: number }> = {
  petals: {
    inner: 'rgba(255, 248, 240, 0.88)',
    outer: 'rgba(255, 235, 224, 0)',
    count: 38,
    speedY: -0.008,
    size: 0.22,
  },
  fireflies: {
    inner: 'rgba(255, 224, 140, 0.95)',
    outer: 'rgba(218, 168, 72, 0)',
    count: 46,
    speedY: 0.004,
    size: 0.24,
  },
  lanterns: {
    inner: 'rgba(255, 206, 120, 0.95)',
    outer: 'rgba(235, 130, 48, 0)',
    count: 34,
    speedY: 0.011,
    size: 0.34,
  },
  marigold: {
    inner: 'rgba(255, 198, 72, 0.92)',
    outer: 'rgba(232, 126, 30, 0)',
    count: 42,
    speedY: -0.01,
    size: 0.25,
  },
};

/**
 * Lightweight, SSR-safe Three.js WebGL particle layer providing live 3D depth
 * (drifting petals, golden fireflies, rising sky lanterns, marigold blossoms)
 * inside 3D storybook invitations and hero dioramas.
 */
export function ThreeAtmosphere({
  mode = 'petals',
  className = '',
}: {
  mode?: ParticleMode;
  className?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      // Silently skip WebGL particles on unsupported headless browsers
      return;
    }

    const palette = MODE_PALETTES[mode] || MODE_PALETTES.petals;
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 7;

    const count = palette.count;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.65 + Math.random() * 0.7;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const texture = createSoftCircleTexture(palette.inner, palette.outer);
    const material = new THREE.PointsMaterial({
      size: palette.size,
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: mode === 'petals' ? THREE.NormalBlending : THREE.AdditiveBlending,
      opacity: 0.9,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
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
      const attr = geometry.getAttribute('position') as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        let x = attr.getX(i);
        let y = attr.getY(i);
        const phase = phases[i];
        const spd = speeds[i];

        y += palette.speedY * spd;
        x += Math.sin(elapsed * 0.7 + phase) * 0.004;

        if (palette.speedY > 0 && y > 6.5) {
          y = -6.5;
          x = (Math.random() - 0.5) * 10;
        } else if (palette.speedY < 0 && y < -6.5) {
          y = 6.5;
          x = (Math.random() - 0.5) * 10;
        }

        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;

      camera.position.x += (pointerX - camera.position.x) * 0.035;
      camera.position.y += (pointerY - camera.position.y) * 0.035;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
