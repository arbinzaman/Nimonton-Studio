'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useAuth } from '@/features/auth/AuthContext';
import { useDashboardLang } from '@/features/dashboard/DashboardLangContext';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, ErrorState, EmptyState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { CARD_PRICE_BDT } from '@/lib/whatsapp';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';

interface AdminPaymentRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  paymentStatus: 'unpaid' | 'pending_verification' | 'paid';
  paymentAmountBdt: number;
  paymentRef?: string | null;
  paymentNote?: string | null;
  paidAt?: string | null;
  updatedAt: string;
  ownerName?: string | null;
  ownerEmail?: string | null;
  ownerPhone?: string | null;
}

export default function AdminPaymentsPage() {
  const { isAdmin } = useAuth();
  const { isBn, t } = useDashboardLang();
  const qc = useQueryClient();
  const toast = useToast();

  const { data: rows = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => apiRequest<AdminPaymentRow[]>('/admin/payments'),
    enabled: isAdmin,
  });

  const action = useMutation({
    mutationFn: ({ id, op }: { id: string; op: 'approve-payment' | 'reject-payment' }) =>
      apiRequest(`/admin/invitations/${id}/${op}`, { method: 'POST' }),
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: ['admin-payments'] });
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success(
        vars.op === 'approve-payment' ? 'Payment approved!' : 'Payment marked unpaid',
        vars.op === 'approve-payment' ? 'User can now publish their card.' : 'Publishing locked.'
      );
    },
    onError: (err) => {
      toast.error('Action failed', err instanceof ApiError ? err.message : 'Try again');
    },
  });

  if (!isAdmin) {
    return (
      <ErrorState message="Admin access is required to manage WhatsApp payment approvals." />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className={`text-gold-deep mb-1 ${isBn ? 'font-bn text-xs font-semibold' : 'text-xs uppercase tracking-[0.2em]'}`}>
            {t('অ্যাডমিন · বিলিং', 'Admin · Billing')}
          </p>
          <h1 className={`${isBn ? 'font-bn-serif text-3xl sm:text-4xl font-bold' : 'font-display text-4xl font-medium'} text-charcoal`}>
            {t('WhatsApp পেমেন্ট অনুমোদন', 'WhatsApp Payment Approvals')}
          </h1>
          <p className="font-bn text-xs text-stone-muted mt-1">
            প্রতি কার্ড ৳{CARD_PRICE_BDT} · WhatsApp-এ পেমেন্ট যাচাই করুন
          </p>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label={t('পেমেন্ট তালিকা লোড হচ্ছে...', 'Loading payment requests...')} />
      ) : error ? (
        <ErrorState message={error instanceof ApiError ? error.message : t('লোড করা যায়নি।', 'Failed to load')} onRetry={() => refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('কোনো কার্ড নেই', 'No cards yet')} description={t('ব্যবহারকারীদের পেমেন্ট রিকোয়েস্ট এখানে দেখা যাবে।', 'User invitations and payment requests will appear here.')} />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl text-charcoal truncate">{row.title}</h3>
                  <Badge
                    variant={
                      row.paymentStatus === 'paid'
                        ? 'sage'
                        : row.paymentStatus === 'pending_verification'
                          ? 'gold'
                          : 'outline'
                    }
                  >
                    {row.paymentStatus === 'paid' && <CheckCircle2 className="h-3 w-3" />}
                    {row.paymentStatus === 'pending_verification' && <Clock className="h-3 w-3" />}
                    {row.paymentStatus}
                  </Badge>
                  <span className="text-xs font-semibold text-gold-deep">৳{row.paymentAmountBdt || CARD_PRICE_BDT}</span>
                </div>
                <p className="text-xs text-stone-muted">
                  User: <strong className="text-charcoal">{row.ownerName || 'Unknown'}</strong> ({row.ownerEmail || '—'})
                  {row.ownerPhone ? ` · Phone: ${row.ownerPhone}` : ''}
                </p>
                <p className="text-xs text-stone-muted">
                  Slug: <code>/i/{row.slug}</code> · Status: {row.status}
                  {row.paymentRef ? ` · Ref: ${row.paymentRef}` : ''}
                  {row.paymentNote ? ` · ${row.paymentNote}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {row.ownerPhone && (
                  <a
                    href={`https://wa.me/${row.ownerPhone.replace(/\D/g, '').replace(/^0/, '880')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3 text-xs font-medium text-[#167A3E]"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp User
                  </a>
                )}
                {row.paymentStatus !== 'paid' && (
                  <Button
                    size="sm"
                    variant="gold"
                    className={isBn ? 'font-bn' : ''}
                    disabled={action.isPending}
                    onClick={() => action.mutate({ id: row.id, op: 'approve-payment' })}
                  >
                    {action.isPending && action.variables?.id === row.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {t('অনুমোদন দিন (Paid)', 'Approve (Paid)')}
                  </Button>
                )}
                {row.paymentStatus !== 'unpaid' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className={isBn ? 'font-bn' : ''}
                    disabled={action.isPending}
                    onClick={() => action.mutate({ id: row.id, op: 'reject-payment' })}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {t('আনপেইড করুন', 'Mark Unpaid')}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
