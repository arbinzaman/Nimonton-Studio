'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, Search, Trash2, Eye, Users, Sparkles } from 'lucide-react';
import { apiRequest, downloadAuthenticatedCsv, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { Invitation, InvitationAnalytics, RsvpResponse } from '@/types';

export default function InvitationRsvpsPage() {
  const params = useParams<{ id: string }>();
  const invitationId = params.id;
  const qc = useQueryClient();
  const toast = useToast();

  const [search, setSearch] = React.useState('');
  const [attendance, setAttendance] = React.useState('all');

  const { data: invitation } = useQuery({
    queryKey: ['invitation', invitationId],
    queryFn: () => apiRequest<Invitation>(`/invitations/${invitationId}`),
  });

  const { data: analytics } = useQuery({
    queryKey: ['analytics', 'invitation', invitationId],
    queryFn: () => apiRequest<InvitationAnalytics>(`/analytics/invitations/${invitationId}`),
  });

  const { data: rsvps = [], isLoading, error, refetch } = useQuery({
    queryKey: ['rsvps', invitationId, search, attendance],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (attendance !== 'all') qs.set('attendance', attendance);
      const str = qs.toString();
      return apiRequest<RsvpResponse[]>(
        `/invitations/${invitationId}/rsvps${str ? `?${str}` : ''}`
      );
    },
  });

  const deleteRsvp = useMutation({
    mutationFn: (rsvpId: string) => apiRequest(`/rsvps/${rsvpId}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['rsvps'] });
      void qc.invalidateQueries({ queryKey: ['analytics'] });
      toast.info('RSVP entry removed');
    },
    onError: (err) => {
      toast.error('Delete failed', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  const handleExport = async () => {
    try {
      await downloadAuthenticatedCsv(
        `/invitations/${invitationId}/rsvps/export`,
        `rsvps-${invitation?.slug || invitationId}.csv`
      );
      toast.success('CSV exported');
    } catch (err) {
      toast.error('Export failed', err instanceof ApiError ? err.message : 'Try again.');
    }
  };

  const maxViews = Math.max(1, ...(analytics?.viewsByDay.map((d) => d.views) || [1]));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/dashboard/invitations"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-stone-muted hover:text-gold-deep"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Invitations
          </Link>
          <h1 className="font-display text-4xl font-medium text-charcoal">
            {invitation?.title || 'Invitation'} — RSVPs &amp; Analytics
          </h1>
        </div>
        <Button variant="gold" onClick={() => void handleExport()}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-5">
          <Eye className="h-4 w-4 text-gold-deep mb-2" />
          <p className="font-display text-3xl text-charcoal">{analytics?.totalViews ?? 0}</p>
          <p className="text-[11px] uppercase tracking-wider text-stone-muted">Total Views</p>
        </Card>
        <Card className="p-5">
          <Sparkles className="h-4 w-4 text-gold-deep mb-2" />
          <p className="font-display text-3xl text-charcoal">
            {analytics?.estimatedUniqueVisitors ?? 0}
          </p>
          <p className="text-[11px] uppercase tracking-wider text-stone-muted">Unique Visitors</p>
        </Card>
        <Card className="p-5">
          <Users className="h-4 w-4 text-sage mb-2" />
          <p className="font-display text-3xl text-charcoal">
            {analytics?.attending ?? 0}
            <span className="text-xs font-sans text-stone-muted ml-1">
              ({analytics?.attendingHeadcount ?? 0})
            </span>
          </p>
          <p className="text-[11px] uppercase tracking-wider text-sage">Attending</p>
        </Card>
        <Card className="p-5">
          <p className="font-display text-3xl text-charcoal mt-6">{analytics?.maybe ?? 0}</p>
          <p className="text-[11px] uppercase tracking-wider text-gold-deep">Maybe</p>
        </Card>
        <Card className="p-5">
          <p className="font-display text-3xl text-charcoal mt-6">{analytics?.notAttending ?? 0}</p>
          <p className="text-[11px] uppercase tracking-wider text-crimson">Declined</p>
        </Card>
      </div>

      {/* Simple Editorial Views Bar Chart */}
      {analytics && analytics.viewsByDay.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Views (Last 14 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-32 pt-4">
              {analytics.viewsByDay.map((d) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] text-stone-muted">{d.views}</span>
                  <div
                    className="w-full rounded-t-md bg-gold/80 transition-all min-h-[4px]"
                    style={{ height: `${Math.max(8, (d.views / maxViews) * 80)}px` }}
                  />
                  <span className="text-[9px] text-stone-light">{d.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-stone-light absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search guest name, phone, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={attendance}
          onChange={(e) => setAttendance(e.target.value)}
          className="h-11 rounded-xl border border-sand-dark bg-cream px-4 text-sm"
        >
          <option value="all">All Responses</option>
          <option value="attending">Attending</option>
          <option value="maybe">Maybe</option>
          <option value="not_attending">Not Attending</option>
        </select>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <LoadingState label="Loading guest list..." />
        ) : error ? (
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Failed to load RSVPs.'}
            onRetry={() => refetch()}
          />
        ) : rsvps.length === 0 ? (
          <div className="p-12 text-center text-sm text-stone-muted">
            No RSVP responses match your filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-beige/70 border-b border-sand text-[11px] uppercase tracking-wider text-stone-muted">
                <tr>
                  <th className="px-5 py-3.5">Guest</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Guests</th>
                  <th className="px-5 py-3.5">Message</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {rsvps.map((r) => (
                  <tr key={r.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-4">
                      <p className="font-medium text-charcoal">{r.guestName}</p>
                      {r.phone && <p className="text-xs text-stone-muted">{r.phone}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          r.attendance === 'attending'
                            ? 'sage'
                            : r.attendance === 'maybe'
                              ? 'gold'
                              : 'crimson'
                        }
                      >
                        {r.attendance.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">{r.guestCount}</td>
                    <td className="px-5 py-4 max-w-xs text-xs text-stone-muted">
                      {r.message || '—'}
                    </td>
                    <td className="px-5 py-4 text-xs text-stone-muted whitespace-nowrap">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteRsvp.mutate(r.id)}
                        className="p-1.5 rounded-full text-crimson hover:bg-crimson-soft"
                        aria-label="Delete RSVP"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
