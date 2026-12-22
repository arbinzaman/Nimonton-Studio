'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Search, Trash2 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedCsv, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { useDashboardLang } from '@/features/dashboard/DashboardLangContext';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { RsvpResponse } from '@/types';

export default function AllRsvpsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { isBn, t } = useDashboardLang();
  const [search, setSearch] = React.useState('');
  const [attendance, setAttendance] = React.useState('all');

  const statusText = (s: string) =>
    s === 'attending'
      ? t('আসছেন', 'attending')
      : s === 'maybe'
        ? t('অনিশ্চিত', 'maybe')
        : t('আসছেন না', 'not attending');

  const { data: rsvps = [], isLoading, error, refetch } = useQuery({
    queryKey: ['rsvps', 'all', search, attendance],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (attendance !== 'all') qs.set('attendance', attendance);
      const str = qs.toString();
      return apiRequest<RsvpResponse[]>(`/rsvps${str ? `?${str}` : ''}`);
    },
  });

  const deleteRsvp = useMutation({
    mutationFn: (rsvpId: string) => apiRequest(`/rsvps/${rsvpId}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['rsvps'] });
      void qc.invalidateQueries({ queryKey: ['analytics'] });
      toast.info('RSVP entry deleted');
    },
    onError: (err) => {
      toast.error('Delete failed', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  const handleExport = async () => {
    try {
      await downloadAuthenticatedCsv('/rsvps/export', 'nimonton-all-rsvps.csv');
      toast.success('CSV exported');
    } catch (err) {
      toast.error('Export failed', err instanceof ApiError ? err.message : 'Try again.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-gold-deep mb-1 ${isBn ? 'font-bn text-xs font-semibold' : 'text-xs uppercase tracking-[0.2em]'}`}>
            {t('অতিথি তালিকা', 'Guestbook')}
          </p>
          <h1 className={`${isBn ? 'font-bn-serif text-3xl sm:text-4xl font-bold' : 'font-display text-4xl font-medium'} text-charcoal`}>
            {t('অতিথিদের RSVP তালিকা', 'All Guest RSVPs')}
          </h1>
          <p className={`text-sm text-stone-muted mt-1 ${isBn ? 'font-bn' : ''}`}>
            {t(
              'সব নিমন্ত্রণপত্রের অতিথিদের উত্তর খুঁজুন, ফিল্টার করুন ও CSV ডাউনলোড করুন।',
              'Search, filter, review messages, and export guest lists across all invitations.'
            )}
          </p>
        </div>
        <Button variant="gold" className={isBn ? 'font-bn' : ''} onClick={() => void handleExport()}>
          <Download className="h-4 w-4" /> {t('সব CSV ডাউনলোড', 'Export All CSV')}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-stone-light absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder={t('অতিথির নাম, ফোন, কার্ড বা বার্তা খুঁজুন...', 'Search by guest, phone, invitation, or message...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`pl-10 ${isBn ? 'font-bn' : ''}`}
          />
        </div>
        <select
          value={attendance}
          onChange={(e) => setAttendance(e.target.value)}
          className={`h-11 rounded-xl border border-sand-dark bg-cream px-4 text-sm ${isBn ? 'font-bn' : ''}`}
        >
          <option value="all">{t('সব উত্তর', 'All Responses')}</option>
          <option value="attending">{t('আসছেন', 'Attending')}</option>
          <option value="maybe">{t('অনিশ্চিত', 'Maybe')}</option>
          <option value="not_attending">{t('আসছেন না', 'Not Attending')}</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <LoadingState label={t('RSVP লোড হচ্ছে...', 'Loading all RSVPs...')} />
        ) : error ? (
          <ErrorState
            message={error instanceof ApiError ? error.message : t('RSVP লোড করা যায়নি।', 'Failed to load RSVPs.')}
            onRetry={() => refetch()}
          />
        ) : rsvps.length === 0 ? (
          <div className={`p-12 text-center text-sm text-stone-muted ${isBn ? 'font-bn' : ''}`}>
            {t(
              'এখনও কোনো RSVP আসেনি। কার্ড পাবলিশ করে লিংক শেয়ার করুন।',
              'No RSVP responses yet. Publish an invitation to start collecting guest replies.'
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className={`bg-beige/70 border-b border-sand text-stone-muted ${isBn ? 'font-bn text-xs font-semibold' : 'text-[11px] uppercase tracking-wider'}`}>
                <tr>
                  <th className="px-5 py-3.5">{t('অতিথি', 'Guest')}</th>
                  <th className="px-5 py-3.5">{t('নিমন্ত্রণপত্র', 'Invitation')}</th>
                  <th className="px-5 py-3.5">{t('অবস্থা', 'Status')}</th>
                  <th className="px-5 py-3.5">{t('অতিথি সংখ্যা', 'Guests')}</th>
                  <th className="px-5 py-3.5">{t('বার্তা', 'Message')}</th>
                  <th className="px-5 py-3.5">{t('তারিখ', 'Date')}</th>
                  <th className="px-5 py-3.5 text-right">{t('অ্যাকশন', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {rsvps.map((r) => (
                  <tr key={r.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-4">
                      <p className={`font-medium text-charcoal ${isBn ? 'font-bn' : ''}`}>{r.guestName}</p>
                      {r.phone && <p className="text-xs text-stone-muted">{r.phone}</p>}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <Link
                        href={`/dashboard/invitations/${r.invitationId}/rsvps`}
                        className="text-gold-deep hover:underline"
                      >
                        {r.invitationTitle}
                      </Link>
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
                        className={isBn ? 'font-bn' : ''}
                      >
                        {statusText(r.attendance)}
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
