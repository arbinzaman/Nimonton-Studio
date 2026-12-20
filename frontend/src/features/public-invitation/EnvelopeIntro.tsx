'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Envelope3DCard } from '@/components/invitation-3d/Envelope3DCard';
import type { InvitationDesign, LanguageMode } from '@/types';

export function EnvelopeIntro({
  coupleNamesEn,
  coupleNamesBn,
  eyebrowEn,
  eyebrowBn,
  eventTitleEn,
  eventTitleBn,
  dateLabelEn,
  dateLabelBn,
  venueEn,
  venueBn,
  messageEn,
  messageBn,
  languageMode,
  envelopeStyle,
  onAudioUnlock,
  onOpen,
}: {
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
  languageMode: LanguageMode;
  envelopeStyle: InvitationDesign['envelopeStyle'];
  onAudioUnlock?: () => void;
  onOpen: () => void;
}) {
  const showEn = languageMode === 'en' || languageMode === 'bilingual';
  const showBn = languageMode === 'bn' || languageMode === 'bilingual';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-5 bg-ivory-paper overflow-y-auto"
    >
      <div className="mb-4 text-center space-y-1.5 max-w-md">
        <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-gold-deep">
          <Sparkles className="h-3.5 w-3.5" />
          Nimonton Studio · নিমন্ত্রণ
        </p>
        {showEn && (
          <p className="text-xs uppercase tracking-[0.2em] text-stone-muted">{eventTitleEn}</p>
        )}
        {showBn && <p className="font-bn text-sm text-stone-muted">{eventTitleBn}</p>}
      </div>

      <Envelope3DCard
        coupleNamesEn={coupleNamesEn}
        coupleNamesBn={coupleNamesBn}
        eyebrowEn={eyebrowEn}
        eyebrowBn={eyebrowBn}
        eventTitleEn={eventTitleEn}
        eventTitleBn={eventTitleBn}
        dateLabelEn={dateLabelEn}
        dateLabelBn={dateLabelBn}
        venueEn={venueEn}
        venueBn={venueBn}
        messageEn={messageEn}
        messageBn={messageBn}
        languageMode={languageMode}
        envelopeStyle={envelopeStyle}
        interactiveMode="intro"
        onAudioUnlock={onAudioUnlock}
        onOpenComplete={onOpen}
      />

      <p className="mt-4 text-[11px] text-stone-light text-center">
        Tap the wax seal to unseal your invitation &amp; start the background melody
      </p>
    </motion.div>
  );
}
