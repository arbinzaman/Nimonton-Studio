'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { WHATSAPP_DISPLAY, buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  // Keep public guest invitation pages (/i/...) and the full-bleed editor uncluttered
  if (pathname?.startsWith('/i/') || /^\/dashboard\/invitations\/[^/]+\/edit/.test(pathname || '')) {
    return null;
  }

  return (
    <a
      href={buildCustomBuildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp ${WHATSAPP_DISPLAY}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-white shadow-[0_10px_28px_rgba(24,140,68,0.42)] hover:scale-105 transition-transform"
    >
      <MessageCircle className="h-5 w-5 fill-white/20" />
      <span className="hidden sm:inline font-bn text-xs font-bold tracking-wide">
        {WHATSAPP_DISPLAY}
      </span>
    </a>
  );
}
