'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RotateCcw, Sparkles, X, Eye, ExternalLink } from 'lucide-react';
import { IS_DEMO_MODE, ORIGINAL_SITE_URL } from '@/lib/demoSeed';
import { resetDemoStore } from '@/lib/demoStore';

const TOUR_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/templates', label: 'Templates' },
  { href: '/i/puran-dhakar-goli', label: 'Live Guest Card' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/invitations/demo-inv-1/edit', label: 'Live Editor' },
];

/**
 * Sleek top portfolio tour bar rendered only on the `demo` branch so visitors
 * and recruiters can jump directly between every highlight of Nimonton Studio,
 * open the original live site, and reset demo changes anytime.
 */
export function PortfolioDemoBar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  if (!IS_DEMO_MODE) return null;

  if (collapsed) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFBA73]/60 bg-[#240B10]/95 px-3.5 py-2 text-[11px] font-semibold text-[#F6E2AD] shadow-xl backdrop-blur-sm hover:scale-105 transition-transform"
        >
          <Eye className="h-3.5 w-3.5 text-[#5AE09B]" />
          <span>Demo Tour</span>
        </button>
        <a
          href={ORIGINAL_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-[#DFBA73]/70 bg-[#DFBA73] px-3 py-2 text-[11px] font-bold text-[#240B10] shadow-xl hover:brightness-105 transition-all"
        >
          <span>Original Site</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-50 border-b border-[#DFBA73]/40 bg-[#240B10] text-[#F6E2AD] shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3.5 py-2 text-[11px]">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3A161E] border border-[#5AE09B]/45 px-2.5 py-0.5 font-semibold tracking-wide text-[#9AF5C4]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5AE09B] animate-pulse" />
            PORTFOLIO DEMO
          </span>
          <span className="hidden xl:inline text-[#E8D5B8]/80">
            Interactive preview — no login required
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {TOUR_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-1 font-medium transition-colors ${
                  active
                    ? 'bg-[#DFBA73] text-[#240B10] font-semibold'
                    : 'text-[#F6E2AD]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={ORIGINAL_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-[#DFBA73] px-2.5 py-1 text-[10.5px] font-bold text-[#240B10] hover:brightness-105 transition-all"
            title="Visit the original live Nimonton Studio site"
          >
            <span>Original Site</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={() => resetDemoStore()}
            className="inline-flex items-center gap-1 rounded-full border border-[#DFBA73]/40 bg-white/5 px-2.5 py-1 text-[10.5px] font-medium text-[#F6E2AD] hover:bg-white/15 transition-colors"
            title="Reset demo data back to defaults"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Hide demo bar"
            className="rounded-full p-1 text-[#F6E2AD]/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="pointer-events-none sr-only">
        <Sparkles className="h-3 w-3" />
      </div>
    </div>
  );
}
