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
import { useToast } from '@/components/feedback/ToastProvider';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const SIDEBAR_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/invitations', label: 'Invitations', icon: Mail },
  { href: '/dashboard/templates', label: 'Templates', icon: Palette },
  { href: '/dashboard/media', label: 'Media Library', icon: ImageIcon },
  { href: '/dashboard/music', label: 'Music Studio', icon: Music2 },
  { href: '/dashboard/rsvps', label: 'Guest RSVPs', icon: Users },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { owner, isAdmin, logout } = useAuth();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const visibleSidebarItems = React.useMemo(
    () =>
      isAdmin
        ? [...SIDEBAR_ITEMS, { href: '/dashboard/payments', label: 'Payments (Admin)', icon: CreditCard }]
        : SIDEBAR_ITEMS,
    [isAdmin]
  );

  // Use full-bleed workspace for the Invitation Editor
  const isEditorRoute = /^\/dashboard\/invitations\/[^/]+\/edit/.test(pathname || '');
  if (isEditorRoute) {
    return <div className="min-h-screen bg-ivory">{children}</div>;
  }

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out', 'Your private studio session has ended.');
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
            <p className="font-display text-xl leading-none text-charcoal">Nimonton</p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold-deep mt-1">
              Atelier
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
        {visibleSidebarItems.map((item) => {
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
          className="flex items-center justify-between rounded-xl border border-sand bg-cream px-3.5 py-2.5 text-xs text-stone-muted hover:border-gold hover:text-charcoal transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-deep font-display text-lg">
            {(owner?.name || 'O')[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-charcoal">{owner?.name || 'Owner'}</p>
            <p className="truncate text-xs text-stone-muted">{owner?.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sand bg-ivory/90 backdrop-blur px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden rounded-full border border-sand p-2 text-charcoal hover:bg-beige"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs uppercase tracking-[0.2em] text-stone-muted">
              Nimonton Studio · ৳600 / Card
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard/templates">
              <Button variant="gold" size="sm">
                + New Invitation
              </Button>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
