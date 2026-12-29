'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthContext';
import { IS_DEMO_MODE, ORIGINAL_SITE_URL } from '@/lib/demoSeed';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/templates', label: 'Templates' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#features', label: 'Atelier Features' },
  { href: '/#faq', label: 'FAQ' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFC795]/45 bg-[#FCF8F1]/82 backdrop-blur-xl shadow-[0_8px_28px_-18px_rgba(78,27,22,0.18)]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold-soft/70 text-gold-deep transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-2xl font-medium tracking-wide text-charcoal leading-none">
              Nimonton
            </span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-gold-deep mt-1">
              Studio · নিমন্ত্রণ
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-sm tracking-wide transition-colors hover:text-gold-deep',
                pathname === item.href ? 'text-gold-deep font-medium' : 'text-stone-muted'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {IS_DEMO_MODE ? (
            <>
              <a
                href={ORIGINAL_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#DFC795] bg-[#FFFDF8] px-3 py-1.5 text-xs font-semibold text-[#4E1B16] hover:bg-[#FAF2E1] transition-colors"
              >
                <span>Original Site</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <Link href="/i/puran-dhakar-goli">
                <Button variant="ghost" size="sm">
                  Live Guest Card
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="gold" size="sm">
                  Open Demo Studio
                </Button>
              </Link>
            </>
          ) : isAuthenticated ? (
            <Link href="/dashboard">
              <Button variant="gold" size="sm">
                Open Studio
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/login?mode=register">
                <Button variant="gold" size="sm">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand text-charcoal"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-sand bg-ivory px-5 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm text-charcoal hover:text-gold-deep"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2 border-t border-sand">
            {IS_DEMO_MODE && (
              <>
                <a
                  href={ORIGINAL_SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                >
                  <Button variant="outline" className="w-full gap-1.5">
                    Original Site <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
                <Link href="/i/puran-dhakar-goli" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Live Guest Card
                  </Button>
                </Link>
              </>
            )}
            <Link href={IS_DEMO_MODE || isAuthenticated ? '/dashboard' : '/login?mode=register'} onClick={() => setOpen(false)}>
              <Button variant="gold" className="w-full">
                {IS_DEMO_MODE
                  ? 'Open Demo Studio'
                  : isAuthenticated
                    ? 'Open Studio Dashboard'
                    : 'Get Started (৳600 / Card)'}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
