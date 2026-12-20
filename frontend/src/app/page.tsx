import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HomeClient } from '@/components/home/HomeClient';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <SiteHeader />
      <main className="flex-1">
        <HomeClient />
      </main>
      <SiteFooter />
    </div>
  );
}
