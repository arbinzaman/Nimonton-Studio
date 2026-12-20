import * as React from 'react';
import { TemplateGallery } from '@/features/templates/TemplateGallery';
import { LoadingState } from '@/components/feedback/States';

export default function DashboardTemplatesPage() {
  return (
    <React.Suspense fallback={<LoadingState label="Loading gallery..." />}>
      <TemplateGallery authenticatedView />
    </React.Suspense>
  );
}
