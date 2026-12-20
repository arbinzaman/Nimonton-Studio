'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Mail,
  Globe,
  FileEdit,
  Eye,
  Users,
  CheckCircle2,
  HelpCircle,
  XCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { InvitationCard } from '@/features/invitations/InvitationCard';
import { formatDate } from '@/lib/utils';
import type { AnalyticsOverview, Invitation } from '@/types';

export default function DashboardOverviewPage() {
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
    refetch,
  } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => apiRequest<AnalyticsOverview>('/analytics/overview'),
  });

  const { data: invitations = [], isLoading: invLoading } = useQuery({
    queryKey: ['invitations', 'all'],
    queryFn: () => apiRequest<Invitation[]>('/invitations'),
  });

  if (analyticsLoading || invLoading) {
    return <LoadingState label="Loading your studio overview..." />;
  }

  if (analyticsError) {
    return (
      <ErrorState
        message={
          analyticsError instanceof ApiError
            ? analyticsError.message
            : 'Could not load dashboard analytics.'
        }
        onRetry={() => refetch()}
      />
    );
  }

  const kpis = [
    { label: 'Total Invitations', value: analytics?.totalInvitations ?? 0, icon: Mail },
    { label: 'Published', value: analytics?.publishedInvitations ?? 0, icon: Globe },
    { label: 'Drafts', value: analytics?.draftInvitations ?? 0, icon: FileEdit },
    { label: 'Total Views', value: analytics?.totalViews ?? 0, icon: Eye },
    { label: 'Unique Visitors', value: analytics?.estimatedUniqueVisitors ?? 0, icon: Sparkles },
    { label: 'Total RSVPs', value: analytics?.totalRsvps ?? 0, icon: Users },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-deep mb-1">Welcome Back</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-charcoal">
            Studio Overview
          </h1>
          <p className="text-sm text-stone-muted mt-1">
            Live database statistics across your invitations, guest views, and RSVPs.
          </p>
        </div>
        <Link href="/dashboard/templates">
          <Button variant="gold">
            Create Invitation
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5 space-y-2">
              <Icon className="h-4 w-4 text-gold-deep" />
              <p className="font-display text-3xl font-medium text-charcoal leading-none">
                {item.value}
              </p>
              <p className="text-[11px] uppercase tracking-[0.12em] text-stone-muted">
                {item.label}
              </p>
            </Card>
          );
        })}
      </div>

      {/* RSVP Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4 border-sage/30 bg-sage-soft/40">
          <CheckCircle2 className="h-7 w-7 text-sage shrink-0" />
          <div>
            <p className="font-display text-3xl text-charcoal leading-none">
              {analytics?.attending ?? 0}{' '}
              <span className="text-sm font-sans text-stone-muted">
                ({analytics?.attendingHeadcount ?? 0} guests)
              </span>
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-sage mt-1">Attending</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-gold/30 bg-gold-soft/40">
          <HelpCircle className="h-7 w-7 text-gold-deep shrink-0" />
          <div>
            <p className="font-display text-3xl text-charcoal leading-none">
              {analytics?.maybe ?? 0}
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-gold-deep mt-1">Maybe</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-crimson/25 bg-crimson-soft/40">
          <XCircle className="h-7 w-7 text-crimson shrink-0" />
          <div>
            <p className="font-display text-3xl text-charcoal leading-none">
              {analytics?.notAttending ?? 0}
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-crimson mt-1">Not Attending</p>
          </div>
        </Card>
      </div>

      {/* Recent Invitations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-medium text-charcoal">Your Invitations</h2>
          <Link
            href="/dashboard/invitations"
            className="text-xs uppercase tracking-[0.16em] text-gold-deep hover:underline"
          >
            View All →
          </Link>
        </div>

        {invitations.length === 0 ? (
          <EmptyState
            title="Begin your first invitation"
            description="Choose from 15 original Bengali & English editorial templates to craft your first invitation draft."
            actionLabel="Browse Templates"
            onAction={() => {
              window.location.href = '/dashboard/templates';
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {invitations.slice(0, 6).map((inv) => (
              <InvitationCard key={inv.id} invitation={inv} />
            ))}
          </div>
        )}
      </div>

      {/* Recent RSVPs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Guest Responses</CardTitle>
          <Link href="/dashboard/rsvps" className="text-xs text-gold-deep hover:underline">
            Manage All →
          </Link>
        </CardHeader>
        <CardContent>
          {!analytics?.recentRsvps || analytics.recentRsvps.length === 0 ? (
            <p className="text-sm text-stone-muted py-4">
              No RSVP responses yet. Publish an invitation and share its link to welcome guests.
            </p>
          ) : (
            <div className="divide-y divide-sand">
              {analytics.recentRsvps.map((rsvp) => (
                <div
                  key={rsvp.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-charcoal">{rsvp.guestName}</p>
                    <p className="text-xs text-stone-muted">
                      {rsvp.invitationTitle} · {formatDate(rsvp.createdAt)}
                      {rsvp.message ? ` · "${rsvp.message}"` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        rsvp.attendance === 'attending'
                          ? 'sage'
                          : rsvp.attendance === 'maybe'
                            ? 'gold'
                            : 'crimson'
                      }
                    >
                      {rsvp.attendance.replace('_', ' ')}
                    </Badge>
                    {rsvp.attendance !== 'not_attending' && (
                      <span className="text-xs text-stone-muted">{rsvp.guestCount} guest(s)</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
