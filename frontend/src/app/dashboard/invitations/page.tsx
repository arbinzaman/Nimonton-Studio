'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Palette, Loader2 } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InvitationCard } from '@/features/invitations/InvitationCard';
import type { Invitation } from '@/types';

const STATUS_TABS = ['all', 'published', 'draft', 'archived'] as const;

export default function InvitationsListPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const toast = useToast();
  const [status, setStatus] = React.useState<(typeof STATUS_TABS)[number]>('all');
  const [search, setSearch] = React.useState('');

  const { data: invitations = [], isLoading, error, refetch } = useQuery({
    queryKey: ['invitations', status, search],
    queryFn: () => {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (search.trim()) params.set('search', search.trim());
      const qs = params.toString();
      return apiRequest<Invitation[]>(`/invitations${qs ? `?${qs}` : ''}`);
    },
  });

  const createBlank = useMutation({
    mutationFn: () =>
      apiRequest<Invitation>('/invitations', {
        method: 'POST',
        body: { title: 'Untitled Invitation', languageMode: 'bilingual' },
      }),
    onSuccess: (draft) => {
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success('Draft created', 'Opening editor...');
      router.push(`/dashboard/invitations/${draft.id}/edit`);
    },
    onError: (err) => {
      toast.error('Could not create draft', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-deep mb-1">Collection</p>
          <h1 className="font-display text-4xl font-medium text-charcoal">All Invitations</h1>
          <p className="text-sm text-stone-muted mt-1">
            Create, customize, publish, duplicate, or archive your personal digital invitations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => createBlank.mutate()}
            disabled={createBlank.isPending}
          >
            {createBlank.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Blank Draft
          </Button>
          <Link href="/dashboard/templates">
            <Button variant="gold">
              <Palette className="h-4 w-4" />
              From Template
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="inline-flex rounded-full bg-beige p-1 border border-sand">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatus(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                status === tab
                  ? 'bg-cream text-charcoal shadow-subtle'
                  : 'text-stone-muted hover:text-charcoal'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-stone-light absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search title, slug, couple..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading invitations..." />
      ) : error ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Failed to load invitations.'}
          onRetry={() => refetch()}
        />
      ) : invitations.length === 0 ? (
        <EmptyState
          title="No invitations found"
          description="Pick an original design from the template library or create a blank draft to begin."
          actionLabel="Browse Templates"
          onAction={() => router.push('/dashboard/templates')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invitations.map((inv) => (
            <InvitationCard key={inv.id} invitation={inv} />
          ))}
        </div>
      )}
    </div>
  );
}
