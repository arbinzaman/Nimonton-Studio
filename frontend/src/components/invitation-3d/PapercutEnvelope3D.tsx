'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles, RotateCcw, X } from 'lucide-react';
import type { LanguageMode } from '@/types';

function deriveInitialsEn(names: string): string {
  const parts = names
    .split(/&|and|\+/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]?.toUpperCase() || 'A'} ${parts[1][0]?.toUpperCase() || 'S'}`;
  }
  return (names.trim().slice(0, 2) || 'AS').toUpperCase();
}

function deriveInitialsBn(names: string): string {
  if (/আরবিন/.test(names) && /সুমাইয়া|সুমি/.test(names)) {
    return 'আ সু';
  }
  const parts = names
    .split(/ও|এবং|&|\+/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const first = Array.from(parts[0])[0] || 'আ';
    const second = Array.from(parts[1])[0] || 'সু';
    return `${first} ${second}`;
  }
  return Array.from(names.trim()).slice(0, 2).join(' ') || 'নি';
}

export interface PapercutEnvelope3DProps {
  coupleNamesEn: string;
  coupleNamesBn: string;
  eyebrowEn?: string;
  eyebrowBn?: string;
  eventTitleEn?: string;
  eventTitleBn?: string;
  dateLabelEn?: string;
  dateLabelBn?: string;
  venueEn?: string;
  venueBn?: string;
  messageEn?: string;
  messageBn?: string;
  headerTitleBn?: string;
  headerTitleEn?: string;
  defaultLanguage?: 'bn' | 'en';
  languageMode?: LanguageMode;
  mode?: 'showcase' | 'intro';
  ctaHref?: string;
  onAudioUnlock?: () => void;
  onOpenComplete?: () => void;
  onClose?: () => void;
}

export function PapercutEnvelope3D({
  coupleNamesEn,
  coupleNamesBn,
  eyebrowEn = 'Together with their families',
  eyebrowBn = 'শুভ বিবাহের সাদর আমন্ত্রণ',
  eventTitleEn = 'Shubho Bibaho',
  eventTitleBn = 'শুভ বিবাহ অনুষ্ঠান',
  dateLabelEn = '18 DECEMBER 2026',
  dateLabelBn = '১৮ ডিসেম্বর ২০২৬',
  venueEn = 'The Ivory Pavilion, Gulshan, Dhaka',
  venueBn = 'দ্য আইভরি প্যাভিলিয়ন, গুলশান, ঢাকা',
  messageEn = 'Request the honour of your gracious presence for an evening of warmth, music, and blessings.',
  messageBn = 'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।',
  headerTitleBn = 'কাগজের ঘর',
  headerTitleEn = 'Kagojer Ghor',
  defaultLanguage = 'bn',
  languageMode,
  mode = 'showcase',
  ctaHref = '/dashboard/templates',
  onAudioUnlock,
  onOpenComplete,
  onClose,
}: PapercutEnvelope3DProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    languageMode === 'en' ? 'en' : defaultLanguage
  );
  const [isOpen, setIsOpen] = React.useState(false);
  const [flapBehind, setFlapBehind] = React.useState(false);
  const stageRef = React.useRef<HTMLDivElement | null>(null);

  // Subtle 3D shadow-box parallax driven by pointer movement
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const bgX = useSpring(useTransform(mx, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 20 });
  const bgY = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 });
  const envRotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), {
    stiffness: 150,
    damping: 20,
  });
  const envRotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), {
    stiffness: 150,
    damping: 20,
  });

  React.useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setFlapBehind(true), 320);
      return () => clearTimeout(t);
    }
    setFlapBehind(false);
  }, [isOpen]);

  const handleOpen = React.useCallback(() => {
    if (isOpen) {
      if (mode === 'showcase') {
        setIsOpen(false);
      }
      return;
    }
    // Unlock mobile audio synchronously on tap gesture
    onAudioUnlock?.();
    setIsOpen(true);
    if (mode === 'intro') {
      setTimeout(() => {
        onOpenComplete?.();
      }, 1750);
    }
  }, [isOpen, mode, onAudioUnlock, onOpenComplete]);

  const handleResetOrClose = () => {
    if (mode === 'intro' && onClose) {
      onClose();
      return;
    }
    setIsOpen(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || e.pointerType === 'touch') return;
    const rect = stageRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const isBn = lang === 'bn';
  const sealText = isBn ? deriveInitialsBn(coupleNamesBn) : deriveInitialsEn(coupleNamesEn);

  return (
    <div className="w-full max-w-[390px] mx-auto rounded-[1.5rem] border border-[#E5D8C1] bg-[#FAF5E9] shadow-[0_28px_70px_-24px_rgba(45,30,18,0.34)] overflow-hidden flex flex-col select-none">
      {/* Top Header Bar (Kagojer Ghor style) */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#EDE3D0] bg-[#FAF5E9]">
        <div className="flex items-center gap-2 min-w-0">
          <span className={isBn ? 'font-bn text-sm font-semibold text-[#3C2B22]' : 'font-display text-lg font-medium text-[#3C2B22]'}>
            {isBn ? headerTitleBn : headerTitleEn}
          </span>
        </div>

        <button
          type="button"
          onClick={handleResetOrClose}
          className="h-8 w-8 rounded-full border border-[#E2D6C0] bg-[#FFFDF8] flex items-center justify-center text-[#5A4638] hover:bg-[#F2EADE] transition-colors"
          aria-label={isOpen ? 'Close envelope' : 'Reset preview'}
          title={isOpen ? 'Close envelope' : 'Reset preview'}
        >
          {isOpen ? <RotateCcw className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* 3D Layered Papercut Garden Diorama Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="perspective-stage relative w-full aspect-[9/14.2] overflow-hidden bg-[#EBC5AE]"
      >
        {/* Parallax 3D Papercut Garden Backdrop */}
        <motion.div
          style={{ x: bgX, y: bgY }}
          className="absolute -inset-4 pointer-events-none"
        >
          <img
            src="/images/papercut-garden-backdrop.jpg"
            alt="3D layered papercut floral garden shadow-box"
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/* Soft ambient vignette for shadow-box depth */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 42px rgba(72, 48, 32, 0.22)',
          }}
        />

        {/* Floating Top-Right বাং | EN Pill Toggle */}
        <div
          className="absolute top-3.5 right-3.5 z-40 inline-flex items-center rounded-full bg-[#FFFDF9]/95 p-1 shadow-[0_6px_18px_-6px_rgba(31,20,14,0.28)] border border-[#E8DEC9]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`font-bn rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              lang === 'bn'
                ? 'bg-[#4E201E] text-[#FFFDF8] shadow-sm'
                : 'text-[#5A4638] hover:text-[#3C2B22]'
            }`}
          >
            বাং
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide transition-all ${
              lang === 'en'
                ? 'bg-[#4E201E] text-[#FFFDF8] shadow-sm'
                : 'text-[#5A4638] hover:text-[#3C2B22]'
            }`}
          >
            EN
          </button>
        </div>

        {/* Center 3D Floating Envelope + Silk Ribbon + Wax Seal + Hanging Twine Tag */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5 pt-2 pb-10">
          <motion.div
            style={{
              rotateX: envRotateX,
              rotateY: envRotateY,
              transformStyle: 'preserve-3d',
            }}
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleOpen();
            }}
            aria-label={isOpen ? 'Envelope open' : 'Tap to open invitation'}
            className="preserve-3d relative w-[86%] max-w-[300px] aspect-[1.46/1] cursor-pointer focus:outline-none"
          >
            {/* Deep realistic drop shadow cast on peach backdrop */}
            <motion.div
              animate={{
                scale: isOpen ? 0.94 : 1,
                y: isOpen ? 18 : 10,
                opacity: isOpen ? 0.28 : 0.42,
              }}
              transition={{ duration: 0.6 }}
              className="pointer-events-none absolute -inset-x-1 top-3 -bottom-4 rounded-xl bg-[#4E3524]/55 blur-xl"
              style={{ transform: 'translateZ(-12px)' }}
            />

            {/* ENVELOPE BACK WALL + BOTANICAL INNER LINER */}
            <div
              className="paper-grain absolute inset-0 rounded-[4px] overflow-hidden border border-[#E6DCC6]"
              style={{
                backgroundColor: '#E5DDD0',
                transform: 'translateZ(-1px)',
              }}
            >
              <svg
                className="h-full w-full opacity-30"
                viewBox="0 0 300 205"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="papercut-liner" width="38" height="38" patternUnits="userSpaceOnUse">
                    <circle cx="19" cy="19" r="9" fill="none" stroke="#8F9E8B" strokeWidth="0.9" />
                    <path d="M19 8 L23 19 L19 30 L15 19 Z" fill="#8F9E8B" fillOpacity="0.35" />
                    <circle cx="19" cy="19" r="2" fill="#832B30" fillOpacity="0.35" />
                  </pattern>
                </defs>
                <rect width="300" height="205" fill="url(#papercut-liner)" />
              </svg>
            </div>

            {/* SLIDING 3D COTTON INVITATION CARD (emerges smoothly upward on open!) */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? {
                      y: mode === 'intro' ? '-68%' : '-58%',
                      scale: 1.05,
                      z: 26,
                      boxShadow: '0 22px 48px -12px rgba(48, 30, 18, 0.42)',
                    }
                  : {
                      y: '3%',
                      scale: 0.94,
                      z: 1,
                      boxShadow: '0 4px 12px -4px rgba(48, 30, 18, 0.18)',
                    }
              }
              transition={{
                duration: 0.85,
                delay: isOpen ? 0.32 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ zIndex: isOpen ? 18 : 5 }}
              className="paper-grain absolute left-[5%] right-[5%] top-[6%] bottom-[6%] rounded-[6px] border border-[#DFCCA6] bg-[#FFFDF8] px-4 py-3.5 flex flex-col items-center justify-center text-center overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-1.5 rounded-[4px] border border-[#C5A059]/45" />

              <div className="relative z-10 space-y-1">
                <p
                  className={
                    isBn
                      ? 'font-bn text-[10px] font-medium text-[#8A2F33]'
                      : 'text-[8px] uppercase tracking-[0.22em] font-medium text-[#8A2F33]'
                  }
                >
                  {isBn ? eyebrowBn : eyebrowEn}
                </p>

                <div className="mx-auto w-9 h-px bg-[#C5A059]/70" />

                <h3
                  className={
                    isBn
                      ? 'font-bn-serif text-[22px] font-semibold text-[#2E221B] leading-snug'
                      : 'font-display text-[24px] font-medium text-[#2E221B] leading-tight'
                  }
                >
                  {isBn ? coupleNamesBn : coupleNamesEn}
                </h3>

                <p className="text-[9px] text-[#6E5C4E] tracking-wider font-medium">
                  {isBn ? dateLabelBn : dateLabelEn}
                </p>

                <p className={isBn ? 'font-bn text-[9.5px] leading-snug text-[#5E4D40] line-clamp-2' : 'text-[9px] leading-snug text-[#5E4D40] line-clamp-2'}>
                  {isBn ? messageBn : messageEn}
                </p>

                <p className="text-[8px] text-[#7D6C5C] pt-0.5 truncate max-w-[200px]">
                  {isBn ? venueBn : venueEn}
                </p>
              </div>
            </motion.div>

            {/* SIDE FOLD WINGS (Matte Cream Cotton Paper) */}
            <div
              className="paper-grain pointer-events-none absolute inset-0 rounded-[4px] overflow-hidden"
              style={{ zIndex: 20, transform: 'translateZ(2px)' }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(115deg, #F5F0E2 0%, #ECE3D0 100%)',
                  clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(245deg, #F5F0E2 0%, #EAE0CD 100%)',
                  clipPath: 'polygon(100% 0, 50% 50%, 100% 100%)',
                }}
              />
            </div>

            {/* FRONT BOTTOM V-POCKET */}
            <div
              className="paper-grain pointer-events-none absolute inset-0 rounded-[4px] overflow-hidden"
              style={{ zIndex: 22, transform: 'translateZ(3px)' }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, #F4EEE0 0%, #E7DEC9 100%)',
                  clipPath: 'polygon(0 100%, 0 38%, 50% 60%, 100% 38%, 100% 100%)',
                }}
              />
              {/* Crisp soft envelope fold crease lines */}
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 300 205"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 205 L150 96 L300 205"
                  fill="none"
                  stroke="#CABBA0"
                  strokeWidth="0.9"
                  strokeOpacity="0.65"
                />
                <path
                  d="M0 2 L150 108 L300 2"
                  fill="none"
                  stroke="#CABBA0"
                  strokeWidth="1"
                  strokeOpacity="0.45"
                />
              </svg>
            </div>

            {/* ARTICULATED 3D TOP FLAP */}
            <motion.div
              initial={false}
              animate={{ rotateX: isOpen ? -176 : 0 }}
              transition={{
                duration: 0.72,
                delay: isOpen ? 0.16 : 0.28,
                ease: [0.34, 1.12, 0.5, 1],
              }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: flapBehind ? 2 : 26,
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[56%]"
            >
              {/* Front cream flap face */}
              <div
                className="paper-grain backface-hidden absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, #FBF7EC 0%, #F1E9D6 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  filter: 'drop-shadow(0 5px 7px rgba(68, 48, 30, 0.18))',
                }}
              />
              {/* Back inner liner face */}
              <div
                className="backface-hidden absolute inset-0 overflow-hidden"
                style={{
                  backgroundColor: '#E5DDD0',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  transform: 'rotateX(180deg)',
                }}
              >
                <svg className="h-full w-full opacity-40" viewBox="0 0 300 115" preserveAspectRatio="xMidYMid slice">
                  <rect width="300" height="115" fill="url(#papercut-liner)" />
                </svg>
              </div>
            </motion.div>

            {/* DUSTY SLATE-BLUE SATIN SILK RIBBON + SCULPTED BOW */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? { opacity: 0, scaleX: 1.12, y: 12 }
                  : { opacity: 1, scaleX: 1, y: 0 }
              }
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: 28, transform: 'translateZ(8px)' }}
              className="pointer-events-none absolute inset-0"
            >
              {/* Horizontal satin band across envelope */}
              <div
                className="absolute inset-x-[-2px] top-[50.5%] h-[13px] -translate-y-1/2 shadow-[0_3px_7px_rgba(38,48,62,0.28)]"
                style={{
                  background:
                    'linear-gradient(180deg, #9EAEBE 0%, #7F91A8 40%, #98A9BB 72%, #6C7E94 100%)',
                }}
              />

              {/* Sculpted silk bow loops & flowing tails behind the wax seal */}
              <svg
                viewBox="0 0 220 130"
                className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[66%] h-auto drop-shadow-[0_6px_8px_rgba(38,48,62,0.3)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="silk-loop-l" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#AAB8C7" />
                    <stop offset="55%" stopColor="#7C8EA5" />
                    <stop offset="100%" stopColor="#65778D" />
                  </linearGradient>
                  <linearGradient id="silk-loop-r" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#B3C1CE" />
                    <stop offset="55%" stopColor="#8192A8" />
                    <stop offset="100%" stopColor="#65778D" />
                  </linearGradient>
                </defs>

                {/* Left bow loop */}
                <path
                  d="M108 48 C82 28 48 34 46 50 C44 64 78 68 108 54 Z"
                  fill="url(#silk-loop-l)"
                  stroke="#6A7C91"
                  strokeWidth="0.6"
                />
                <path d="M58 49 C74 44 90 48 102 52" fill="none" stroke="#DCE5EE" strokeWidth="1.3" strokeOpacity="0.65" />

                {/* Right bow loop */}
                <path
                  d="M112 48 C138 28 172 34 174 50 C176 64 142 68 112 54 Z"
                  fill="url(#silk-loop-r)"
                  stroke="#6A7C91"
                  strokeWidth="0.6"
                />
                <path d="M162 49 C146 44 130 48 118 52" fill="none" stroke="#DCE5EE" strokeWidth="1.3" strokeOpacity="0.65" />

                {/* Left trailing silk ribbon tail */}
                <path
                  d="M106 54 C92 78 72 98 54 120 L69 116 L76 124 C90 100 101 79 110 56 Z"
                  fill="url(#silk-loop-l)"
                />
                {/* Right trailing silk ribbon tail */}
                <path
                  d="M114 54 C128 78 148 98 166 120 L151 116 L144 124 C130 100 119 79 110 56 Z"
                  fill="url(#silk-loop-r)"
                />
              </svg>
            </motion.div>

            {/* HANGING PAPER TAG ON NATURAL JUTE TWINE (gently swaying!) */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? { opacity: 0, y: 28, rotate: 8 }
                  : { opacity: 1, y: 0, rotate: [-2.2, 2.2, -2.2] }
              }
              transition={
                isOpen
                  ? { duration: 0.4 }
                  : {
                      rotate: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
                      opacity: { duration: 0.25 },
                    }
              }
              style={{
                transformOrigin: 'top center',
                zIndex: 29,
                transform: 'translateZ(10px)',
              }}
              className="pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 flex flex-col items-center"
            >
              {/* Twin twisted jute twine cords */}
              <svg viewBox="0 0 40 62" className="w-9 h-[54px] -mt-0.5 drop-shadow-[0_2px_3px_rgba(40,26,16,0.28)]">
                <path
                  d="M18 0 C11 22 14 42 19 60"
                  fill="none"
                  stroke="#9C7F5A"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <path
                  d="M22 0 C29 22 26 42 21 60"
                  fill="none"
                  stroke="#7D6242"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>

              {/* Notched die-cut cream paper tag */}
              <div
                className="paper-grain -mt-2 relative w-[78px] px-2 pt-4 pb-3.5 text-center shadow-[0_8px_16px_-6px_rgba(38,26,16,0.34)]"
                style={{
                  backgroundColor: '#F3EBD8',
                  clipPath: 'polygon(18% 0, 82% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)',
                  borderBottom: '2px solid #DFD2B8',
                }}
              >
                {/* Twine eyelet hole */}
                <div className="mx-auto mb-1.5 h-2.5 w-2.5 rounded-full bg-[#B09066] ring-2 ring-[#E3D6BD]" />
                <p
                  className={
                    isBn
                      ? 'font-bn text-[10.5px] leading-[1.35] font-semibold text-[#473022]'
                      : 'text-[9.5px] uppercase tracking-[0.12em] leading-snug font-semibold text-[#473022]'
                  }
                >
                  {isBn ? 'খুলতে স্পর্শ করুন' : 'Tap to Open'}
                </p>
              </div>
            </motion.div>

            {/* DEEP BURGUNDY SCULPTED WAX SEAL */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? { opacity: 0, scale: 1.35, y: -18, rotate: -14 }
                  : { opacity: 1, scale: 1, y: 0, rotate: 0 }
              }
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex: 35,
                transform: 'translate(-50%, -50%) translateZ(16px)',
              }}
              className="pointer-events-none absolute left-1/2 top-[51%] h-[58px] w-[58px] sm:h-[64px] sm:w-[64px]"
            >
              {!isOpen && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.42, 0.1, 0.42] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-[#8D2F35] blur-md"
                />
              )}

              <svg
                viewBox="0 0 100 100"
                className="relative h-full w-full drop-shadow-[0_7px_12px_rgba(32,12,14,0.45)]"
              >
                <defs>
                  <radialGradient id="burgundy-wax" cx="32%" cy="28%" r="72%">
                    <stop offset="0%" stopColor="#A9474C" />
                    <stop offset="52%" stopColor="#812A2F" />
                    <stop offset="100%" stopColor="#4F1518" />
                  </radialGradient>
                </defs>
                <path
                  d="M50,4 C60,2 68,8 76,12 C85,16 92,23 94,34 C96,44 98,54 93,64 C88,73 84,82 75,88 C66,93 56,97 46,95 C35,93 25,91 17,84 C10,77 6,67 5,56 C3,45 6,34 12,25 C18,16 27,10 36,7 C42,5 46,5 50,4 Z"
                  fill="url(#burgundy-wax)"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  fill="none"
                  stroke="#B55B60"
                  strokeOpacity="0.6"
                  strokeWidth="1.8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="29"
                  fill="none"
                  stroke="#491316"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
              </svg>

              <span
                className={`absolute inset-0 flex items-center justify-center text-[#F9ECE4] font-semibold tracking-wider ${
                  isBn ? 'font-bn text-[13px]' : 'font-display text-base'
                }`}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.45)' }}
              >
                {sealText}
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* Subtle bottom helper chip when opened inside showcase */}
        {mode === 'showcase' && isOpen && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-[#4E201E]/90 text-[#FFFDF8] px-4 py-1.5 text-[11px] font-medium shadow-md hover:bg-[#4E201E]"
            >
              {isBn ? 'খাম বন্ধ করুন' : 'Close Envelope'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Golden Action Bar (matches reference CTA aesthetic) */}
      <div className="p-3 bg-[#FAF5E9] border-t border-[#EDE3D0]">
        {mode === 'showcase' ? (
          <Link
            href={ctaHref}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D8B454] via-[#CFA94B] to-[#C8A042] text-[#2F2110] text-sm font-semibold shadow-[0_8px_20px_-8px_rgba(182,139,45,0.65)] transition-transform hover:brightness-[1.03] active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4" />
            <span className={isBn ? 'font-bn' : ''}>
              {isBn ? 'নিজের আমন্ত্রণপত্র তৈরি করুন' : 'Create Your Invitation'}
            </span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleOpen}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D8B454] via-[#CFA94B] to-[#C8A042] text-[#2F2110] text-sm font-semibold shadow-[0_8px_20px_-8px_rgba(182,139,45,0.65)] transition-transform hover:brightness-[1.03] active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4" />
            <span className={isBn ? 'font-bn' : ''}>
              {isBn
                ? `${eventTitleBn} — খুলতে স্পর্শ করুন`
                : `Open ${eventTitleEn}`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
