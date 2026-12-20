'use client';

import * as React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MailOpen, RotateCcw, Sparkles } from 'lucide-react';
import type { InvitationDesign, LanguageMode } from '@/types';

export interface EnvelopeTheme {
  id: InvitationDesign['envelopeStyle'];
  label: string;
  outer: string;
  outerShade: string;
  wingLeft: string;
  wingRight: string;
  pocket: string;
  flap: string;
  linerBg: string;
  linerPattern: string;
  foil: string;
  sealLight: string;
  sealMid: string;
  sealDark: string;
  sealText: string;
  cardBg: string;
  cardText: string;
  cardMuted: string;
}

export const ENVELOPE_THEMES: Record<InvitationDesign['envelopeStyle'], EnvelopeTheme> = {
  ivory: {
    id: 'ivory',
    label: 'Ivory Silk',
    outer: '#F2EADE',
    outerShade: '#E2D6C3',
    wingLeft: '#ECE2D2',
    wingRight: '#E7DAC8',
    pocket: '#F5EFE4',
    flap: '#EDE4D5',
    linerBg: '#F9F3E7',
    linerPattern: '#C5A059',
    foil: '#C5A059',
    sealLight: '#E8CC86',
    sealMid: '#C09649',
    sealDark: '#7C5A21',
    sealText: '#FFF8E8',
    cardBg: '#FFFDF8',
    cardText: '#26201A',
    cardMuted: '#6E6254',
  },
  crimson: {
    id: 'crimson',
    label: 'Sindoor Velvet',
    outer: '#561B1F',
    outerShade: '#3D1114',
    wingLeft: '#4C171B',
    wingRight: '#461418',
    pocket: '#5C1E23',
    flap: '#4B161A',
    linerBg: '#390F12',
    linerPattern: '#DFBA73',
    foil: '#DFBA73',
    sealLight: '#F3D999',
    sealMid: '#CFA452',
    sealDark: '#7A581B',
    sealText: '#3A1114',
    cardBg: '#FCF7EE',
    cardText: '#331718',
    cardMuted: '#75524E',
  },
  gold: {
    id: 'gold',
    label: 'Champagne Gold',
    outer: '#D6B77A',
    outerShade: '#B89552',
    wingLeft: '#CCA968',
    wingRight: '#C49F5D',
    pocket: '#DCBF84',
    flap: '#CFAF70',
    linerBg: '#352714',
    linerPattern: '#E5C885',
    foil: '#7C581B',
    sealLight: '#8E692A',
    sealMid: '#634517',
    sealDark: '#3A260A',
    sealText: '#F8E8C2',
    cardBg: '#FFFDF7',
    cardText: '#2B1F0E',
    cardMuted: '#745D3A',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Heirloom',
    outer: '#1D352C',
    outerShade: '#13241E',
    wingLeft: '#1A3028',
    wingRight: '#172B23',
    pocket: '#213B31',
    flap: '#1B3229',
    linerBg: '#12221C',
    linerPattern: '#D9B978',
    foil: '#D6B676',
    sealLight: '#F0D594',
    sealMid: '#C89F4E',
    sealDark: '#72551C',
    sealText: '#152820',
    cardBg: '#FBF7EF',
    cardText: '#1C2B24',
    cardMuted: '#586A60',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Nocturne Black',
    outer: '#1D1B18',
    outerShade: '#12100E',
    wingLeft: '#191714',
    wingRight: '#151412',
    pocket: '#22201C',
    flap: '#1B1916',
    linerBg: '#100F0D',
    linerPattern: '#D4B06A',
    foil: '#D4B06A',
    sealLight: '#EED18B',
    sealMid: '#C49A48',
    sealDark: '#6E5119',
    sealText: '#151310',
    cardBg: '#FAF5EC',
    cardText: '#1E1B17',
    cardMuted: '#6A6154',
  },
  blush: {
    id: 'blush',
    label: 'Muted Rose',
    outer: '#E7CCC8',
    outerShade: '#D4B1AC',
    wingLeft: '#E0C2BE',
    wingRight: '#D9B9B4',
    pocket: '#ECD3CF',
    flap: '#E1C4C0',
    linerBg: '#F7ECEA',
    linerPattern: '#B5726D',
    foil: '#B5726D',
    sealLight: '#DDA09A',
    sealMid: '#B16D67',
    sealDark: '#6D3935',
    sealText: '#FFF8F7',
    cardBg: '#FFFCFB',
    cardText: '#362423',
    cardMuted: '#7B5F5C',
  },
  marigold: {
    id: 'marigold',
    label: 'Holud Marigold',
    outer: '#F2C95A',
    outerShade: '#D8AB38',
    wingLeft: '#E8BE4E',
    wingRight: '#E0B444',
    pocket: '#F6D16A',
    flap: '#EBC254',
    linerBg: '#7E3516',
    linerPattern: '#F7D87C',
    foil: '#9B4B1A',
    sealLight: '#CE6A36',
    sealMid: '#9B461A',
    sealDark: '#5C250B',
    sealText: '#FFF3D2',
    cardBg: '#FFFCF2',
    cardText: '#472B08',
    cardMuted: '#7D5822',
  },
  slate: {
    id: 'slate',
    label: 'Midnight Slate',
    outer: '#232C36',
    outerShade: '#181F27',
    wingLeft: '#1F2730',
    wingRight: '#1C242C',
    pocket: '#27313C',
    flap: '#202933',
    linerBg: '#151B22',
    linerPattern: '#C9A86B',
    foil: '#C9A86B',
    sealLight: '#E7CB8B',
    sealMid: '#BD974D',
    sealDark: '#6B501C',
    sealText: '#171E26',
    cardBg: '#FAF8F4',
    cardText: '#1F2730',
    cardMuted: '#5F6A76',
  },
};

