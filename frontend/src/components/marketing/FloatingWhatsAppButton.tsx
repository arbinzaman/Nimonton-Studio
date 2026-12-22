'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  // Keep guest invitation pages (/i/...) and the full-bleed editor completely uncluttered
  if (pathname?.startsWith('/i/') || /^\/dashboard\/invitations\/[^/]+\/edit/.test(pathname || '')) {
    return null;
  }

  return (
    <motion.a
      href={buildCustomBuildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_32px_rgba(24,140,68,0.45)]"
    >
      <span className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping" style={{ animationDuration: '2.8s' }} />
      <WhatsAppIcon className="relative z-10 h-7 w-7" />
    </motion.a>
  );
}
