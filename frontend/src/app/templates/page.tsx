import * as React from 'react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { TemplateGallery } from '@/features/templates/TemplateGallery';
import { LoadingState } from '@/components/feedback/States';

export default function TemplatesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-5 sm:px-8 py-14">
        <React.Suspense fallback={<LoadingState label="Loading gallery..." />}>
          <TemplateGallery />
        </React.Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
