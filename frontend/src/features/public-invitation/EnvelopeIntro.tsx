'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { MailOpen, Sparkles } from 'lucide-react';
import type { InvitationDesign, LanguageMode } from '@/types';

const ENVELOPE_PALETTES: Record<
  InvitationDesign['envelopeStyle'],
  { outer: string; flap: string; inner: string; seal: string; sealText: string; text: string }
> = {
  ivory: {
    outer: '#F5EFE3',
    flap: '#ECE2D0',
    inner: '#FFFDF9',
    seal: '#C5A059',
    sealText: '#FFFDF9',
    text: '#2B241E',
  },
  gold: {
    outer: '#D9BC82',
    flap: '#CBA763',
    inner: '#FBF5E8',
    seal: '#5E4218',
    sealText: '#FBF5E8',
    text: '#2C1F0C',
  },
  crimson: {
    outer: '#561B1F',
    flap: '#441317',
    inner: '#F8EFE4',
    seal: '#DFBA73',
    sealText: '#3A1114',
    text: '#FCF5E8',
  },
  emerald: {
    outer: '#20372E',
    flap: '#182B23',
    inner: '#F5F0E6',
    seal: '#D6B676',
    sealText: '#182B23',
    text: '#F6F1E6',
  },
  obsidian: {
    outer: '#1D1B18',
    flap: '#141311',
    inner: '#F5EFE3',
    seal: '#D4B06A',
    sealText: '#141311',
    text: '#F7F1E5',
  },
  blush: {
    outer: '#EAD3D0',
    flap: '#DFC1BD',
    inner: '#FFFCFB',
    seal: '#9F625D',
    sealText: '#FFFCFB',
    text: '#3A2625',
  },
  marigold: {
    outer: '#F4CF67',
    flap: '#E6BC4D',
    inner: '#FFFBF0',
    seal: '#9B4B1A',
    sealText: '#FFFBF0',
    text: '#472B08',
  },
  slate: {
    outer: '#252E38',
    flap: '#1B222A',
    inner: '#F4F3EF',
    seal: '#C9A86B',
    sealText: '#1B222A',
    text: '#F4F3EF',
  },
};

export function EnvelopeIntro({
  coupleNamesEn,
  coupleNamesBn,
  eventTitleEn,
  eventTitleBn,
  languageMode,
  envelopeStyle,
  onOpen,
}: {
  coupleNamesEn: string;
  coupleNamesBn: string;
  eventTitleEn: string;
  eventTitleBn: string;
  languageMode: LanguageMode;
  envelopeStyle: InvitationDesign['envelopeStyle'];
  onOpen: () => void;
}) {
  const [opening, setOpening] = React.useState(false);
  const theme = ENVELOPE_PALETTES[envelopeStyle] || ENVELOPE_PALETTES.ivory;
  const showEn = languageMode === 'en' || languageMode === 'bilingual';
  const showBn = languageMode === 'bn' || languageMode === 'bilingual';

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    // Notify parent immediately on user gesture so mobile audio autoplay unlocks
    onOpen();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-5 bg-ivory-paper"
    >
      <div className="mb-8 text-center space-y-2 max-w-md">
        <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-gold-deep">
          <Sparkles className="h-3.5 w-3.5" />
          Nimonton Studio · নিমন্ত্রণ
        </p>
        {showEn && (
          <p className="text-xs uppercase tracking-[0.2em] text-stone-muted">{eventTitleEn}</p>
        )}
        {showBn && (
          <p className="font-bn text-sm text-stone-muted">{eventTitleBn}</p>
        )}
      </div>

      {/* Luxury Envelope Card */}
      <motion.div
        animate={opening ? { y: -24, opacity: 0, scale: 0.96 } : { y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
        onClick={handleOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpen();
        }}
        className="group relative w-full max-w-md aspect-[4/3] rounded-2xl shadow-editorial cursor-pointer overflow-hidden border border-gold/40 select-none"
        style={{ backgroundColor: theme.outer, color: theme.text }}
      >
        {/* Inner letter peak */}
        <div
          className="absolute inset-x-6 top-6 bottom-6 rounded-xl opacity-20 border"
          style={{ borderColor: theme.seal }}
        />

        {/* Top triangular flap */}
        <motion.div
          animate={opening ? { rotateX: 180, opacity: 0.3 } : { rotateX: 0 }}
          transition={{ duration: 0.45 }}
          style={{
            backgroundColor: theme.flap,
            clipPath: 'polygon(0 0, 100% 0, 50% 56%)',
            transformOrigin: 'top center',
          }}
          className="absolute inset-0 shadow-md"
        />

        {/* Names inside lower panel */}
        <div className="relative z-10 h-full flex flex-col items-center justify-end pb-9 px-6 text-center space-y-1.5">
          {showEn && (
            <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight">
              {coupleNamesEn}
            </h1>
          )}
          {showBn && (
            <p className="font-bn-serif text-xl sm:text-2xl opacity-90">{coupleNamesBn}</p>
          )}
        </div>

        {/* Wax Seal Button */}
        <motion.div
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.95 }}
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 z-20 h-16 w-16 rounded-full flex items-center justify-center shadow-editorial border-2 border-white/25"
          style={{ backgroundColor: theme.seal, color: theme.sealText }}
        >
          <MailOpen className="h-6 w-6" />
        </motion.div>
      </motion.div>

      <button
        type="button"
        onClick={handleOpen}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-charcoal text-cream px-8 py-3.5 text-sm font-medium tracking-wide shadow-editorial hover:bg-charcoal-soft transition-transform active:scale-95"
      >
        <MailOpen className="h-4 w-4 text-gold" />
        <span>
          {showBn && !showEn
            ? 'আমন্ত্রণপত্র খুলুন'
            : showBn && showEn
              ? 'Open Invitation · আমন্ত্রণ খুলুন'
              : 'Open Invitation'}
        </span>
      </button>
      <p className="mt-3 text-[11px] text-stone-light">
        Tap to reveal details &amp; start background melody
      </p>
    </motion.div>
  );
}