function deriveMonogram(coupleNamesEn: string): string {
  const parts = coupleNamesEn
    .split(/&|and|\+/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]?.toUpperCase() || 'A'}&${parts[1][0]?.toUpperCase() || 'S'}`;
  }
  return (coupleNamesEn.trim().slice(0, 2) || 'NS').toUpperCase();
}

function LinerArtwork({ color }: { color: string }) {
  return (
    <svg
      className="absolute inset-0 h-full w-full opacity-[0.26] pointer-events-none"
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="nimonton-liner" width="52" height="52" patternUnits="userSpaceOnUse">
          <path
            d="M26 6 C32 16 32 16 42 26 C32 36 32 36 26 46 C20 36 20 36 10 26 C20 16 20 16 26 6 Z"
            fill="none"
            stroke={color}
            strokeWidth="0.9"
          />
          <circle cx="26" cy="26" r="3.2" fill="none" stroke={color} strokeWidth="0.8" />
          <circle cx="26" cy="26" r="1.2" fill={color} />
          <circle cx="0" cy="0" r="1.5" fill={color} />
          <circle cx="52" cy="0" r="1.5" fill={color} />
          <circle cx="0" cy="52" r="1.5" fill={color} />
          <circle cx="52" cy="52" r="1.5" fill={color} />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#nimonton-liner)" />
    </svg>
  );
}

function WaxSeal({
  theme,
  monogram,
  broken,
}: {
  theme: EnvelopeTheme;
  monogram: string;
  broken: boolean;
}) {
  return (
    <motion.div
      initial={false}
      animate={
        broken
          ? { opacity: 0, scale: 1.32, y: -18, rotate: -14 }
          : { opacity: 1, scale: 1, y: 0, rotate: 0 }
      }
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-16 w-16 sm:h-[74px] sm:w-[74px] select-none"
    >
      {/* Soft pulse halo while sealed */}
      {!broken && (
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.1, 0.45] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: theme.sealMid, filter: 'blur(8px)' }}
        />
      )}

      {/* Sculpted organic wax disc */}
      <svg viewBox="0 0 100 100" className="relative h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.34)]">
        <defs>
          <radialGradient id={`wax-${theme.id}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor={theme.sealLight} />
            <stop offset="52%" stopColor={theme.sealMid} />
            <stop offset="100%" stopColor={theme.sealDark} />
          </radialGradient>
        </defs>
        <path
          d="M50,4 C60,2 67,8 75,11 C84,15 92,22 94,32 C96,41 99,51 94,61 C90,70 86,80 78,86 C69,92 59,97 49,95 C38,94 27,93 19,86 C11,79 6,69 5,58 C3,47 6,36 12,26 C18,17 26,11 35,8 C41,6 45,5 50,4 Z"
          fill={`url(#wax-${theme.id})`}
        />
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke={theme.sealLight}
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
        <circle
          cx="50"
          cy="50"
          r="29"
          fill="none"
          stroke={theme.sealDark}
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
      </svg>

      {/* Debossed monogram */}
      <span
        className="absolute inset-0 flex items-center justify-center font-display text-base sm:text-lg font-semibold tracking-wider"
        style={{
          color: theme.sealText,
          textShadow: '0 1px 1px rgba(0,0,0,0.35)',
        }}
      >
        {monogram}
      </span>
    </motion.div>
  );
}

