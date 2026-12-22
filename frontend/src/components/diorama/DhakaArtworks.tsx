'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/*  1. Rich Old Dhaka Heritage Facade (Shankhari Bazar khorkhori shutters,     */
/*     carved cornice brackets, exposed brick patches, bougainvillea,          */
/*     glowing brass lamps, terracotta pots & layered marigold garlands)       */
/* -------------------------------------------------------------------------- */
export function OldDhakaHeritageFacade({
  wallBase = '#EFE0C6',
  wallShade = '#D9C39E',
  shutterWood = '#6C4223',
  accentBrick = '#B76850',
  showBalcony = false,
  showBougainvillea = false,
}: {
  wallBase?: string;
  wallShade?: string;
  shutterWood?: string;
  accentBrick?: string;
  showBalcony?: boolean;
  showBougainvillea?: boolean;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ backgroundColor: wallBase }}
      aria-hidden="true"
    >
      {/* Watercolor plaster wash & weathering */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 18% 28%, rgba(255,250,238,0.42) 0%, transparent 45%),
            radial-gradient(ellipse at 82% 62%, ${wallShade}99 0%, transparent 50%),
            linear-gradient(180deg, rgba(255,248,232,0.28) 0%, transparent 32%, rgba(74,42,20,0.18) 100%)
          `,
        }}
      />
      <div className="absolute inset-0 paper-grain opacity-85" />

      {/* Subtle exposed Old Dhaka red-brick patches */}
      <svg viewBox="0 0 420 680" className="absolute inset-0 w-full h-full opacity-25" preserveAspectRatio="none">
        {[
          [16, 420], [34, 420], [24, 430], [42, 430], [18, 440],
          [348, 360], [366, 360], [356, 370], [374, 370], [342, 380],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="15" height="7" rx="1" fill={accentBrick} />
        ))}
      </svg>

      {/* Fluted classical side pilasters */}
      <div className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-[#5D3C24]/25 via-white/25 to-transparent border-r border-[#6A4528]/15" />
      <div className="absolute inset-y-0 right-0 w-3.5 bg-gradient-to-l from-[#5D3C24]/25 via-white/25 to-transparent border-l border-[#6A4528]/15" />

      {/* Top carved cornice & corbel brackets */}
      <div className="absolute inset-x-0 top-[13%] h-4 bg-gradient-to-b from-[#FAF1DF]/90 via-[#E2CEAD]/85 to-[#B69873]/55 border-y border-[#7D5734]/30 shadow-sm flex justify-around items-end px-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="w-2.5 h-2 bg-[#A6845E]/60 rounded-b-sm translate-y-1.5" />
        ))}
      </div>

      {/* Double-strand lush Marigold Garland Canopy */}
      <svg viewBox="0 0 420 74" className="absolute inset-x-0 top-0 w-full h-16 z-20 drop-shadow-sm" preserveAspectRatio="none" fill="none">
        <path d="M0 8 Q105 56 210 8 T420 8" stroke="#C85D14" strokeWidth="8" strokeDasharray="6 3" />
        <path d="M0 10 Q105 58 210 10 T420 10" stroke="#F6B92A" strokeWidth="5.5" strokeDasharray="4 4" />
        <path d="M0 14 Q70 38 140 14 T280 14 T420 14" stroke="#E8861A" strokeWidth="4" strokeDasharray="4 4" opacity="0.9" />
        {/* Hanging marigold tassels */}
        {[24, 105, 210, 315, 396].map((x) => (
          <g key={x}>
            <line x1={x} y1={x === 210 ? 8 : 30} x2={x} y2={x === 210 ? 38 : 54} stroke="#D97418" strokeWidth="4" strokeDasharray="4 3" />
            <circle cx={x} cy={x === 210 ? 41 : 57} r="4.5" fill="#A62B24" />
          </g>
        ))}
      </svg>

      {/* 3 Arched Khorkhori Louvered Wooden Windows with fanlights & sills */}
      <div className="absolute inset-x-5 top-[18%] flex justify-between gap-3 z-10">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 92 142" className="w-[27%] max-w-[88px] h-auto drop-shadow-[0_6px_10px_rgba(62,34,14,0.28)]">
            {/* Stone arch keystone trim */}
            <path d="M6 126 V48 A40 40 0 0 1 86 48 V126 Z" fill="#EFE0C6" stroke="#8C623D" strokeWidth="2.5" />
            <polygon points="41,4 51,4 49,17 43,17" fill="#C49A6E" />
            {/* Dark arched recessed interior */}
            <path d="M13 122 V50 A33 33 0 0 1 79 50 V122 Z" fill="#3B2111" />
            {/* Colored stained fanlight transom */}
            <path d="M16 49 A30 30 0 0 1 76 49 Z" fill={i === 1 ? '#D48A45' : '#A96B3D'} opacity="0.82" />
            <line x1="46" y1="19" x2="46" y2="49" stroke="#3B2111" strokeWidth="2" />
            <line x1="25" y1="28" x2="46" y2="49" stroke="#3B2111" strokeWidth="1.4" />
            <line x1="67" y1="28" x2="46" y2="49" stroke="#3B2111" strokeWidth="1.4" />
            {/* Double khorkhori shutter leaves */}
            <rect x="16" y="51" width="28" height="69" fill={shutterWood} stroke="#2E190C" strokeWidth="1.4" />
            <rect x="48" y="51" width="28" height="69" fill={shutterWood} stroke="#2E190C" strokeWidth="1.4" />
            {[58, 66, 74, 82, 90, 98, 106, 114].map((y) => (
              <g key={y} stroke="#2B170B" strokeWidth="2">
                <line x1="19" y1={y} x2="41" y2={y} />
                <line x1="51" y1={y} x2="73" y2={y} />
              </g>
            ))}
            {/* Stone sill + tiny terracotta flower pot */}
            <rect x="3" y="122" width="86" height="8" rx="1.5" fill="#B58960" />
            <rect x="2" y="129" width="88" height="3" fill="#6E4728" opacity="0.45" />
            {i !== 1 && (
              <g>
                <polygon points="36,122 56,122 52,110 40,110" fill="#A95232" />
                <circle cx="46" cy="107" r="6" fill="#467247" />
                <circle cx="42" cy="105" r="2.2" fill="#E65A76" />
                <circle cx="50" cy="104" r="2.2" fill="#F4B629" />
              </g>
            )}
          </svg>
        ))}
      </div>

      {/* Optional Wrought-Iron Heritage Balcony Railing */}
      {showBalcony && (
        <div className="absolute inset-x-4 top-[44%] h-11 z-10 pointer-events-none">
          <div className="w-full h-full border-y-[3px] border-[#2C201A] bg-[repeating-linear-gradient(90deg,transparent_0_16px,#2C201A_16px_18px)] shadow-md opacity-85" />
          <div className="absolute inset-x-0 -bottom-2 h-2.5 bg-[#A8825A] border-t border-[#4B311E]/50" />
        </div>
      )}

      {/* Creeping Magenta Bougainvillea (বাগানবিলাস) */}
      {showBougainvillea && (
        <svg viewBox="0 0 180 180" className="absolute right-0 top-[14%] w-36 h-36 z-20 pointer-events-none drop-shadow">
          <path d="M180 4 C135 28 110 72 68 110 C42 134 18 148 4 156" stroke="#3E5D35" strokeWidth="3.5" fill="none" />
          <path d="M150 28 C122 36 105 58 84 62" stroke="#3E5D35" strokeWidth="2.5" fill="none" />
          {[
            [148, 22, 11], [134, 34, 9], [160, 42, 10], [116, 56, 12],
            [96, 74, 10], [82, 88, 9], [66, 106, 11], [44, 124, 9], [108, 44, 8],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? '#C92F6D' : '#E35B90'} opacity="0.9" />
          ))}
        </svg>
      )}

      {/* Hanging warm brass street lantern */}
      <div className="absolute left-3.5 top-[41%] z-10 flex flex-col items-center">
        <div className="w-5 h-[2px] bg-[#3B2618]" />
        <div className="w-4 h-6 rounded-sm bg-[#F8D072] border-2 border-[#4A2E1A] shadow-[0_0_22px_rgba(248,196,82,0.85)]" />
      </div>

      {/* Rich brick-curb cobblestone street ground */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 border-t-4 border-[#8A5C38]"
        style={{
          backgroundColor: '#C9A47D',
          backgroundImage: `
            repeating-linear-gradient(90deg, rgba(94,58,32,0.24) 0 2px, transparent 2px 28px),
            repeating-linear-gradient(0deg, rgba(255,246,228,0.26) 0 1px, transparent 1px 14px),
            linear-gradient(180deg, rgba(72,42,20,0.22) 0%, transparent 25%, rgba(62,34,16,0.3) 100%)
          `,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Ahsan Manzil (আহসান মঞ্জিল) Pastel-Rose Heritage Landmark                */
/* -------------------------------------------------------------------------- */
export function AhsanManzilLandmarkSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 190" className={`w-full h-auto ${className}`} aria-label="Ahsan Manzil, Old Dhaka">
      <defs>
        <linearGradient id="am-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBE6CC" />
          <stop offset="100%" stopColor="#F4CBB8" />
        </linearGradient>
      </defs>
      <rect width="360" height="145" rx="6" fill="url(#am-sky)" />
      {/* Grand central pink dome */}
      <path d="M138 78 Q180 18 222 78 Z" fill="#C96474" stroke="#7E303E" strokeWidth="1.5" />
      <rect x="176" y="14" width="8" height="12" fill="#8C3645" />
      <circle cx="180" cy="12" r="4" fill="#E8BE6A" />
      <rect x="130" y="76" width="100" height="14" fill="#B84F61" />
      {/* Main twin-tier facade */}
      <rect x="30" y="90" width="300" height="55" fill="#D47484" stroke="#7E303E" strokeWidth="1.5" />
      <rect x="120" y="84" width="120" height="61" fill="#DE8392" stroke="#7E303E" strokeWidth="1.5" />
      {/* Repeating Mughal arches */}
      {[46, 72, 98, 134, 158, 182, 206, 240, 266, 292].map((x) => (
        <path key={x} d={`M${x} 145 V116 Q${x + 8} 106 ${x + 16} 116 V145 Z`} fill="#4E222A" />
      ))}
      {/* Grand staircase */}
      <polygon points="145,145 215,145 232,162 128,162" fill="#EFE0D2" stroke="#9B6E68" strokeWidth="1.2" />
      {/* Buriganga water shimmer */}
      <rect y="145" width="360" height="45" fill="#4E8391" opacity="0.82" />
      {[18, 62, 118, 226, 286].map((x) => (
        <line key={x} x1={x} y1={164 + (x % 3) * 6} x2={x + 38} y2={164 + (x % 3) * 6} stroke="#FCE8CC" strokeWidth="1.6" opacity="0.6" />
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Curzon Hall (কার্জন হল) Iconic Crimson-Brick Triple Arch Landmark        */
/* -------------------------------------------------------------------------- */
export function CurzonHallArchSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 175" className={`w-full h-auto ${className}`} aria-label="Curzon Hall, Dhaka">
      {/* Side chhatri domes */}
      <path d="M40 58 Q60 32 80 58 Z" fill="#F8EEE0" stroke="#7E2A22" strokeWidth="1.4" />
      <path d="M280 58 Q300 32 320 58 Z" fill="#F8EEE0" stroke="#7E2A22" strokeWidth="1.4" />
      <path d="M142 46 Q180 6 218 46 Z" fill="#F8EEE0" stroke="#7E2A22" strokeWidth="1.6" />
      {/* Crimson brick facade */}
      <rect x="20" y="58" width="320" height="106" fill="#9E3128" stroke="#631A14" strokeWidth="1.8" />
      {/* White Mughal-Gothic string course trim */}
      <rect x="16" y="56" width="328" height="8" fill="#F9F1E4" />
      <rect x="16" y="96" width="328" height="4" fill="#F9F1E4" opacity="0.8" />
      {/* Triple horseshoe arches */}
      {[78, 180, 282].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 32} 164 V118 A32 32 0 0 1 ${cx + 32} 118 V164 Z`} fill="#3E1714" stroke="#F9F1E4" strokeWidth="3" />
          <path d={`M${cx - 22} 164 V124 A22 22 0 0 1 ${cx + 22} 124 V164 Z`} fill="#FDE6C0" opacity="0.22" />
        </g>
      ))}
      <rect x="10" y="162" width="340" height="10" rx="2" fill="#466B3E" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Modern Dhaka Twilight: Hatirjheel Bridge + Gliding Metro Rail          */
