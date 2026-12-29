'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';

interface ScratchRevealDateCardProps {
  dateText: string;
  subtitle?: string;
  coupleNames?: string;
  isBn?: boolean;
  compact?: boolean;
  onRevealed?: () => void;
}

const BURST_PARTICLES = Array.from({ length: 14 }).map((_, idx) => {
  const angle = (idx / 14) * Math.PI * 2;
  const dist = 56 + (idx % 3) * 28;
  return {
    id: idx,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist,
    size: idx % 2 === 0 ? 7 : 5,
    color: idx % 3 === 0 ? '#FFE8A3' : idx % 3 === 1 ? '#D8A640' : '#F4C2C2',
  };
});

/**
 * Interactive HTML5 Canvas metallic brushed-gold foil Scratch-to-Reveal Date Card.
 * Works smoothly with mouse and touch pointer events; auto-reveals once >= 40%
 * of the foil is scratched away and plays a celebratory sparkle burst.
 */
export function ScratchRevealDateCard({
  dateText,
  subtitle,
  coupleNames,
  isBn = true,
  compact = false,
  onRevealed,
}: ScratchRevealDateCardProps) {
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawingRef = React.useRef(false);
  const moveCounterRef = React.useRef(0);
  const revealedRef = React.useRef(false);
  const [revealed, setRevealed] = React.useState(false);
  const [progressPct, setProgressPct] = React.useState(0);

  const paintFoil = React.useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const w = Math.max(Math.round(rect.width), 240);
    const h = Math.max(Math.round(rect.height), 130);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Metallic brushed champagne-gold gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#B9872C');
    grad.addColorStop(0.24, '#F5D98B');
    grad.addColorStop(0.48, '#C99A3B');
    grad.addColorStop(0.72, '#FAE7B0');
    grad.addColorStop(1, '#A97822');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal brushed-foil shimmer grain
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,250,232,0.16)' : 'rgba(98,66,14,0.08)';
      ctx.fillRect(0, y, w, 1);
    }

    // Fine inner gilded frame border
    ctx.strokeStyle = 'rgba(255,248,220,0.65)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Tiny foil sparkle diamonds
    const stars = [
      [26, 26], [w - 28, 28], [32, h - 26], [w - 30, h - 28],
    ];
    ctx.fillStyle = 'rgba(255,252,235,0.75)';
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6);
      ctx.lineTo(sx + 4, sy);
      ctx.lineTo(sx, sy + 6);
      ctx.lineTo(sx - 4, sy);
      ctx.closePath();
      ctx.fill();
    }

    // Centered prompt text on the foil
    ctx.fillStyle = '#4A2B0E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = compact
      ? '700 13px "Noto Sans Bengali", sans-serif'
      : '700 14px "Noto Sans Bengali", sans-serif';
    ctx.fillText(
      isBn ? '✨ আঙুল বা মাউস দিয়ে ঘষে দেখুন ✨' : '✨ Scratch foil to reveal date ✨',
      w / 2,
      h / 2 - 8
    );
    ctx.font = '500 10.5px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = 'rgba(74,43,14,0.78)';
    ctx.fillText(
      isBn ? 'বিশেষ তারিখটি লুকানো আছে' : 'Our wedding date awaits inside',
      w / 2,
      h / 2 + 13
    );
  }, [compact, isBn]);

  React.useEffect(() => {
    paintFoil();
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const ro = new ResizeObserver(() => {
      if (!revealedRef.current) paintFoil();
    });
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [paintFoil]);

  const finishReveal = React.useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    setProgressPct(100);
    onRevealed?.();
  }, [onRevealed]);

  const measureScratched = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    if (!width || !height) return;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    const stride = 24;
    for (let i = 3; i < data.length; i += 4 * stride) {
      total++;
      if (data[i] < 128) cleared++;
    }
    const ratio = total > 0 ? cleared / total : 0;
    const pct = Math.min(100, Math.round(ratio * 100));
    setProgressPct(pct);
    if (ratio >= 0.4) {
      finishReveal();
    }
  }, [finishReveal]);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(rect.width, 1);
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    const r = 24 * dpr;
    const brush = ctx.createRadialGradient(x, y, r * 0.25, x, y, r);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(0.75, 'rgba(0,0,0,0.92)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    moveCounterRef.current += 1;
    if (moveCounterRef.current % 6 === 0) {
      measureScratched();
    }
  };

  return (
    <div className="w-full max-w-[320px] mx-auto space-y-2.5">
      <div
        ref={wrapperRef}
        className={`relative w-full overflow-hidden rounded-2xl border-2 border-[#CFA34B] bg-gradient-to-br from-[#FFFDF7] via-[#FAF1DE] to-[#F3E2BE] shadow-[0_18px_40px_-14px_rgba(92,58,18,0.42)] select-none ${
          compact ? 'min-h-[138px]' : 'min-h-[158px]'
        }`}
      >
        {/* Double inner gold frame underneath */}
        <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#DFC078]/80" />

        {/* Revealed Treasure Content */}
        <div className="relative z-0 flex h-full w-full flex-col items-center justify-center px-5 py-6 text-center space-y-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#7A1E24]/10 px-3 py-0.5 font-bengali text-[10px] font-bold text-[#7A1E24]">
            <Sparkles className="h-3 w-3 text-[#C2902E]" />
            {subtitle || (isBn ? 'শুভ তারিখ নির্ধারিত!' : 'Save the Date!')}
          </span>
          <p className="font-bn-serif text-2xl sm:text-[1.65rem] font-bold text-[#5E1A1E] leading-tight">
            {dateText}
          </p>
          {coupleNames && (
            <p className="font-bengali text-xs font-semibold text-[#8A5D28]">
              {coupleNames}
            </p>
          )}
        </div>

        {/* Live Scratchable Gold-Foil Canvas Layer */}
        <AnimatePresence>
          {!revealed && (
            <motion.canvas
              ref={canvasRef}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute inset-0 z-10 h-full w-full cursor-crosshair touch-none"
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                drawingRef.current = true;
                (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
                eraseAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current) return;
                eraseAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
                measureScratched();
              }}
              onPointerCancel={() => {
                drawingRef.current = false;
              }}
            />
          )}
        </AnimatePresence>

        {/* Celebration Golden Sparkle Burst on Reveal */}
        <AnimatePresence>
          {revealed && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
              {BURST_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: p.dx, y: p.dy, scale: [1, 1.3, 0], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute rounded-full shadow-sm"
                  style={{ width: p.size, height: p.size, backgroundColor: p.color }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle status / accessible reveal button */}
      <div className="flex items-center justify-between px-1 text-[10.5px] font-bengali text-[#7A5B3D]">
        <span>
          {revealed
            ? isBn ? '✨ তারিখটি প্রকাশিত হয়েছে!' : '✨ Date revealed!'
            : progressPct > 0
              ? isBn ? `${progressPct}% ঘষা হয়েছে` : `${progressPct}% scratched`
              : isBn ? 'আঙুল বা মাউস টেনে ঘষুন' : 'Drag across gold foil'}
        </span>
        {!revealed && (
          <button
            type="button"
            onClick={finishReveal}
            className="inline-flex items-center gap-1 font-semibold text-[#7A1E24] hover:underline"
          >
            <Eye className="h-3 w-3" />
            {isBn ? 'সরাসরি দেখুন' : 'Reveal now'}
          </button>
        )}
      </div>
    </div>
  );
}
