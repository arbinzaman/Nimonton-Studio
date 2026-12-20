'use client';

import * as React from 'react';
import { Copy, Share2, MessageCircle } from 'lucide-react';
import { useToast } from '@/components/feedback/ToastProvider';
import { getPublicInvitationUrl } from '@/lib/utils';
import type { InvitationDesign, LanguageMode } from '@/types';

export function ShareBar({
  slug,
  title,
  palette,
  languageMode,
}: {
  slug: string;
  title: string;
  palette: InvitationDesign['palette'];
  languageMode: LanguageMode;
}) {
  const toast = useToast();
  const url = getPublicInvitationUrl(slug);
  const isBn = languageMode === 'bn';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(isBn ? 'লিংক কপি হয়েছে' : 'Invitation link copied', url);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: isBn
            ? `আপনাকে আন্তরিক আমন্ত্রণ: ${title}`
            : `You are warmly invited: ${title}`,
          url,
        });
      } catch {
        // user dismissed share sheet
      }
    } else {
      await handleCopy();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${title}\n${url}`
  )}`;

  return (
    <div className="w-full max-w-xl pt-6 flex flex-col items-center gap-3">
      <p
        className="text-[11px] uppercase tracking-[0.22em]"
        style={{ color: palette.muted }}
      >
        {isBn ? 'আমন্ত্রণ শেয়ার করুন' : 'Share This Invitation'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
            color: palette.text,
          }}
        >
          <MessageCircle className="h-3.5 w-3.5" style={{ color: palette.accent }} />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
            color: palette.text,
          }}
        >
          <Copy className="h-3.5 w-3.5" style={{ color: palette.accent }} />
          {isBn ? 'লিংক কপি' : 'Copy Link'}
        </button>
        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
            color: palette.text,
          }}
        >
          <Share2 className="h-3.5 w-3.5" style={{ color: palette.accent }} />
          {isBn ? 'শেয়ার' : 'Share'}
        </button>
      </div>
    </div>
  );
}
