'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { PapercutEnvelope3D } from '@/components/invitation-3d/PapercutEnvelope3D';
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
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-[#F4EEE4] overflow-y-auto"
    >
      <PapercutEnvelope3D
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
        headerTitleBn={eventTitleBn || 'কাগজের ঘর'}
        headerTitleEn={eventTitleEn || 'Invitation'}
        defaultLanguage={languageMode === 'en' ? 'en' : 'bn'}
        languageMode={languageMode}
        mode="intro"
        onAudioUnlock={onAudioUnlock}
        onOpenComplete={onOpen}
        onClose={onOpen}
      />
    </motion.div>
  );
}