/* -------------------------------------------------------------------------- */
export function HatirjheelModernDhakaSvg({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <svg viewBox="0 0 420 680" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="hd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E1C36" />
            <stop offset="48%" stopColor="#1B365D" />
            <stop offset="72%" stopColor="#2A586E" />
            <stop offset="100%" stopColor="#0C2233" />
          </linearGradient>
          <linearGradient id="hd-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#174459" />
            <stop offset="100%" stopColor="#0A1B2B" />
          </linearGradient>
        </defs>

        <rect width="420" height="680" fill="url(#hd-sky)" />

        {/* Stars */}
        {[
          [34, 48], [92, 86], [164, 42], [238, 72], [312, 36], [382, 94],
          [56, 134], [206, 118], [286, 144], [356, 168],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 1.8 : 1.2} fill="#FFF6D6" opacity="0.85" />
        ))}

        {/* Modern Dhaka skyline silhouette */}
        {[
          [14, 240, 38, 175], [58, 198, 42, 217], [108, 256, 36, 159],
          [154, 178, 52, 237], [214, 224, 46, 191], [270, 186, 54, 229],
          [332, 232, 44, 183], [382, 206, 34, 209],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#122742" />
            {/* Warm lit office windows */}
            <rect x={x + 6} y={y + 16} width="5" height="6" fill="#FBE192" opacity="0.7" />
            <rect x={x + 18} y={y + 28} width="5" height="6" fill="#7CE4DD" opacity="0.55" />
            <rect x={x + 8} y={y + 44} width="5" height="6" fill="#FBE192" opacity="0.5" />
            <rect x={x + 22} y={y + 56} width="5" height="6" fill="#FBE192" opacity="0.7" />
          </g>
        ))}

        {/* Dhaka Metro Rail Elevated Viaduct */}
        <rect x="0" y="348" width="420" height="8" fill="#4E6E8A" />
        {[40, 140, 240, 340].map((x) => (
          <rect key={x} x={x} y="356" width="12" height="64" fill="#2A445E" />
        ))}
        {/* Sleek gliding Metro Rail train */}
        <motion.g
          animate={{ x: [-180, 440] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        >
          <rect x="0" y="330" width="142" height="18" rx="6" fill="#F2F7F6" />
          <rect x="0" y="341" width="142" height="4" fill="#0F7A5A" />
          <rect x="0" y="335" width="142" height="4" fill="#C42B33" />
          {[14, 34, 54, 74, 94, 114].map((x) => (
            <rect key={x} x={x} y="334" width="14" height="6" rx="1" fill="#FCE7A2" />
          ))}
        </motion.g>

        {/* Illuminated Hatirjheel Parabolic Bridge Arches */}
        <rect x="0" y="416" width="420" height="264" fill="url(#hd-water)" />
        <path d="M24 416 Q135 280 246 416" stroke="#FFE9A8" strokeWidth="4.5" fill="none" />
        <path d="M180 416 Q290 296 400 416" stroke="#7AE8E0" strokeWidth="4" fill="none" />
        {/* Cable stays */}
        {[68, 102, 135, 168, 202].map((x) => (
          <line key={x} x1={x} y1={416 - Math.sin(((x - 24) / 222) * Math.PI) * 130} x2={x} y2="416" stroke="#FFE8A3" strokeWidth="1.1" opacity="0.65" />
        ))}
        {/* Bridge deck */}
        <rect x="0" y="412" width="420" height="6" fill="#FFE8A3" />

        {/* Shimmering bridge reflections on Hatirjheel water */}
        {[
          [60, 444, 110, '#FFE9A8'], [190, 466, 130, '#7AE8E0'],
          [92, 492, 85, '#FFE9A8'], [240, 514, 100, '#7AE8E0'],
          [48, 538, 140, '#FFE9A8'],
        ].map(([x, y, w, c], i) => (
          <motion.line
            key={i}
            x1={Number(x)}
            y1={Number(y)}
            x2={Number(x) + Number(w)}
            y2={Number(y)}
            stroke={String(c)}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.45"
            animate={{ opacity: [0.22, 0.58, 0.22] }}
            transition={{ duration: 2.8 + i * 0.5, repeat: Infinity }}
          />
        ))}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Authentic Dhaka Floral Rickshaw (ঢাকার রিকশা) with Spinning Spokes      */
/* -------------------------------------------------------------------------- */
export function BangladeshiFloralRickshawSvg({
  animated = true,
  className = '',
}: {
  animated?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 210 124" className={`w-48 h-auto drop-shadow-lg ${className}`} fill="none" aria-label="Bangladeshi Floral Rickshaw">
      {/* Ornate curved floral hood */}
      <path d="M18 76 C14 28 48 12 96 14 L104 68 L18 76 Z" fill="#8C1D28" stroke="#F4C553" strokeWidth="3" />
      {/* Painted Dhaka folk art petals on hood */}
      <circle cx="52" cy="40" r="10" fill="#0F7A5A" stroke="#FFE082" strokeWidth="2" />
      <circle cx="52" cy="40" r="4" fill="#F6B92A" />
      <circle cx="76" cy="28" r="6" fill="#E66484" />
      <circle cx="34" cy="54" r="5" fill="#F6B92A" />
      <path d="M22 68 Q60 58 98 62" stroke="#FFE082" strokeWidth="2.4" />
      {/* Bamboo hood ribs */}
      <line x1="18" y1="76" x2="74" y2="16" stroke="#F6C85C" strokeWidth="1.6" opacity="0.65" />
      {/* Seat & chassis */}
      <rect x="30" y="72" width="66" height="14" rx="4" fill="#175B44" stroke="#E5B94C" strokeWidth="2" />
      <path d="M96 76 L138 78 L166 44 L178 44 M138 78 L168 88" stroke="#2D3136" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Handlebar + brass bell + marigold garland */}
      <circle cx="170" cy="42" r="4" fill="#F4C553" />
      <path d="M156 54 Q166 64 176 54" stroke="#F2941D" strokeWidth="3.5" strokeDasharray="3 2" />

      {/* Rear spoked wheel */}
      <motion.g
        style={{ transformOrigin: '52px 92px' }}
        animate={animated ? { rotate: 360 } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="52" cy="92" r="24" stroke="#24272B" strokeWidth="4.5" />
        <circle cx="52" cy="92" r="20" stroke="#DCE2E8" strokeWidth="1.5" />
        <circle cx="52" cy="92" r="4" fill="#D9A840" />
        {[0, 45, 90, 135].map((deg) => (
          <line key={deg} x1="52" y1="70" x2="52" y2="114" stroke="#BCC4CC" strokeWidth="1.3" transform={`rotate(${deg} 52 92)`} />
        ))}
      </motion.g>

      {/* Front spoked wheel */}
      <motion.g
        style={{ transformOrigin: '168px 92px' }}
        animate={animated ? { rotate: 360 } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="168" cy="92" r="24" stroke="#24272B" strokeWidth="4.5" />
        <circle cx="168" cy="92" r="20" stroke="#DCE2E8" strokeWidth="1.5" />
        <circle cx="168" cy="92" r="4" fill="#D9A840" />
        {[0, 45, 90, 135].map((deg) => (
          <line key={deg} x1="168" y1="70" x2="168" y2="114" stroke="#BCC4CC" strokeWidth="1.3" transform={`rotate(${deg} 168 92)`} />
        ))}
      </motion.g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Old Dhaka Shahi Feast & Kacchi Degchi Shopfront                         */
/* -------------------------------------------------------------------------- */
export function ShahiKacchiShopfrontSvg({ titleBn = 'শাহী বউভাত ও কাচ্চি ঘর' }: { titleBn?: string }) {
  return (
    <div className="relative mx-auto w-[92%] max-w-[300px] border-2 border-[#5D3318] bg-[#FCF2DC] shadow-2xl overflow-hidden rounded-t-lg">
      {/* Scalloped crimson & gold Mughal awning */}
      <div className="relative bg-[#7E1F25] px-3 py-2.5 text-center border-b-2 border-[#E3B962]">
        <p className="font-bn-serif text-sm font-bold text-[#FCE6B0]">{titleBn}</p>
      </div>
      <div className="flex h-3 w-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={`flex-1 rounded-b-full ${i % 2 === 0 ? 'bg-[#8F242A]' : 'bg-[#F5E7CE]'}`} />
        ))}
      </div>
      {/* Warm arched interior & steaming copper Kacchi Degchi */}
      <div className="relative px-4 pt-3 pb-4 flex flex-col items-center">
        <svg viewBox="0 0 180 96" className="w-40 h-22">
          {/* Rising steam wisps */}
          {[70, 90, 110].map((x, idx) => (
            <motion.path
              key={x}
              d={`M${x} 42 Q${x - 8} 28 ${x + 4} 12`}
              stroke="#C9A276"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              animate={{ y: [0, -6, 0], opacity: [0.3, 0.85, 0.3] }}
              transition={{ duration: 2.4 + idx * 0.4, repeat: Infinity }}
            />
          ))}
          {/* Red-cloth-wrapped Kacchi Degchi */}
          <ellipse cx="90" cy="64" rx="46" ry="26" fill="#C47B2B" stroke="#6E3D10" strokeWidth="2.5" />
          <path d="M52 54 Q90 36 128 54 L124 68 Q90 54 56 68 Z" fill="#A62229" />
          <ellipse cx="90" cy="48" rx="34" ry="8" fill="#E8A94E" stroke="#6E3D10" strokeWidth="2" />
          <circle cx="90" cy="46" r="5" fill="#FBE096" />
        </svg>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Krishnochura (কৃষ্ণচূড়া) Blossoms Branch                              */
/* -------------------------------------------------------------------------- */
export function KrishnochuraBranchSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={`pointer-events-none select-none ${className}`} fill="none" aria-hidden="true">
      <path d="M0 10 C42 22 86 38 148 76" stroke="#5A3D28" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M40 24 C66 20 92 24 114 34" stroke="#5A3D28" strokeWidth="2" />
      {/* Delicate green fern leaves */}
      {[28, 56, 82, 108].map((x, i) => (
        <ellipse key={x} cx={x} cy={22 + i * 11} rx="14" ry="4" transform={`rotate(${i * 10 - 15} ${x} ${22 + i * 11})`} fill="#4D7844" opacity="0.72" />
      ))}
      {/* Fiery crimson-orange Krishnochura blossom clusters */}
      {[
        [44, 18], [68, 30], [92, 24], [116, 46], [134, 62], [86, 46],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="7" fill={i % 2 === 0 ? '#D8342A' : '#E85A28'} opacity="0.92" />
          <circle cx={cx} cy={cy} r="2.2" fill="#FBE082" />
        </g>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Watercolor Sage Botanical Leaves behind Torn Wedding Card               */
/* -------------------------------------------------------------------------- */
export function BotanicalTornCardLeaves() {
  return (
    <svg viewBox="0 0 360 360" className="pointer-events-none absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)] z-0 opacity-75" aria-hidden="true">
      <g fill="#6E8561">
        <ellipse cx="32" cy="70" rx="28" ry="12" transform="rotate(-38 32 70)" />
        <ellipse cx="18" cy="112" rx="24" ry="10" transform="rotate(-14 18 112)" fill="#88A07A" />
        <ellipse cx="328" cy="248" rx="30" ry="12" transform="rotate(-32 328 248)" />
        <ellipse cx="342" cy="292" rx="24" ry="10" transform="rotate(14 342 292)" fill="#88A07A" />
        <ellipse cx="48" cy="306" rx="26" ry="11" transform="rotate(28 48 306)" />
        <ellipse cx="312" cy="54" rx="24" ry="10" transform="rotate(36 312 54)" fill="#88A07A" />
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Banana Leaf (কলাপাতা) + Steaming Terracotta Kacchi Pot                  */
/* -------------------------------------------------------------------------- */
export function BananaLeafFeastIllustration({
  menuItems,
  titleBn,
}: {
  menuItems: string[];
  titleBn: string;
}) {
  return (
    <div className="relative mx-auto max-w-[310px] min-h-[280px] flex items-center justify-center py-6">
      {/* Large angled emerald banana leaf */}
      <svg viewBox="0 0 260 320" className="absolute -left-2 top-0 h-full w-52 -rotate-12 drop-shadow-2xl" aria-hidden="true">
        <path d="M130 8 C216 22 254 106 248 188 C242 264 198 306 130 314 C62 306 18 264 12 188 C6 106 44 22 130 8 Z" fill="#29633B" />
        <path d="M130 14 L130 308" stroke="#68AB76" strokeWidth="3.5" />
        {[56, 98, 140, 182, 224, 266].map((y) => (
          <g key={y} stroke="#4C915D" strokeWidth="1.5" opacity="0.7">
            <path d={`M130 ${y} Q78 ${y - 14} 22 ${y - 4}`} fill="none" />
            <path d={`M130 ${y} Q182 ${y - 14} 238 ${y - 4}`} fill="none" />
          </g>
        ))}
      </svg>

      {/* Torn kraft menu paper note */}
      <div className="relative z-10 ml-10 bg-[#FCF7EC] jagged-torn-sheet px-5 py-6 shadow-2xl text-left space-y-1.5 min-w-[188px]">
        <p className="font-bn-serif text-xl font-bold text-[#2B4E33]">{titleBn}</p>
        {menuItems.map((m) => (
          <p key={m} className="font-bengali text-xs font-semibold text-[#4A321F]">
            • {m}
          </p>
        ))}
      </div>

      {/* Steaming terracotta clay pot (মাটির হাঁড়ি) */}
      <svg viewBox="0 0 80 76" className="absolute right-0 bottom-0 h-16 w-16 z-20 drop-shadow-lg" aria-hidden="true">
        <motion.path d="M32 22 Q28 12 36 4" stroke="#B69674" strokeWidth="2.2" strokeLinecap="round" fill="none" animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -4, 0] }} transition={{ duration: 2.2, repeat: Infinity }} />
        <motion.path d="M46 20 Q50 10 42 2" stroke="#B69674" strokeWidth="2.2" strokeLinecap="round" fill="none" animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -4, 0] }} transition={{ duration: 2.6, repeat: Infinity }} />
        <ellipse cx="40" cy="48" rx="28" ry="20" fill="#B66238" stroke="#6E351B" strokeWidth="2" />
        <ellipse cx="40" cy="30" rx="20" ry="6" fill="#D48454" stroke="#6E351B" strokeWidth="1.8" />
      </svg>
    </div>
  );
}
