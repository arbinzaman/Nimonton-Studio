'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/*  Tiny Reusable Handcrafted Paper Rose SVG                                   */
/* -------------------------------------------------------------------------- */
function PaperRose({
  x,
  y,
  scale = 1,
  tone = 'ivory',
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: 'ivory' | 'blush' | 'marigold' | 'crimson';
}) {
  const palette =
    tone === 'blush'
      ? { outer: '#F3D5D2', mid: '#E8BBB6', core: '#C98982' }
      : tone === 'marigold'
        ? { outer: '#F59E0B', mid: '#D97706', core: '#B45309' }
        : tone === 'crimson'
          ? { outer: '#9E3A3E', mid: '#7E282C', core: '#5A191D' }
          : { outer: '#FAF5EC', mid: '#EDE4D5', core: '#D4C3A8' };

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r="11" fill={palette.outer} />
      <path d="M-7 -3 Q0 -11 8 -2 Q9 6 0 9 Q-9 6 -7 -3 Z" fill={palette.mid} />
      <path d="M-4 -2 Q0 -7 5 -1 Q5 4 0 5 Q-5 4 -4 -2 Z" fill={palette.outer} />
      <path d="M-2 -1 Q1 -4 3 0 Q2 3 -1 2 Z" fill={palette.core} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. Drifting Paper Clouds (soft layered cardstock with shadows)             */
/* -------------------------------------------------------------------------- */
export function DriftingPaperClouds({
  tint = '#F6F0E7',
  className = '',
}: {
  tint?: string;
  className?: string;
}) {
  const clouds = [
    { top: '12%', startX: '-8%', width: 92, duration: 26, delay: 0, opacity: 0.94 },
    { top: '19%', startX: '48%', width: 108, duration: 32, delay: -9, opacity: 0.88 },
    { top: '26%', startX: '18%', width: 84, duration: 29, delay: -4, opacity: 0.92 },
    { top: '31%', startX: '62%', width: 98, duration: 35, delay: -15, opacity: 0.86 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {clouds.map((c, idx) => (
        <motion.div
          key={idx}
          className="absolute"
          style={{
            top: c.top,
            left: c.startX,
            width: c.width,
            opacity: c.opacity,
            filter: 'drop-shadow(0 5px 5px rgba(112, 74, 52, 0.16))',
          }}
          animate={{ x: [0, 34, 0, -24, 0], y: [0, -3, 0, 2, 0] }}
          transition={{ duration: c.duration, repeat: Infinity, ease: 'easeInOut', delay: c.delay }}
        >
          <svg viewBox="0 0 120 40" className="w-full h-auto" fill="none">
            <path
              d="M14 34 H106 C113 34 114 25 106 24 C104 16 94 14 88 18 C83 6 65 4 56 14 C49 10 38 14 36 22 C28 19 20 23 19 28 C12 28 8 34 14 34 Z"
              fill={tint}
            />
            <path
              d="M22 33 H100 C105 33 106 28 100 27 C93 27 89 24 85 24 C78 24 72 20 62 22 C52 24 44 26 36 27 C27 28 18 29 22 33 Z"
              fill="rgba(255,255,255,0.45)"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Wrought-Iron Garden Gates (swing / part open on scene transition)       */
/* -------------------------------------------------------------------------- */
export function WroughtIronGates({
  parted = false,
  className = '',
}: {
  parted?: boolean;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-[16%] h-[42%] overflow-hidden ${className}`} aria-hidden="true">
      {/* Left gate wing */}
      <motion.svg
        viewBox="0 0 180 260"
        className="absolute left-[-4%] bottom-0 h-full w-[42%] origin-left"
        style={{ filter: 'drop-shadow(2px 4px 6px rgba(64, 52, 42, 0.22))' }}
        animate={parted ? { x: '-72%', rotateY: 52, opacity: 0.35 } : { x: '0%', rotateY: 0, opacity: 1 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <g stroke="#FAF5EC" strokeWidth="4.2" fill="none" strokeLinecap="round">
          <path d="M4 256 V28 Q75 18 164 62 V256" />
          <line x1="4" y1="88" x2="164" y2="88" strokeWidth="3.2" />
          <line x1="4" y1="196" x2="164" y2="196" strokeWidth="3.2" />
          {[28, 52, 76, 100, 124, 148].map((bx, i) => (
            <g key={bx}>
              <line x1={bx} y1={34 + i * 5} x2={bx} y2="256" strokeWidth="2.8" />
              <circle cx={bx} cy={28 + i * 5} r="3.4" fill="#FAF5EC" stroke="none" />
            </g>
          ))}
          <path d="M28 142 Q64 110 100 142 Q128 166 148 134" strokeWidth="2.2" />
        </g>
      </motion.svg>

      {/* Right gate wing */}
      <motion.svg
        viewBox="0 0 180 260"
        className="absolute right-[-4%] bottom-0 h-full w-[42%] origin-right"
        style={{ filter: 'drop-shadow(-2px 4px 6px rgba(64, 52, 42, 0.22))' }}
        animate={parted ? { x: '72%', rotateY: -52, opacity: 0.35 } : { x: '0%', rotateY: 0, opacity: 1 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <g stroke="#FAF5EC" strokeWidth="4.2" fill="none" strokeLinecap="round" transform="translate(180 0) scale(-1 1)">
          <path d="M4 256 V28 Q75 18 164 62 V256" />
          <line x1="4" y1="88" x2="164" y2="88" strokeWidth="3.2" />
          <line x1="4" y1="196" x2="164" y2="196" strokeWidth="3.2" />
          {[28, 52, 76, 100, 124, 148].map((bx, i) => (
            <g key={bx}>
              <line x1={bx} y1={34 + i * 5} x2={bx} y2="256" strokeWidth="2.8" />
              <circle cx={bx} cy={28 + i * 5} r="3.4" fill="#FAF5EC" stroke="none" />
            </g>
          ))}
          <path d="M28 142 Q64 110 100 142 Q128 166 148 134" strokeWidth="2.2" />
        </g>
      </motion.svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Swaying Botanical Papercut Frame (trees, vines, white roses, hills)     */
/* -------------------------------------------------------------------------- */
export function SwayingBotanicalFrame({
  parted = false,
  tone = 'ivory',
  showHills = true,
  className = '',
}: {
  parted?: boolean;
  tone?: 'ivory' | 'blush' | 'marigold';
  showHills?: boolean;
  className?: string;
}) {
  const leafDark = tone === 'marigold' ? '#4F6B46' : '#6A836B';
  const leafMid = tone === 'marigold' ? '#6D8A5E' : '#8BA388';
  const leafLight = tone === 'marigold' ? '#91AE7F' : '#B2C3AD';
  const trunk = '#B89E82';
  const roseTone = tone === 'blush' ? 'blush' : tone === 'marigold' ? 'marigold' : 'ivory';

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {/* LEFT TREE & HANGING VINE */}
      <motion.div
        className="absolute left-[-6%] top-[-2%] bottom-[8%] w-[46%] origin-bottom-left"
        style={{ filter: 'drop-shadow(5px 6px 10px rgba(48, 60, 44, 0.25))' }}
        animate={
          parted
            ? { x: '-38%', rotate: -6 }
            : { x: 0, rotate: [0, 1.5, -0.8, 1.2, 0] }
        }
        transition={
          parted
            ? { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
            : { duration: 7.5, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <svg viewBox="0 0 210 580" className="h-full w-full" preserveAspectRatio="xMinYMin slice">
          {/* Tree trunk & arching branch */}
          <path d="M18 580 C16 420 26 240 16 140 C12 96 68 58 148 34" stroke={trunk} strokeWidth="18" fill="none" strokeLinecap="round" />
          <path d="M22 180 C62 150 96 130 132 108" stroke={trunk} strokeWidth="9" fill="none" strokeLinecap="round" />
          {/* Background deep sage foliage */}
          <path d="M-10 0 H185 C170 46 138 66 105 88 C75 110 70 155 48 195 C30 228 24 275 34 328 C16 365 6 410 -10 430 Z" fill={leafDark} />
          {/* Mid sage layered leaf clusters */}
          <motion.g
            animate={{ rotate: [-1.2, 1.8, -1.2] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '45px 80px' }}
          >
            <path d="M-10 0 H148 C132 34 106 48 84 68 C58 92 48 124 22 146 L-10 150 Z" fill={leafMid} />
            {[
              [42, 34, 1.05],
              [78, 22, 0.88],
              [28, 72, 0.92],
              [62, 62, 0.8],
              [108, 38, 0.72],
            ].map(([rx, ry, sc], i) => (
              <PaperRose key={i} x={rx} y={ry} scale={sc} tone={roseTone} />
            ))}
          </motion.g>
          {/* Hanging left sage vine */}
          <motion.g
            animate={{ rotate: [-2.2, 2.5, -2.2] }}
            transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '30px 140px' }}
          >
            <path d="M26 140 Q38 250 28 360 Q22 435 38 500" stroke={leafMid} strokeWidth="3.5" fill="none" />
            {[160, 198, 236, 274, 312, 350, 388, 426, 464].map((vy, i) => {
              const side = i % 2 === 0 ? 1 : -1;
              return (
                <ellipse
                  key={vy}
                  cx={30 + side * 14}
                  cy={vy}
                  rx="13"
                  ry="6.5"
                  transform={`rotate(${side * -28} ${30 + side * 14} ${vy})`}
                  fill={i % 3 === 0 ? leafLight : leafMid}
                />
              );
            })}
            <PaperRose x={24} y={248} scale={0.68} tone={roseTone} />
            <PaperRose x={34} y={372} scale={0.74} tone={roseTone} />
          </motion.g>
          {/* Lower shrub */}
          <path d="M-10 290 C28 292 58 320 66 365 C76 410 52 470 72 520 L-10 580 Z" fill={leafLight} opacity="0.95" />
          <PaperRose x={36} y={470} scale={0.82} tone={roseTone} />
          <PaperRose x={54} y={512} scale={0.7} tone={roseTone} />
        </svg>
      </motion.div>

      {/* RIGHT TREE & HANGING VINE */}
      <motion.div
        className="absolute right-[-6%] top-[-2%] bottom-[8%] w-[46%] origin-bottom-right"
        style={{ filter: 'drop-shadow(-5px 6px 10px rgba(48, 60, 44, 0.25))' }}
        animate={
          parted
            ? { x: '38%', rotate: 6 }
            : { x: 0, rotate: [0, -1.6, 0.9, -1.1, 0] }
        }
        transition={
          parted
            ? { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
            : { duration: 8.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }
        }
      >
        <svg viewBox="0 0 210 580" className="h-full w-full" preserveAspectRatio="xMaxYMin slice">
          <g transform="translate(210 0) scale(-1 1)">
            <path d="M18 580 C16 420 26 240 16 140 C12 96 68 58 148 34" stroke={trunk} strokeWidth="18" fill="none" strokeLinecap="round" />
            <path d="M22 180 C62 150 96 130 132 108" stroke={trunk} strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M-10 0 H185 C170 46 138 66 105 88 C75 110 70 155 48 195 C30 228 24 275 34 328 C16 365 6 410 -10 430 Z" fill={leafDark} />
            <motion.g
              animate={{ rotate: [1.4, -1.6, 1.4] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '45px 80px' }}
            >
              <path d="M-10 0 H148 C132 34 106 48 84 68 C58 92 48 124 22 146 L-10 150 Z" fill={leafMid} />
              {[
                [46, 36, 1.0],
                [86, 26, 0.85],
                [32, 76, 0.92],
                [72, 66, 0.78],
                [112, 42, 0.72],
              ].map(([rx, ry, sc], i) => (
                <PaperRose key={i} x={rx} y={ry} scale={sc} tone={roseTone} />
              ))}
            </motion.g>
            <motion.g
              animate={{ rotate: [2.4, -2.2, 2.4] }}
              transition={{ duration: 6.7, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '30px 140px' }}
            >
              <path d="M26 140 Q38 250 28 360 Q22 435 38 500" stroke={leafMid} strokeWidth="3.5" fill="none" />
              {[168, 206, 244, 282, 320, 358, 396, 434, 472].map((vy, i) => {
                const side = i % 2 === 0 ? 1 : -1;
                return (
                  <ellipse
                    key={vy}
                    cx={30 + side * 14}
                    cy={vy}
                    rx="13"
                    ry="6.5"
                    transform={`rotate(${side * -28} ${30 + side * 14} ${vy})`}
                    fill={i % 3 === 0 ? leafLight : leafMid}
                  />
                );
              })}
              <PaperRose x={24} y={288} scale={0.68} tone={roseTone} />
              <PaperRose x={34} y={412} scale={0.76} tone={roseTone} />
            </motion.g>
            <path d="M-10 290 C28 292 58 320 66 365 C76 410 52 470 72 520 L-10 580 Z" fill={leafLight} opacity="0.95" />
            <PaperRose x={34} y={468} scale={0.8} tone={roseTone} />
          </g>
        </svg>
      </motion.div>

      {/* BOTTOM ROLLING SAGE HILLS & WHITE FLOWER BEDS */}
      {showHills && (
        <motion.div
          className="absolute inset-x-0 bottom-[-2%] h-[28%]"
          style={{ filter: 'drop-shadow(0 -5px 8px rgba(48, 60, 44, 0.22))' }}
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg viewBox="0 0 420 180" className="h-full w-full" preserveAspectRatio="none">
            {/* Back hill */}
            <path d="M0 95 Q95 36 210 88 Q325 40 420 82 V180 H0 Z" fill={leafLight} />
            {/* Front hill left */}
            <path d="M-10 112 Q85 52 225 140 L215 180 H-10 Z" fill={leafMid} />
            {/* Front hill right */}
            <path d="M195 146 Q315 58 430 118 V180 H195 Z" fill={leafDark} />
            {/* Tiny leaf blades */}
            {[
              [24, 108, 12], [58, 92, -8], [108, 102, 10], [156, 128, -14],
              [274, 118, 12], [326, 98, -10], [374, 106, 8],
            ].map(([bx, by, rot], idx) => (
              <ellipse key={idx} cx={bx} cy={by} rx="18" ry="6" transform={`rotate(${rot} ${bx} ${by})`} fill={idx % 2 === 0 ? leafLight : leafDark} opacity="0.85" />
            ))}
            {/* Flower beds */}
            <PaperRose x={34} y={122} scale={1.18} tone={roseTone} />
            <PaperRose x={72} y={136} scale={0.95} tone={roseTone} />
            <PaperRose x={118} y={148} scale={0.86} tone={roseTone} />
            <PaperRose x={148} y={126} scale={0.72} tone={roseTone} />
            <PaperRose x={278} y={134} scale={0.85} tone={roseTone} />
            <PaperRose x={316} y={146} scale={1.08} tone={roseTone} />
            <PaperRose x={364} y={122} scale={1.25} tone={roseTone} />
            <PaperRose x={392} y={150} scale={0.88} tone={roseTone} />
          </svg>
        </motion.div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Flowing Layered Paper River + Bobbing Lotuses                           */
/* -------------------------------------------------------------------------- */
export function FlowingPaperRiver({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-[32%] overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 420 180" className="h-full w-full" preserveAspectRatio="none">
        <motion.path
          d="M-30 70 Q70 50 170 72 T370 70 T470 70 V180 H-30 Z"
          fill="#BDD0CE"
          animate={{ x: [0, 18, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M-40 100 Q60 120 160 98 T360 102 T480 98 V180 H-40 Z"
          fill="#9EB9B8"
          animate={{ x: [0, -22, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M-30 132 Q80 112 190 134 T390 130 T470 136 V180 H-30 Z"
          fill="#80A3A4"
          animate={{ x: [0, 14, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      {/* Two bobbing paper lotuses */}
      {[
        { left: '16%', bottom: '28%', scale: 0.9, delay: 0 },
        { left: '72%', bottom: '22%', scale: 0.78, delay: 1.4 },
      ].map((lotus, idx) => (
        <motion.div
          key={idx}
          className="absolute"
          style={{ left: lotus.left, bottom: lotus.bottom, width: 42 * lotus.scale }}
          animate={{ y: [0, -4, 0], x: [0, idx === 0 ? 5 : -5, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: lotus.delay }}
        >
          <svg viewBox="0 0 60 32" fill="none">
            <ellipse cx="30" cy="24" rx="22" ry="6" fill="#6F8C74" />
            <path d="M18 22 Q20 10 30 6 Q40 10 42 22 Z" fill="#F2CDD0" />
            <path d="M22 22 Q26 11 30 4 Q34 11 38 22 Z" fill="#FAF0EE" />
            <circle cx="30" cy="18" r="2.6" fill="#E6B84D" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Parting Velvet Curtains + Swaying Fairy-Light Arcs                      */
/* -------------------------------------------------------------------------- */
export function PartingVelvetCurtains({
  open = true,
  className = '',
}: {
  open?: boolean;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {/* Top swaying golden fairy-light garlands */}
      <motion.svg
        viewBox="0 0 420 90"
        className="absolute inset-x-0 top-0 w-full h-24 z-10"
        animate={{ rotate: [-0.8, 0.8, -0.8] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
      >
        <path d="M-8 10 Q105 68 210 20 Q315 68 428 10" stroke="rgba(245, 212, 134, 0.72)" strokeWidth="1.4" fill="none" />
        {[28, 66, 108, 152, 194, 232, 274, 318, 360, 396].map((lx, idx) => {
          const ly =
            idx < 5
              ? 18 + Math.sin((idx / 4) * Math.PI) * 32
              : 18 + Math.sin(((idx - 5) / 4) * Math.PI) * 32;
          return (
            <motion.circle
              key={lx}
              cx={lx}
              cy={ly}
              r="3.4"
              fill="#FFE9A8"
              animate={{ opacity: [0.55, 1, 0.65], r: [3.0, 4.1, 3.0] }}
              transition={{ duration: 2.2 + (idx % 3) * 0.6, repeat: Infinity, delay: idx * 0.18 }}
              style={{ filter: 'drop-shadow(0 0 5px #FFD466)' }}
            />
          );
        })}
      </motion.svg>

      {/* Left velvet curtain */}
      <motion.div
        className="absolute top-0 bottom-0 left-0 w-[52%] z-20"
        style={{
          background:
            'repeating-linear-gradient(90deg, #54161B 0px, #7A232A 18px, #471115 36px, #6E1F25 54px)',
          boxShadow: 'inset -10px 0 22px rgba(24,4,6,0.55), 8px 0 24px rgba(0,0,0,0.45)',
          borderRight: '3px solid #D4AC5E',
        }}
        initial={{ x: '0%' }}
        animate={{ x: open ? '-78%' : '0%' }}
        transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute right-0 top-[44%] h-3 w-12 bg-gradient-to-l from-[#E8C87A] to-[#B0832F] rounded-l-full shadow-md" />
      </motion.div>

      {/* Right velvet curtain */}
      <motion.div
        className="absolute top-0 bottom-0 right-0 w-[52%] z-20"
        style={{
          background:
            'repeating-linear-gradient(90deg, #6E1F25 0px, #471115 18px, #7A232A 36px, #54161B 54px)',
          boxShadow: 'inset 10px 0 22px rgba(24,4,6,0.55), -8px 0 24px rgba(0,0,0,0.45)',
          borderLeft: '3px solid #D4AC5E',
        }}
        initial={{ x: '0%' }}
        animate={{ x: open ? '78%' : '0%' }}
        transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute left-0 top-[44%] h-3 w-12 bg-gradient-to-r from-[#E8C87A] to-[#B0832F] rounded-r-full shadow-md" />
      </motion.div>

      {/* Top scalloped crimson valance */}
      <div className="absolute inset-x-0 top-0 h-10 z-30 pointer-events-none">
        <svg viewBox="0 0 420 44" className="w-full h-full" preserveAspectRatio="none">
          <path d="M0 0 H420 V18 Q385 44 350 18 Q315 44 280 18 Q245 44 210 18 Q175 44 140 18 Q105 44 70 18 Q35 44 0 18 Z" fill="#631B20" stroke="#D4AC5E" strokeWidth="1.6" />
        </svg>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Swinging Antique Brass Lanterns (Mehendi Courtyard)                     */
/* -------------------------------------------------------------------------- */
export function SwingingBrassLanterns({ className = '' }: { className?: string }) {
  const lanterns = [
    { left: '16%', cord: 54, scale: 0.92, dur: 4.1, angle: 6 },
    { left: '50%', cord: 34, scale: 1.05, dur: 4.8, angle: -5 },
    { left: '80%', cord: 68, scale: 0.88, dur: 3.9, angle: 7 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 h-44 ${className}`} aria-hidden="true">
      {lanterns.map((l, idx) => (
        <motion.div
          key={idx}
          className="absolute top-0 -translate-x-1/2 origin-top flex flex-col items-center"
          style={{ left: l.left }}
          animate={{ rotate: [l.angle, -l.angle, l.angle] }}
          transition={{ duration: l.dur, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.4 }}
        >
          <div className="w-[2px] bg-[#A98440]" style={{ height: l.cord }} />
          <svg
            viewBox="0 0 46 74"
            style={{ width: 42 * l.scale, filter: 'drop-shadow(0 6px 12px rgba(245, 180, 68, 0.45))' }}
          >
            <path d="M18 4 Q23 -1 28 4 L31 12 H15 Z" fill="#B68B3C" />
            <path d="M11 16 L23 8 L35 16 Z" fill="#9E742E" />
            <rect x="13" y="16" width="20" height="32" rx="4" fill="#FFF3C8" stroke="#9E742E" strokeWidth="2.5" />
            <motion.ellipse
              cx="23"
              cy="33"
              rx="6.5"
              ry="10"
              fill="#FFC758"
              animate={{ opacity: [0.65, 1, 0.72], scaleY: [0.92, 1.08, 0.94] }}
              transition={{ duration: 1.8 + idx * 0.3, repeat: Infinity }}
              style={{ transformOrigin: '23px 38px' }}
            />
            <line x1="23" y1="16" x2="23" y2="48" stroke="#9E742E" strokeWidth="1.2" />
            <path d="M11 48 L35 48 L29 56 H17 Z" fill="#9E742E" />
            <path d="M23 56 V69" stroke="#C5A059" strokeWidth="1.8" />
            <circle cx="23" cy="70" r="2.8" fill="#E3C16E" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Swinging Sculpted Ivory Paper Lanterns (Burgundy Filigree Scene)        */
/* -------------------------------------------------------------------------- */
export function SwingingPaperLanterns({ className = '' }: { className?: string }) {
  const lanterns = [
    { left: '19%', cord: 78, size: 76, dur: 4.5, angle: 6.5 },
    { left: '50%', cord: 48, size: 96, dur: 5.2, angle: -5.5 },
    { left: '81%', cord: 92, size: 72, dur: 4.1, angle: 7 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 h-[62%] ${className}`} aria-hidden="true">
      {lanterns.map((l, idx) => (
        <motion.div
          key={idx}
          className="absolute top-0 -translate-x-1/2 origin-top flex flex-col items-center"
          style={{ left: l.left }}
          animate={{ rotate: [l.angle, -l.angle, l.angle] }}
          transition={{ duration: l.dur, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.35 }}
        >
          <div className="w-[1.8px] bg-gradient-to-b from-[#EBD18E] to-[#B8903D]" style={{ height: l.cord }} />
          <div className="relative flex flex-col items-center">
            <motion.div
              className="absolute inset-0 rounded-full blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(255,214,132,0.58), rgba(255,170,74,0))' }}
              animate={{ opacity: [0.6, 0.95, 0.62], scale: [0.95, 1.12, 0.95] }}
              transition={{ duration: 2.8 + idx * 0.4, repeat: Infinity }}
            />
            <svg viewBox="0 0 80 102" style={{ width: l.size, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.4))' }}>
              <rect x="28" y="4" width="24" height="7" rx="3" fill="#C9A255" />
              <ellipse cx="40" cy="48" rx="32" ry="37" fill="#FAF2E1" stroke="#DFC9A4" strokeWidth="1.4" />
              <ellipse cx="40" cy="48" rx="22" ry="36" fill="none" stroke="#E5D1AC" strokeWidth="1.3" />
              <ellipse cx="40" cy="48" rx="11" ry="36" fill="none" stroke="#E5D1AC" strokeWidth="1.2" />
              <ellipse cx="40" cy="48" rx="14" ry="18" fill="rgba(255, 206, 108, 0.45)" />
              <rect x="29" y="83" width="22" height="7" rx="3" fill="#C9A255" />
              <path d="M40 90 V101" stroke="#D8B364" strokeWidth="2.2" />
            </svg>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Floating Glowing Sky Lanterns (Midnight Finale)                         */
/* -------------------------------------------------------------------------- */
export function FloatingSkyLanterns({ className = '' }: { className?: string }) {
  const lanterns = [
    { left: '10%', size: 28, duration: 13, delay: 0 },
    { left: '24%', size: 20, duration: 16, delay: -5 },
    { left: '38%', size: 24, duration: 14, delay: -9 },
    { left: '54%', size: 32, duration: 12, delay: -2 },
    { left: '68%', size: 22, duration: 15, delay: -7 },
    { left: '82%', size: 26, duration: 13.5, delay: -4 },
    { left: '17%', size: 16, duration: 18, delay: -11 },
    { left: '76%', size: 18, duration: 17, delay: -13 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {lanterns.map((l, idx) => (
        <motion.div
          key={idx}
          className="absolute bottom-[-40px]"
          style={{ left: l.left, width: l.size }}
          animate={{
            y: ['0%', '-660px'],
            x: [0, idx % 2 === 0 ? 18 : -16, idx % 2 === 0 ? -10 : 12, 0],
            opacity: [0, 0.95, 0.95, 0],
          }}
          transition={{ duration: l.duration, repeat: Infinity, ease: 'linear', delay: l.delay }}
        >
          <svg viewBox="0 0 36 44" fill="none" style={{ filter: 'drop-shadow(0 0 10px rgba(255,190,82,0.8))' }}>
            <path d="M8 6 Q18 1 28 6 L31 32 Q18 39 5 32 Z" fill="url(#skyLanternGrad)" />
            <ellipse cx="18" cy="31" rx="9" ry="4" fill="#FFF2BA" />
            <defs>
              <linearGradient id="skyLanternGrad" x1="18" y1="2" x2="18" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF9E3B" />
                <stop offset="0.55" stopColor="#FFD26E" />
                <stop offset="1" stopColor="#FFF6D1" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Swaying Marigold & Mango-Leaf Garlands (Holud / Festive)                */
/* -------------------------------------------------------------------------- */
export function SwayingMarigoldGarlands({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden ${className}`} aria-hidden="true">
      {/* Top arched festoon */}
      <motion.svg
        viewBox="0 0 420 90"
        className="w-full h-24"
        animate={{ rotate: [-0.9, 0.9, -0.9] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center', filter: 'drop-shadow(0 4px 6px rgba(100,56,8,0.22))' }}
      >
        <path d="M-8 8 Q105 56 210 18 Q315 56 428 8" stroke="#4F6E42" strokeWidth="4" fill="none" />
        {[24, 52, 82, 114, 146, 178, 210, 242, 274, 306, 338, 368, 396].map((gx, i) => {
          const t = i / 12;
          const gy = 14 + Math.sin(t * Math.PI * 2) * -6 + (i < 6 ? Math.sin((i / 6) * Math.PI) * 26 : Math.sin(((i - 6) / 6) * Math.PI) * 26);
          return (
            <g key={gx}>
              <ellipse cx={gx} cy={gy + 12} rx="5" ry="12" fill="#4D7340" />
              <circle cx={gx} cy={gy} r="9" fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'} />
              <circle cx={gx} cy={gy - 1} r="4.5" fill="#FDE047" />
            </g>
          );
        })}
      </motion.svg>

      {/* Vertical swaying side marigold strands */}
      {[
        { left: '6%', count: 6, dur: 4.2, angle: 3.5 },
        { left: '13%', count: 4, dur: 3.8, angle: -4 },
        { left: '87%', count: 4, dur: 4.0, angle: 4 },
        { left: '94%', count: 6, dur: 4.5, angle: -3.5 },
      ].map((s, idx) => (
        <motion.div
          key={idx}
          className="absolute top-0 origin-top flex flex-col items-center gap-1"
          style={{ left: s.left, transform: 'translateX(-50%)' }}
          animate={{ rotate: [s.angle, -s.angle, s.angle] }}
          transition={{ duration: s.dur, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.25 }}
        >
          <div className="w-[1.5px] h-5 bg-[#4F6E42]" />
          {Array.from({ length: s.count }).map((_, b) => (
            <span
              key={b}
              className="block rounded-full shadow-sm"
              style={{
                width: 15,
                height: 15,
                background:
                  b % 3 === 0
                    ? 'radial-gradient(circle at 35% 35%, #FDE047, #F59E0B)'
                    : b % 3 === 1
                      ? 'radial-gradient(circle at 35% 35%, #FDBA74, #EA580C)'
                      : 'radial-gradient(circle at 35% 35%, #FEF08A, #D97706)',
              }}
            />
          ))}
          <span className="mt-0.5 block w-3 h-3 rounded-full bg-[#B91C1C]" />
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  10. Organic Splash / Curling Parchment Wipe Transitions                    */
/* -------------------------------------------------------------------------- */
export function SceneWipeTransition({
  triggerKey,
  variant = 'splash',
}: {
  triggerKey: string | number;
  variant?: 'splash' | 'curl' | 'none';
}) {
  if (variant === 'none') return null;

  return (
    <AnimatePresence mode="wait">
      {variant === 'splash' ? (
        <motion.div
          key={`splash-${triggerKey}`}
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
          initial={{ opacity: 0.96 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="absolute inset-[-25%] rounded-[42%]"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, #FAF3E6 0%, #EFE2CD 58%, rgba(239,226,205,0) 76%)',
            }}
            initial={{ scale: 0.15, rotate: -14 }}
            animate={{ scale: 2.35, rotate: 16 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>
      ) : (
        <motion.div
          key={`curl-${triggerKey}`}
          className="pointer-events-none absolute inset-0 z-40 origin-left"
          style={{
            background:
              'linear-gradient(105deg, #F8F0E3 0%, #E7D5BA 48%, rgba(226,205,176,0.25) 85%, transparent 100%)',
            boxShadow: '18px 0 38px rgba(72,46,24,0.28)',
          }}
          initial={{ x: '0%', skewX: 0, opacity: 0.96 }}
          animate={{ x: '115%', skewX: -12, opacity: 0 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  11. Hanging Notched Cream Tag on Jute Twine                                */
/* -------------------------------------------------------------------------- */
export function SwayingWaxSealTag({
  label,
  onClick,
  className = '',
}: {
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-center origin-top cursor-pointer focus:outline-none ${className}`}
      animate={{ rotate: [-3.2, 3.2, -3.2] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.06, rotate: 0 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Twin knotted jute cords */}
      <svg viewBox="0 0 28 48" className="w-7 h-12 -mb-1.5 drop-shadow-sm" fill="none">
        <path d="M12 0 Q7 22 14 44" stroke="#9B7E58" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M16 0 Q21 22 14 44" stroke="#7E6443" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="14" cy="43" r="3" fill="#6F5637" />
      </svg>
      {/* Notched cream cardstock tag */}
      <div
        className="relative px-4 pt-5 pb-3.5 min-w-[92px] text-center shadow-[0_8px_18px_rgba(68,42,24,0.28)]"
        style={{
          background: 'linear-gradient(165deg, #FBF6EC 0%, #EFE4D1 100%)',
          clipPath: 'polygon(18% 0%, 82% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%)',
          border: '1px solid rgba(182, 152, 114, 0.45)',
        }}
      >
        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#B99E7E]/70 shadow-inner" />
        <span className="block whitespace-pre-line font-bengali text-[11px] font-semibold leading-snug text-[#4E2F1E]">
          {label}
        </span>
      </div>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/*  12. Fluttering Paper Butterflies (rapid wing-beat + gliding path)          */
/* -------------------------------------------------------------------------- */
export function FlutteringButterflies({
  tone = 'gold',
  className = '',
}: {
  tone?: 'gold' | 'blush' | 'ivory';
  className?: string;
}) {
  const c =
    tone === 'blush'
      ? { top: '#F0C0C0', bottom: '#E5A3A6', body: '#7D4B4F' }
      : tone === 'ivory'
        ? { top: '#FCF6EA', bottom: '#E8DAC1', body: '#6D5842' }
        : { top: '#F6D37B', bottom: '#E1A83E', body: '#5D3C12' };

  const butterflies = [
    { top: '24%', left: '12%', size: 22, dur: 14, dx: [0, 88, 160, 72, 0], dy: [0, -28, 12, -16, 0], delay: 0 },
    { top: '42%', left: '72%', size: 18, dur: 17, dx: [0, -76, -135, -52, 0], dy: [0, -22, 18, -14, 0], delay: -4 },
    { top: '62%', left: '18%', size: 16, dur: 15.5, dx: [0, 62, 120, 44, 0], dy: [0, -34, -10, 14, 0], delay: -7 },
    { top: '18%', left: '56%', size: 20, dur: 19, dx: [0, -54, -95, -24, 0], dy: [0, 20, -18, 8, 0], delay: -10 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {butterflies.map((b, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: b.top, left: b.left, width: b.size }}
          animate={{ x: b.dx, y: b.dy, rotate: [-12, 10, -8, 12, -12] }}
          transition={{ duration: b.dur, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
        >
          <motion.svg
            viewBox="0 0 36 28"
            className="w-full h-auto drop-shadow-sm"
            animate={{ scaleX: [1, 0.28, 1] }}
            transition={{ duration: 0.36 + (i % 2) * 0.08, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M18 14 C10 2 0 4 4 14 C6 18 13 18 18 15 Z" fill={c.top} />
            <path d="M18 15 C11 19 8 27 14 25 C17 24 18 19 18 15 Z" fill={c.bottom} />
            <path d="M18 14 C26 2 36 4 32 14 C30 18 23 18 18 15 Z" fill={c.top} />
            <path d="M18 15 C25 19 28 27 22 25 C19 24 18 19 18 15 Z" fill={c.bottom} />
            <rect x="17" y="8" width="2" height="12" rx="1" fill={c.body} />
          </motion.svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  13. Gliding Paper Doves / Songbirds                                        */
/* -------------------------------------------------------------------------- */
export function GlidingSongbirds({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-[8%] h-32 overflow-hidden ${className}`} aria-hidden="true">
      {[
        { y: 12, dur: 18, delay: 0, scale: 1 },
        { y: 46, dur: 22, delay: -8, scale: 0.8 },
      ].map((bird, idx) => (
        <motion.div
          key={idx}
          className="absolute left-[-12%]"
          style={{ top: bird.y, width: 34 * bird.scale }}
          animate={{ x: ['0%', '480px'], y: [0, -10, 6, -8, 0] }}
          transition={{ duration: bird.dur, repeat: Infinity, ease: 'linear', delay: bird.delay }}
        >
          <motion.svg
            viewBox="0 0 44 24"
            fill="none"
            className="w-full h-auto drop-shadow"
            animate={{ scaleY: [1, 0.55, 1] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M2 12 Q12 1 22 12 Q32 1 42 12 Q30 14 22 18 Q14 14 2 12 Z" fill="#FFF9EE" />
          </motion.svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  14. Falling Spinning Rose / Marigold / Gold Petals                         */
/* -------------------------------------------------------------------------- */
export function FallingRosePetals({
  tone = 'rose',
  className = '',
}: {
  tone?: 'rose' | 'marigold' | 'gold' | 'ivory';
  className?: string;
}) {
  const fill =
    tone === 'marigold'
      ? ['#F59E0B', '#EA580C', '#FCD34D']
      : tone === 'gold'
        ? ['#E6C472', '#C59A3E', '#F8E3A6']
        : tone === 'ivory'
          ? ['#FFF9F0', '#EFE3CE', '#F7ECD9']
          : ['#E9B5B5', '#D6898D', '#F4D5D3'];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: 10 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-[-24px]"
          style={{ left: `${(i * 11 + 4) % 96}%`, width: 12 + (i % 3) * 4 }}
          animate={{
            y: ['0%', '760px'],
            x: [0, i % 2 === 0 ? 28 : -28, i % 2 === 0 ? -16 : 16],
            rotate: [0, i % 2 === 0 ? 220 : -220],
            opacity: [0, 0.92, 0.9, 0],
          }}
          transition={{ duration: 8 + (i % 4) * 2.2, repeat: Infinity, ease: 'linear', delay: -i * 1.1 }}
        >
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M10 2 C15 4 17 12 10 18 C3 12 5 4 10 2 Z" fill={fill[i % 3]} />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  15. Swaying Royal Gold & Crystal Chandelier                                */
/* -------------------------------------------------------------------------- */
export function SwayingChandelier({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 origin-top z-20 ${className}`}
      animate={{ rotate: [-3.2, 3.2, -3.2] }}
      transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ filter: 'drop-shadow(0 12px 24px rgba(255, 212, 118, 0.42))' }}
    >
      <svg viewBox="0 0 180 120" className="w-40 h-auto" fill="none">
        <line x1="90" y1="0" x2="90" y2="28" stroke="#D9B462" strokeWidth="2.5" />
        <path d="M40 58 Q90 88 140 58" stroke="#D9B462" strokeWidth="3" />
        <path d="M56 44 Q90 70 124 44" stroke="#E8C97E" strokeWidth="2" />
        <path d="M68 62 Q90 98 112 62" stroke="#F6E4B2" strokeWidth="1.5" strokeDasharray="3 3" />
        {[40, 62, 90, 118, 140].map((cx, i) => (
          <g key={cx}>
            <rect x={cx - 3} y={i === 2 ? 32 : 42} width="6" height="14" rx="2" fill="#FFF7DF" />
            <motion.ellipse
              cx={cx}
              cy={i === 2 ? 28 : 38}
              rx="4"
              ry="6"
              fill="#FFD56B"
              animate={{ opacity: [0.65, 1, 0.65], scaleY: [0.9, 1.15, 0.9] }}
              transition={{ duration: 1.4 + i * 0.2, repeat: Infinity }}
              style={{ transformOrigin: `${cx}px ${i === 2 ? 32 : 42}px` }}
            />
          </g>
        ))}
        {[52, 74, 90, 106, 128].map((dx, i) => (
          <circle key={dx} cx={dx} cy={i === 2 ? 96 : 82} r="3.2" fill="#FFF8E8" opacity="0.92" />
        ))}
      </svg>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  16. Swaying Festive Silk Bunting Flags                                     */
/* -------------------------------------------------------------------------- */
export function SwayingBuntingFlags({
  palette = 'holud',
  className = '',
}: {
  palette?: 'holud' | 'royal' | 'blush';
  className?: string;
}) {
  const colors =
    palette === 'royal'
      ? ['#7E292E', '#D8B454', '#FAF3E3', '#52171B']
      : palette === 'blush'
        ? ['#E5A8AA', '#FAF0EE', '#C88D88', '#DFBE8C']
        : ['#F59E0B', '#DC2626', '#FDE047', '#EA580C'];

  return (
    <motion.svg
      viewBox="0 0 420 70"
      className={`pointer-events-none absolute inset-x-0 top-0 w-full h-18 z-20 origin-top ${className}`}
      animate={{ rotate: [-1.2, 1.2, -1.2] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M-8 10 Q105 56 210 18 Q315 56 428 10" stroke="#7A5622" strokeWidth="1.6" fill="none" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 16 + i * 33;
        const y = 14 + (i < 6 ? Math.sin((i / 5) * Math.PI) * 20 : Math.sin(((i - 6) / 5) * Math.PI) * 20);
        return <polygon key={i} points={`${x - 11},${y} ${x + 11},${y} ${x},${y + 24}`} fill={colors[i % colors.length]} opacity="0.92" />;
      })}
    </motion.svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  17. Floating Golden Musical Notes                                          */
/* -------------------------------------------------------------------------- */
export function FloatingMusicalNotes({ className = '' }: { className?: string }) {
  const notes = [
    { sym: '♪', left: '22%', dur: 5.2, delay: 0 },
    { sym: '♫', left: '34%', dur: 6.4, delay: -2 },
    { sym: '♪', left: '48%', dur: 5.8, delay: -3.5 },
    { sym: '♬', left: '62%', dur: 6.8, delay: -1 },
    { sym: '♫', left: '74%', dur: 5.4, delay: -4 },
    { sym: '♪', left: '40%', dur: 7.0, delay: -5 },
  ];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {notes.map((n, i) => (
        <motion.span
          key={i}
          className="absolute bottom-[28%] font-serif text-xl text-[#D8B454] drop-shadow"
          style={{ left: n.left }}
          animate={{
            y: [0, -180, -280],
            x: [0, i % 2 === 0 ? 18 : -18, 0],
            rotate: [0, i % 2 === 0 ? 16 : -16, 0],
            opacity: [0, 0.95, 0],
          }}
          transition={{ duration: n.dur, repeat: Infinity, ease: 'easeOut', delay: n.delay }}
        >
          {n.sym}
        </motion.span>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  18. Swaying Bengal Palm Fronds & Bamboo Stalks                             */
/* -------------------------------------------------------------------------- */
export function SwayingPalmAndBamboo({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <motion.svg
        viewBox="0 0 140 340"
        className="absolute left-[-5%] bottom-[12%] h-[58%] w-auto origin-bottom-left drop-shadow-md"
        animate={{ rotate: [-3.2, 2.8, -3.2] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M18 340 Q26 190 14 20" stroke="#6B8754" strokeWidth="11" fill="none" strokeLinecap="round" />
        <ellipse cx="52" cy="86" rx="54" ry="18" transform="rotate(-24 52 86)" fill="#6C9154" />
        <ellipse cx="64" cy="146" rx="50" ry="16" transform="rotate(6 64 146)" fill="#82A867" />
        <ellipse cx="48" cy="204" rx="44" ry="14" transform="rotate(24 48 204)" fill="#5C7D46" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 120 320"
        className="absolute right-[-4%] bottom-[12%] h-[52%] w-auto origin-bottom-right drop-shadow-md"
        animate={{ rotate: [2.8, -3.2, 2.8] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      >
        <path d="M98 320 Q88 180 96 18" stroke="#7E9B5B" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M78 320 Q72 200 76 54" stroke="#637F47" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="62" cy="76" rx="34" ry="10" transform="rotate(18 62 76)" fill="#7EA35F" />
        <ellipse cx="54" cy="128" rx="30" ry="9" transform="rotate(-14 54 128)" fill="#63864A" />
      </motion.svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  19. Rising Sparkle Constellations & Shooting Stars                         */
/* -------------------------------------------------------------------------- */
export function RisingSparkleComets({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: 24 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-[#FFF5D2]"
          style={{ left: `${(i * 41) % 98}%`, top: `${(i * 29) % 58}%` }}
          animate={{ opacity: [0.2, 1, 0.25], scale: [0.8, 1.4, 0.8] }}
          transition={{ duration: 1.8 + (i % 4) * 0.6, repeat: Infinity, delay: i * 0.14 }}
        />
      ))}
      {[
        { top: '12%', delay: 0 },
        { top: '28%', delay: 4.5 },
      ].map((s, idx) => (
        <motion.div
          key={idx}
          className="absolute left-[-20%] h-[2px] w-24 rounded-full"
          style={{
            top: s.top,
            background: 'linear-gradient(90deg, rgba(255,232,168,0), #FFF4CE)',
            transform: 'rotate(20deg)',
          }}
          animate={{ x: ['0%', '520px'], y: ['0%', '180px'], opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 5.5, delay: s.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
