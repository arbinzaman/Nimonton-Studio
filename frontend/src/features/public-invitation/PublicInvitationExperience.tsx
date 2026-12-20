'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Languages } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { InvitationRenderer } from '@/features/templates/InvitationRenderer';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { EnvelopeIntro } from './EnvelopeIntro';
import { CountdownTimer } from './CountdownTimer';
import { PhotoGallery } from './PhotoGallery';
import { RsvpForm } from './RsvpForm';
import { ShareBar } from './ShareBar';
import type { Invitation, LanguageMode } from '@/types';

export function PublicInvitationExperience({ invitation }: { invitation: Invitation }) {
  const [envelopeOpen, setEnvelopeOpen] = React.useState(!invitation.design.showEnvelope);
  const [musicTrigger, setMusicTrigger] = React.useState(0);
  const [displayLang, setDisplayLang] = React.useState<LanguageMode>(invitation.languageMode);

  // Track a single view event upon opening the published invitation page
  React.useEffect(() => {
    void apiRequest(`/public/${encodeURIComponent(invitation.slug)}/view`, {
      method: 'POST',
      body: { referrer: typeof document !== 'undefined' ? document.referrer : '' },
      skipAuthCsrf: true,
    }).catch(() => {
      // Never disturb guest experience if view tracking fails
    });
  }, [invitation.slug]);

  const handleAudioUnlock = () => {
    setMusicTrigger((n) => n + 1);
  };

  const handleOpenEnvelope = () => {
    setEnvelopeOpen(true);
  };

  return (
    <div
      className="min-h-screen py-8 sm:py-14 px-4 sm:px-6 transition-colors"
      style={{ backgroundColor: invitation.design.palette.background }}
    >
      <AnimatePresence>
        {!envelopeOpen && (
          <EnvelopeIntro
            coupleNamesEn={invitation.content.en.coupleNames}
            coupleNamesBn={invitation.content.bn.coupleNames}
            eyebrowEn={invitation.content.en.eyebrow}
            eyebrowBn={invitation.content.bn.eyebrow}
            eventTitleEn={invitation.content.en.eventTitle}
            eventTitleBn={invitation.content.bn.eventTitle}
            dateLabelEn={invitation.content.en.dateLabel}
            dateLabelBn={invitation.content.bn.dateLabel}
            venueEn={invitation.content.en.venueName}
            venueBn={invitation.content.bn.venueName}
            messageEn={invitation.content.en.message}
            messageBn={invitation.content.bn.message}
            languageMode={invitation.languageMode}
            envelopeStyle={invitation.design.envelopeStyle}
            onAudioUnlock={handleAudioUnlock}
            onOpen={handleOpenEnvelope}
          />
        )}
      </AnimatePresence>

      {/* Optional Guest Language Switcher for Bilingual Invitations */}
      {envelopeOpen && invitation.languageMode === 'bilingual' && (
        <div className="fixed top-4 right-4 z-30 flex items-center gap-1 rounded-full border border-gold/40 bg-cream/90 backdrop-blur px-1.5 py-1 shadow-subtle">
          <Languages className="h-3.5 w-3.5 text-gold-deep ml-1.5" />
          {(
            [
              { id: 'bilingual', label: 'Both' },
              { id: 'bn', label: 'বাংলা' },
              { id: 'en', label: 'EN' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDisplayLang(m.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                displayLang === m.id ? 'bg-charcoal text-cream' : 'text-stone-muted hover:text-charcoal'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: envelopeOpen ? 1 : 0, y: envelopeOpen ? 0 : 16 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-3xl"
      >
        <InvitationRenderer
          content={invitation.content}
          design={invitation.design}
          languageMode={displayLang}
          coverImageUrl={invitation.coverImageUrl}
          galleryMedia={invitation.media || []}
        >
          {invitation.design.showCountdown && (
            <CountdownTimer
              eventDate={invitation.eventDate}
              eventTime={invitation.eventTime}
              palette={invitation.design.palette}
              languageMode={displayLang}
            />
          )}

          {invitation.design.showGallery && (
            <PhotoGallery
              media={invitation.media || []}
              palette={invitation.design.palette}
              languageMode={displayLang}
            />
          )}

          {invitation.design.showRsvp && (
            <RsvpForm
              slug={invitation.slug}
              headingEn={invitation.content.en.rsvpHeading}
              headingBn={invitation.content.bn.rsvpHeading}
              noteEn={invitation.content.en.rsvpNote}
              noteBn={invitation.content.bn.rsvpNote}
              palette={invitation.design.palette}
              languageMode={displayLang}
            />
          )}

          <ShareBar
            slug={invitation.slug}
            title={invitation.title}
            palette={invitation.design.palette}
            languageMode={displayLang}
          />
        </InvitationRenderer>

        <p
          className="text-center text-[11px] mt-8 opacity-65 tracking-wide"
          style={{ color: invitation.design.palette.muted }}
        >
          Crafted with Nimonton Studio · নিমন্ত্রণ স্টুডিও
        </p>
      </motion.div>

      <FloatingMusicPlayer
        track={invitation.musicTrack}
        settings={invitation.musicSettings}
        autoStartTrigger={musicTrigger}
      />
    </div>
  );
}
