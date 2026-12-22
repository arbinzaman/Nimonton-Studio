'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  Copy,
  Share2,
  Files,
  Archive,
  Trash2,
  Eye,
  Users,
  Globe,
  Calendar,
  Loader2,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { useDashboardLang } from '@/features/dashboard/DashboardLangContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDate, getPublicInvitationUrl, toBengaliDigits } from '@/lib/utils';
import type { Invitation } from '@/types';

export function InvitationCard({ invitation }: { invitation: Invitation }) {
  const qc = useQueryClient();
  const toast = useToast();
  const { isBn, t } = useDashboardLang();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const num = (v: number) => (isBn ? toBengaliDigits(v) : String(v));
  const badgeLabel =
    invitation.status === 'published'
      ? t('পাবলিশড', 'published')
      : invitation.status === 'archived'
        ? t('আর্কাইভ', 'archived')
        : t('ড্রাফট', 'draft');

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['invitations'] });
    void qc.invalidateQueries({ queryKey: ['analytics'] });
  };

  const actionMutation = useMutation({
    mutationFn: async (action: 'publish' | 'unpublish' | 'duplicate' | 'archive' | 'delete') => {
      if (action === 'delete') {
        return apiRequest(`/invitations/${invitation.id}`, { method: 'DELETE' });
      }
      return apiRequest<Invitation>(`/invitations/${invitation.id}/${action}`, {
        method: 'POST',
      });
    },
    onSuccess: (_res, action) => {
      invalidate();
      setConfirmDelete(false);
      const messages = {
        publish: ['Invitation published', `Live at /i/${invitation.slug}`],
        unpublish: ['Moved to draft', 'Public link is now private.'],
        duplicate: ['Invitation duplicated', 'Created a fresh draft copy.'],
        archive: ['Invitation archived', 'Hidden from public access.'],
        delete: ['Invitation deleted', 'Removed permanently from your studio.'],
      };
      toast.success(messages[action][0], messages[action][1]);
    },
    onError: (err) => {
      toast.error('Action failed', err instanceof ApiError ? err.message : 'Please try again.');
    },
  });

  const publicUrl = getPublicInvitationUrl(invitation.slug);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success('URL copied', publicUrl);
    } catch {
      toast.error('Could not copy URL');
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: invitation.title, url: publicUrl });
        return;
      } catch {
        // cancelled
      }
    }
    await handleCopyUrl();
  };

  const bg = invitation.design?.palette?.background || '#FAF5EE';
  const accent = invitation.design?.palette?.accent || '#C5A059';
  const text = invitation.design?.palette?.text || '#2B241E';

  return (
    <>
      <div className="rounded-editorial border border-sand bg-cream overflow-hidden shadow-card flex flex-col transition-all hover:border-gold hover:shadow-editorial">
        {/* Visual Preview Banner */}
        <Link
          href={`/dashboard/invitations/${invitation.id}/edit`}
          className="relative aspect-[16/10] w-full overflow-hidden flex items-center justify-center p-5 text-center border-b border-sand"
          style={{ backgroundColor: bg, color: text }}
        >
          {invitation.coverImageUrl ? (
            <img
              src={invitation.coverImageUrl}
              alt={invitation.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="space-y-1.5 z-10">
              <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: accent }}>
                {invitation.eventCategory}
              </p>
              <p className="font-display text-2xl font-medium leading-tight">
                {invitation.content?.en?.coupleNames || invitation.title}
              </p>
              <p className="font-bn-serif text-sm opacity-85">
                {invitation.content?.bn?.coupleNames}
              </p>
            </div>
          )}

          <div className="absolute top-3 left-3 z-20">
            <Badge
              variant={
                invitation.status === 'published'
                  ? 'sage'
                  : invitation.status === 'archived'
                    ? 'outline'
                    : 'gold'
              }
              className={isBn ? 'font-bn' : ''}
            >
              {badgeLabel}
            </Badge>
          </div>
        </Link>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-medium text-charcoal leading-tight truncate">
              {invitation.title}
            </h3>
            <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-muted ${isBn ? 'font-bn' : ''}`}>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gold-deep" />
                {formatDate(invitation.eventDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-gold-deep" />
                {num(invitation.viewCount ?? 0)} {t('ভিউ', 'views')}
              </span>
              <Link
                href={`/dashboard/invitations/${invitation.id}/rsvps`}
                className="inline-flex items-center gap-1.5 hover:text-gold-deep transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-gold-deep" />
                {num(invitation.rsvpCount ?? 0)} RSVP
              </Link>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Link href={`/dashboard/invitations/${invitation.id}/edit`}>
                <Button variant="primary" size="sm" className={`w-full ${isBn ? 'font-bn' : ''}`}>
                  <Edit3 className="h-3.5 w-3.5" />
                  {t('এডিট করুন', 'Edit')}
                </Button>
              </Link>
              <Link href={`/dashboard/invitations/${invitation.id}/rsvps`}>
                <Button variant="outline" size="sm" className={`w-full ${isBn ? 'font-bn' : ''}`}>
                  <Users className="h-3.5 w-3.5" />
                  {t('অতিথি RSVP', 'RSVPs')}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1 pt-2 border-t border-sand/70">
              <button
                type="button"
                onClick={() =>
                  actionMutation.mutate(invitation.status === 'published' ? 'unpublish' : 'publish')
                }
                disabled={actionMutation.isPending}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-gold-deep hover:bg-gold-soft transition-colors ${isBn ? 'font-bn' : ''}`}
                title={invitation.status === 'published' ? t('আনপাবলিশ', 'Unpublish') : t('পাবলিশ করুন', 'Publish')}
              >
                <Globe className="h-3.5 w-3.5" />
                {invitation.status === 'published' ? t('আনপাবলিশ', 'Unpublish') : t('পাবলিশ করুন', 'Publish')}
              </button>

              <div className="flex items-center gap-0.5">
                {invitation.status === 'published' && (
                  <a
                    href={`/i/${invitation.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full text-stone-muted hover:bg-beige hover:text-charcoal"
                    title="Open live invitation"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="p-1.5 rounded-full text-stone-muted hover:bg-beige hover:text-charcoal"
                  title="Copy URL"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="p-1.5 rounded-full text-stone-muted hover:bg-beige hover:text-charcoal"
                  title="Share"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => actionMutation.mutate('duplicate')}
                  className="p-1.5 rounded-full text-stone-muted hover:bg-beige hover:text-charcoal"
                  title="Duplicate"
                >
                  <Files className="h-3.5 w-3.5" />
                </button>
                {invitation.status !== 'archived' && (
                  <button
                    type="button"
                    onClick={() => actionMutation.mutate('archive')}
                    className="p-1.5 rounded-full text-stone-muted hover:bg-beige hover:text-charcoal"
                    title="Archive"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="p-1.5 rounded-full text-crimson/80 hover:bg-crimson-soft hover:text-crimson"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className={isBn ? 'font-bn-serif' : ''}>
              {t('নিমন্ত্রণপত্র মুছে ফেলবেন?', 'Delete Invitation?')}
            </DialogTitle>
            <DialogDescription className={isBn ? 'font-bn' : ''}>
              {t(
                `এটি "${invitation.title}" এবং এর সব RSVP ও ভিউ তথ্য স্থায়ীভাবে মুছে ফেলবে।`,
                `This permanently removes ${invitation.title} along with all associated RSVP responses and view logs. This action cannot be undone.`
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" className={isBn ? 'font-bn' : ''} onClick={() => setConfirmDelete(false)}>
              {t('বাতিল', 'Cancel')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              className={isBn ? 'font-bn' : ''}
              disabled={actionMutation.isPending}
              onClick={() => actionMutation.mutate('delete')}
            >
              {actionMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {t('স্থায়ীভাবে মুছুন', 'Delete Permanently')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
