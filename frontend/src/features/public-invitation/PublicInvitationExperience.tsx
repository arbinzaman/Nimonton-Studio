'use client';

import * as React from 'react';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import {
  createCustomYoutubeTrack,
  getTemplateDefaultYoutubeTrack,
} from '@/lib/youtubeMusic';
import { apiRequest } from '@/lib/apiClient';
import type { Invitation, MusicSettings } from '@/types';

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

  const effectiveTrack = React.useMemo(() => {
    if (invitation.musicTrack?.audioUrl) return invitation.musicTrack;
    if (invitation.musicSettings?.customYoutubeUrl) {
      const custom = createCustomYoutubeTrack(
        invitation.musicSettings.customYoutubeUrl,
        invitation.musicSettings.customYoutubeTitle
      );
      if (custom) return custom;
    }
    return getTemplateDefaultYoutubeTrack(invitation.slug, invitation.eventCategory);
  }, [invitation]);

  const effectiveMusicSettings: MusicSettings = React.useMemo(
    () => ({
      enabled: invitation.musicSettings?.enabled ?? true,
      volume: invitation.musicSettings?.volume ?? 0.7,
      autoplay: invitation.musicSettings?.autoplay ?? true,
      showPlayer: invitation.musicSettings?.showPlayer ?? true,
      customYoutubeUrl: invitation.musicSettings?.customYoutubeUrl ?? null,
      customYoutubeTitle: invitation.musicSettings?.customYoutubeTitle ?? null,
    }),
    [invitation.musicSettings]
  );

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
        track={effectiveTrack}
        settings={effectiveMusicSettings}
        autoStartTrigger={musicTrigger}
      />
    </div>
  );
}
