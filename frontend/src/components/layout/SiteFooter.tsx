'use client';

import * as React from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';
import { apiRequest } from '@/lib/apiClient';
import type { HealthResponse } from '@/types';

export function SiteFooter() {
  const [health, setHealth] = React.useState<'loading' | 'ok' | 'offline'>('loading');
  const [dbState, setDbState] = React.useState<string>('');

  React.useEffect(() => {
    let active = true;
    apiRequest<HealthResponse>('/health', { skipAuthCsrf: true })
      .then((res) => {
        if (!active) return;
        setHealth(res.status === 'ok' ? 'ok' : 'offline');
        setDbState(res.database);
      })
      .catch(() => {
        if (active) setHealth('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="border-t border-sand bg-beige/60">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-deep">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-2xl leading-none text-charcoal">Nimonton Studio</p>
                <p className="font-bn text-xs text-stone-muted mt-1">
                  নিমন্ত্রণ স্টুডিও — ডিজিটাল আমন্ত্রণপত্র প্ল্যাটফর্ম
                </p>
              </div>
            </div>
            <p className="text-sm text-stone-muted max-w-sm leading-relaxed">
              A private editorial atelier crafted for creating heirloom Bengali, English, and
              bilingual digital invitations with music, galleries, and effortless RSVP management.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-sand bg-cream px-3 py-1.5 text-xs text-stone-muted">
              {health === 'loading' && (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                  <span>Connecting to API...</span>
                </>
              )}
              {health === 'ok' && (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                  <span>
                    API Online {dbState ? `· DB: ${dbState}` : ''}
                  </span>
                </>
              )}
              {health === 'offline' && (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-muted" />
                  <span>API Offline</span>
                </>
              )}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-charcoal">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-stone-muted">
              <li>
                <Link href="/templates" className="hover:text-gold-deep transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-gold-deep transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-gold-deep transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-gold-deep transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-charcoal">
              Studio
            </h4>
            <ul className="space-y-2 text-sm text-stone-muted">
              <li>
                <Link href="/login" className="hover:text-gold-deep transition-colors">
                  Sign In / Register
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-gold-deep transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/music" className="hover:text-gold-deep transition-colors">
                  Music Studio
                </Link>
              </li>
              <li>
                <Link href="/dashboard/rsvps" className="hover:text-gold-deep transition-colors">
                  Guest RSVPs
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-charcoal">
              Occasions
            </h4>
            <p className="text-sm text-stone-muted leading-relaxed">
              Weddings · Gaye Holud · Receptions · Engagements · Birthdays · Anniversaries · Baby
              Showers · Graduations · Corporate Galas
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-sand flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-muted">
          <div className="flex flex-wrap items-center gap-3">
            <p>© {new Date().getFullYear()} Nimonton Studio. ৳600 per invitation card.</p>
            <a
              href={buildCustomBuildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Support"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 text-[#167A3E] font-medium hover:bg-[#25D366]/25 transition-colors"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
          <p className="font-bn">ভালোবাসা ও যত্নে নির্মিত · Crafted in Bengali &amp; English</p>
        </div>
      </div>
    </footer>
  );
}