export interface Envelope3DCardProps {
  coupleNamesEn: string;
  coupleNamesBn: string;
  eyebrowEn?: string;
  eyebrowBn?: string;
  eventTitleEn: string;
  eventTitleBn: string;
  dateLabelEn?: string;
  dateLabelBn?: string;
  venueEn?: string;
  venueBn?: string;
  messageEn?: string;
  messageBn?: string;
  monogram?: string;
  languageMode: LanguageMode;
  envelopeStyle: InvitationDesign['envelopeStyle'];
  interactiveMode?: 'showcase' | 'intro';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onAudioUnlock?: () => void;
  onOpenComplete?: () => void;
  showControls?: boolean;
}

export function Envelope3DCard({
  coupleNamesEn,
  coupleNamesBn,
  eyebrowEn = 'Together with their families',
  eyebrowBn = 'শুভ বিবাহের সাদর আমন্ত্রণ',
  eventTitleEn,
  eventTitleBn,
  dateLabelEn = '18 DECEMBER 2026',
  dateLabelBn = '১৮ ডিসেম্বর ২০২৬',
  venueEn = 'The Ivory Pavilion, Dhaka',
  venueBn = 'দ্য আইভরি প্যাভিলিয়ন, ঢাকা',
  messageEn = 'Request the honour of your gracious presence for an unforgettable evening.',
  messageBn = 'আমাদের আনন্দঘন মুহূর্তে আপনার সপরিবার উপস্থিতি একান্ত কাম্য।',
  monogram,
  languageMode,
  envelopeStyle,
  interactiveMode = 'showcase',
  open: controlledOpen,
  onOpenChange,
  onAudioUnlock,
  onOpenComplete,
  showControls = true,
}: Envelope3DCardProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  // Separate phase so flap drops behind the rising card cleanly
  const [flapBehind, setFlapBehind] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  // Tactile 3D mouse/pointer tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 160,
    damping: 18,
  });
  const sheenX = useTransform(mouseX, [-0.5, 0.5], ['15%', '85%']);
  const sheenY = useTransform(mouseY, [-0.5, 0.5], ['15%', '85%']);

  const theme = ENVELOPE_THEMES[envelopeStyle] || ENVELOPE_THEMES.ivory;
  const sealMonogram = monogram || deriveMonogram(coupleNamesEn);
  const showEn = languageMode === 'en' || languageMode === 'bilingual';
  const showBn = languageMode === 'bn' || languageMode === 'bilingual';

  React.useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setFlapBehind(true), 320);
      return () => clearTimeout(t);
    } else {
      setFlapBehind(false);
    }
  }, [isOpen]);

  const handleOpen = React.useCallback(() => {
    if (isOpen) {
      if (interactiveMode === 'showcase') {
        setOpen(false);
      }
      return;
    }
    // Fire audio unlock synchronously inside user tap gesture for mobile browsers
    onAudioUnlock?.();
    setOpen(true);

    if (interactiveMode === 'intro') {
      setTimeout(() => {
        onOpenComplete?.();
      }, 1550);
    }
  }, [isOpen, interactiveMode, onAudioUnlock, onOpenComplete, setOpen]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.pointerType === 'touch') return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="flex flex-col items-center w-full select-none">
      {/* 3D Perspective Stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`perspective-stage relative w-full max-w-[420px] flex items-center justify-center transition-[padding] duration-700 ${
          isOpen ? 'pt-32 sm:pt-36 pb-4' : 'pt-10 pb-8'
        }`}
      >
        {/* Ground shadow */}
        <motion.div
          animate={{
            scale: isOpen ? 0.92 : 1,
            opacity: isOpen ? 0.24 : 0.34,
          }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[78%] h-7 rounded-full bg-[#1F1D1A] blur-2xl"
        />

        {/* Tilting 3D Envelope Assembly */}
        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleOpen();
          }}
          aria-label={isOpen ? 'Invitation envelope opened' : 'Tap to open 3D invitation envelope'}
          className="preserve-3d relative w-full aspect-[1.5/1] cursor-pointer focus:outline-none"
        >
          {/* LAYER 1: Back Wall + Patterned Inner Liner */}
          <div
            className="paper-grain absolute inset-0 rounded-2xl overflow-hidden border shadow-editorial"
            style={{
              backgroundColor: theme.linerBg,
              borderColor: `${theme.foil}66`,
              transform: 'translateZ(-1px)',
            }}
          >
            <LinerArtwork color={theme.linerPattern} />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: 'inset 0 18px 36px rgba(0,0,0,0.22)',
              }}
            />
          </div>

          {/* LAYER 2: Rising 3D Cotton Invitation Card */}
          <motion.div
            initial={false}
            animate={
              isOpen
                ? {
                    y: interactiveMode === 'intro' ? '-62%' : '-54%',
                    scale: 1.03,
                    z: 28,
                    rotateX: 0,
                    boxShadow: '0 26px 56px -18px rgba(31, 29, 26, 0.42)',
                  }
                : {
                    y: '4%',
                    scale: 0.94,
                    z: 1,
                    rotateX: 0,
                    boxShadow: '0 6px 18px -8px rgba(31, 29, 26, 0.25)',
                  }
            }
            transition={{
              duration: 0.85,
              delay: isOpen ? 0.34 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              backgroundColor: theme.cardBg,
              color: theme.cardText,
              borderColor: `${theme.foil}88`,
              zIndex: isOpen ? 18 : 6,
            }}
            className="paper-grain absolute left-[5.5%] right-[5.5%] top-[6%] bottom-[6%] rounded-xl border px-5 py-5 sm:px-7 sm:py-6 flex flex-col items-center justify-center text-center overflow-hidden"
          >
            {/* Double gold foil inner frame */}
            <div
              className="pointer-events-none absolute inset-2 rounded-lg border"
              style={{ borderColor: `${theme.foil}60` }}
            />
            <div
              className="pointer-events-none absolute inset-3 rounded-[6px] border border-dashed"
              style={{ borderColor: `${theme.foil}35` }}
            />

            <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 sm:gap-2">
              {showEn && (
                <p
                  className="text-[8px] sm:text-[9px] uppercase tracking-[0.26em] font-medium"
                  style={{ color: theme.foil }}
                >
                  {eyebrowEn}
                </p>
              )}
              {showBn && (
                <p
                  className="font-bn text-[10px] sm:text-[11px]"
                  style={{ color: theme.foil }}
                >
                  {eyebrowBn}
                </p>
              )}

              <div
                className="w-10 h-px my-0.5 opacity-70"
                style={{ backgroundColor: theme.foil }}
              />

              {showEn && (
                <h2 className="font-display text-2xl sm:text-[29px] font-medium leading-tight tracking-tight">
                  {coupleNamesEn}
                </h2>
              )}
              {showBn && (
                <p className="font-bn-serif text-lg sm:text-xl font-medium leading-snug opacity-95">
                  {coupleNamesBn}
                </p>
              )}

              <p
                className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] pt-0.5"
                style={{ color: theme.cardMuted }}
              >
                {showBn && !showEn ? dateLabelBn : dateLabelEn}
              </p>

              <p
                className="text-[9px] sm:text-[10px] leading-relaxed max-w-[240px] line-clamp-2"
                style={{ color: theme.cardMuted }}
              >
                {showBn && !showEn ? messageBn : messageEn}
              </p>

              <p
                className="text-[8.5px] sm:text-[9px] tracking-wide pt-0.5 opacity-80"
                style={{ color: theme.cardMuted }}
              >
                {showBn && !showEn ? venueBn : venueEn}
              </p>
            </div>
          </motion.div>

          {/* LAYER 3: Folded Left & Right Side Wings */}
          <div
            className="paper-grain pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            style={{ zIndex: 20, transform: 'translateZ(2px)' }}
          >
            {/* Left wing */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: theme.wingLeft,
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                boxShadow: 'inset -10px 0 24px rgba(0,0,0,0.08)',
              }}
            />
            {/* Right wing */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: theme.wingRight,
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                boxShadow: 'inset 10px 0 24px rgba(0,0,0,0.08)',
              }}
            />
          </div>

          {/* LAYER 4: Front V-Pocket with Gold Foil Piping */}
          <div
            className="paper-grain pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            style={{ zIndex: 22, transform: 'translateZ(3px)' }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, ${theme.pocket} 0%, ${theme.outerShade} 100%)`,
                clipPath: 'polygon(0 100%, 0 28%, 50% 60%, 100% 28%, 100% 100%)',
              }}
            />
            {/* Crisp gold foil V-seam line */}
            <svg
              className="absolute inset-0 h-full w-full pointer-events-none"
              viewBox="0 0 300 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 56 L150 120 L300 56"
                fill="none"
                stroke={theme.foil}
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
              <path
                d="M0 199 L150 120 L300 199"
                fill="none"
                stroke={theme.foil}
                strokeWidth="0.7"
                strokeOpacity="0.28"
              />
            </svg>

            {/* Subtle lower envelope address imprint */}
            <div
              className="absolute inset-x-0 bottom-3.5 sm:bottom-4 flex flex-col items-center pointer-events-none px-6 text-center"
              style={{
                color: theme.id === 'ivory' || theme.id === 'blush' || theme.id === 'gold' || theme.id === 'marigold'
                  ? theme.cardText
                  : '#FCF5E8',
              }}
            >
              <span className="text-[8.5px] sm:text-[9px] uppercase tracking-[0.26em] opacity-65">
                {showBn && !showEn ? eventTitleBn : eventTitleEn}
              </span>
            </div>

            {/* Dynamic light sheen following mouse */}
            <motion.div
              className="absolute inset-0 pointer-events-none opacity-25 mix-blend-soft-light"
              style={{
                background: useTransform(
                  [sheenX, sheenY],
                  ([x, y]) =>
                    `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.9), transparent 55%)`
                ),
              }}
            />
          </div>

          {/* LAYER 5: Articulated 3D Top Flap with Two-Sided Paper + Liner */}
          <motion.div
            initial={false}
            animate={{ rotateX: isOpen ? -176 : 0 }}
            transition={{
              duration: 0.72,
              delay: isOpen ? 0.14 : 0.28,
              ease: [0.34, 1.15, 0.5, 1],
            }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              zIndex: flapBehind ? 2 : 26,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[62%]"
          >
            {/* Outer face of top flap */}
            <div
              className="paper-grain backface-hidden absolute inset-0"
              style={{
                background: `linear-gradient(180deg, ${theme.outerShade} 0%, ${theme.flap} 100%)`,
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.18))',
              }}
            >
              <svg
                className="h-full w-full"
                viewBox="0 0 300 124"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M4 2 L150 119 L296 2"
                  fill="none"
                  stroke={theme.foil}
                  strokeWidth="1.5"
                  strokeOpacity="0.72"
                />
              </svg>
            </div>

            {/* Inner liner face of top flap (revealed as flap hinges open!) */}
            <div
              className="backface-hidden absolute inset-0 overflow-hidden"
              style={{
                backgroundColor: theme.linerBg,
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: 'rotateX(180deg)',
              }}
            >
              <LinerArtwork color={theme.linerPattern} />
            </div>
          </motion.div>

          {/* LAYER 6: Sculpted 3D Wax Seal */}
          <div
            className="absolute left-1/2 top-[59%] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ zIndex: 32, transform: 'translate(-50%, -50%) translateZ(14px)' }}
          >
            <WaxSeal theme={theme} monogram={sealMonogram} broken={isOpen} />
          </div>
        </motion.div>
      </div>

      {/* Optional Interactive Action Hint / Button */}
      {showControls && (
        <div className="mt-2 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleOpen}
            className="inline-flex items-center gap-2 rounded-full bg-charcoal text-cream px-6 py-2.5 text-xs font-medium tracking-wide shadow-card hover:bg-charcoal-soft transition-all active:scale-95"
          >
            {isOpen ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 text-gold" />
                <span>{showBn && !showEn ? 'খাম বন্ধ করুন' : 'Close Envelope'}</span>
              </>
            ) : (
              <>
                <MailOpen className="h-3.5 w-3.5 text-gold" />
                <span>
                  {showBn && !showEn
                    ? 'মোমের সিল খুলে আমন্ত্রণ দেখুন'
                    : 'Tap Seal to Open 3D Envelope'}
                </span>
              </>
            )}
          </button>
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-stone-light">
            <Sparkles className="h-3 w-3 text-gold" />
            Move cursor to tilt · 3D Foil Stationery
          </span>
        </div>
      )}
    </div>
  );
}
