'use client';

import * as React from 'react';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import { apiRequest } from '@/lib/apiClient';
import type { Invitation } from '@/types';

function resolveThemeSlug(invitation: Invitation): string {
  if (invitation.templateId && invitation.templateId.startsWith('tpl-')) {
    return invitation.templateId.slice(4);
  }
  if (invitation.design?.layoutVariant && invitation.design.layoutVariant.includes('-')) {
    return invitation.design.layoutVariant;
  }
  return invitation.slug;
}

export function PublicInvitationExperience({ invitation }: { invitation: Invitation }) {
  const [musicTrigger, setMusicTrigger] = React.useState(0);
  const theme = getStorybookTheme(resolveThemeSlug(invitation), invitation.eventCategory);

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

  return (
    <div className="min-h-[100dvh] w-full bg-[#ECE3D4] p-0 sm:py-6 sm:px-4 flex items-center justify-center">
      <AnimatedInvitationExperience
        slug={invitation.slug}
        title={invitation.title}
        content={invitation.content}
        design={invitation.design}
        languageMode={invitation.languageMode}
        eventDate={invitation.eventDate}
        eventTime={invitation.eventTime}
        coverImageUrl={invitation.coverImageUrl}
        media={invitation.media || []}
        theme={theme}
        fullScreenMobile
        onAudioUnlock={() => setMusicTrigger((n) => n + 1)}
      />

      <FloatingMusicPlayer
        track={invitation.musicTrack}
        settings={invitation.musicSettings}
        autoStartTrigger={musicTrigger}
      />
    </div>
  );
}
