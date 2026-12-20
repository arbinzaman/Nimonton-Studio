import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function TemplatesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl px-5 sm:px-8 py-16 text-center">
        <h1 className="font-display text-5xl text-charcoal mb-4">Template Gallery</h1>
        <p className="text-stone-muted mb-6">
          15 original Bengali &amp; English invitation designs loading in Phase 03.
        </p>
        <Link href="/dashboard">
          <Button variant="gold">Go to Dashboard</Button>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
