'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Mail,
  Palette,
  Music2,
  Image as ImageIcon,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  ExternalLink,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { useDashboardLang } from '@/features/dashboard/DashboardLangContext';
import { useToast } from '@/components/feedback/ToastProvider';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { owner, isAdmin, logout } = useAuth();
  const { isBn, setLang, t } = useDashboardLang();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const sidebarItems = React.useMemo(() => {
    const base = [
      { href: '/dashboard', label: t('একনজরে', 'Overview'), icon: LayoutDashboard, exact: true },
      { href: '/dashboard/invitations', label: t('নিমন্ত্রণপত্র', 'Invitations'), icon: Mail },
      { href: '/dashboard/templates', label: t('টেমপ্লেট গ্যালারি', 'Templates'), icon: Palette },
      { href: '/dashboard/media', label: t('ছবির লাইব্রেরি', 'Media Library'), icon: ImageIcon },
      { href: '/dashboard/music', label: t('মিউজিক স্টুডিও', 'Music Studio'), icon: Music2 },
      { href: '/dashboard/rsvps', label: t('অতিথিদের RSVP', 'Guest RSVPs'), icon: Users },
      { href: '/dashboard/settings', label: t('সেটিংস', 'Settings'), icon: Settings },
    ];
    return isAdmin
      ? [...base, { href: '/dashboard/payments', label: t('পেমেন্ট অনুমোদন', 'Payments (Admin)'), icon: CreditCard }]
      : base;
  }, [isAdmin, t]);

  // Use full-bleed workspace for the Invitation Editor
  const isEditorRoute = /^\/dashboard\/invitations\/[^/]+\/edit/.test(pathname || '');
  if (isEditorRoute) {
    return <div className="min-h-screen bg-ivory">{children}</div>;
  }

  const handleLogout = async () => {
    await logout();
    toast.info(
      t('লগ আউট সম্পন্ন', 'Signed out'),
      t('আপনার স্টুডিও সেশন শেষ হয়েছে।', 'Your private studio session has ended.')
    );
    router.replace('/login');
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between px-6 border-b border-sand">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-deep">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className={cn('leading-none text-charcoal', isBn ? 'font-bn-serif text-xl font-bold' : 'font-display text-xl')}>
              {t('নিমন্ত্রণ', 'Nimonton')}
            </p>
            <p className={cn('text-gold-deep mt-1', isBn ? 'font-bn text-[10.5px]' : 'text-[10px] uppercase tracking-[0.22em]')}>
              {t('স্টুডিও', 'Atelier')}
            </p>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden rounded-full p-1.5 hover:bg-beige"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all',
                isBn && 'font-bn',
                active
                  ? 'bg-charcoal text-cream shadow-subtle font-medium'
                  : 'text-stone-muted hover:bg-beige hover:text-charcoal'
              )}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-gold' : 'text-stone-light')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sand p-4 space-y-3">
        <Link
          href="/"
          className={cn(
            'flex items-center justify-between rounded-xl border border-sand bg-cream px-3.5 py-2.5 text-xs text-stone-muted hover:border-gold hover:text-charcoal transition-colors',
            isBn && 'font-bn'
          )}
        >
          <span>{t('পাবলিক সাইট দেখুন', 'View Public Site')}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-deep font-display text-lg">
            {(owner?.name || 'O')[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-charcoal">{owner?.name || t('মালিক', 'Owner')}</p>
            <p className="truncate text-xs text-stone-muted">{owner?.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className={cn('w-full justify-start', isBn && 'font-bn')}
          onClick={handleLogout}
        >
          <LogOut className="h-3.5 w-3.5" />
          {t('লগ আউট', 'Sign Out')}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-sand bg-cream sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-cream shadow-editorial h-full">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sand bg-ivory/90 backdrop-blur px-5 sm:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden rounded-full border border-sand p-2 text-charcoal hover:bg-beige"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className={cn('truncate text-xs text-stone-muted', isBn ? 'font-bn font-medium' : 'uppercase tracking-[0.2em]')}>
              {t('নিমন্ত্রণ স্টুডিও · ৳৬০০ / কার্ড', 'Nimonton Studio · ৳600 / Card')}
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Instant বাং | EN Dashboard Switcher */}
            <div className="inline-flex items-center rounded-full border border-sand bg-cream p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={cn(
                  'rounded-full px-3 py-1 font-bn text-[11px] font-semibold transition-all',
                  isBn ? 'bg-charcoal text-cream shadow-sm' : 'text-stone-muted hover:text-charcoal'
                )}
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold transition-all',
                  !isBn ? 'bg-charcoal text-cream shadow-sm' : 'text-stone-muted hover:text-charcoal'
                )}
              >
                EN
              </button>
            </div>
            <Link href="/dashboard/templates">
              <Button variant="gold" size="sm" className={cn(isBn && 'font-bn')}>
                {t('+ নতুন কার্ড', '+ New Invitation')}
              </Button>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
