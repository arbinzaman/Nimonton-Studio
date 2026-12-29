'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Globe,
  Copy,
  ExternalLink,
  FileText,
  Palette,
  Image as ImageIcon,
  Send,
  ChevronDown,
  Lock,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useAuth } from '@/features/auth/AuthContext';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { useAutosave } from '@/hooks/useAutosave';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { CULTURE_OPTIONS, type CultureTheme } from '@/components/diorama/cultureAssets';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import { WhatsAppPaymentModal } from '@/features/payments/WhatsAppPaymentModal';
import { CARD_PRICE_BDT, buildPaymentWhatsAppUrl } from '@/lib/whatsapp';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { ContentPanel } from './ContentPanel';
import { DesignPanel } from './DesignPanel';
import { MediaPanel } from './MediaPanel';
import { EditorMusicPanel } from '@/features/music/EditorMusicPanel';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { createCustomYoutubeTrack, getTemplateDefaultYoutubeTrack } from '@/lib/youtubeMusic';
import { getPublicInvitationUrl } from '@/lib/utils';
import type {
  Invitation,
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  MediaItem,
  MusicSettings,
  MusicTrack,
  PaymentStatus,
} from '@/types';

interface EditableInvitationState {
  title: string;
  slug: string;
  languageMode: LanguageMode;
  eventDate: string;
  eventTime: string;
  coverImageUrl: string | null;
  content: InvitationContent;
  design: InvitationDesign;
  musicTrackId: string | null;
  musicSettings: MusicSettings;
}

function toEditable(inv: Invitation): EditableInvitationState {
  return {
    title: inv.title,
    slug: inv.slug,
    languageMode: inv.languageMode,
    eventDate: inv.eventDate || '',
    eventTime: inv.eventTime || '',
    coverImageUrl: inv.coverImageUrl || null,
    content: inv.content,
    design: { ...inv.design, cultureTheme: inv.design.cultureTheme || 'muslim' },
    musicTrackId: inv.musicTrackId || null,
    musicSettings: inv.musicSettings || {
      enabled: false,
      volume: 0.65,
      autoplay: true,
      showPlayer: true,
    },
  };
}

export function EditorWorkspace({ invitationId }: { invitationId: string }) {
  const qc = useQueryClient();
  const toast = useToast();
  const { owner, isAdmin } = useAuth();

  const { data: invitation, isLoading, error, refetch } = useQuery({
    queryKey: ['invitation', invitationId],
    queryFn: () => apiRequest<Invitation>(`/invitations/${invitationId}`),
  });

  const [initialized, setInitialized] = React.useState(false);
  const [galleryMedia, setGalleryMedia] = React.useState<MediaItem[]>([]);
  const [selectedMusicTrack, setSelectedMusicTrack] = React.useState<MusicTrack | null>(null);
  const [statusState, setStatusState] = React.useState<'draft' | 'published' | 'archived'>('draft');
  const [paymentStatus, setPaymentStatus] = React.useState<PaymentStatus>('unpaid');
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);

  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1);
  const [editLang, setEditLang] = React.useState<'bn' | 'en'>('bn');
  const [mobilePane, setMobilePane] = React.useState<'edit' | 'preview'>('edit');
  const [showAdvancedContent, setShowAdvancedContent] = React.useState(false);
  const [showAdvancedDesign, setShowAdvancedDesign] = React.useState(false);

  const undoRedo = useUndoRedo<EditableInvitationState | null>(null);

  const autosave = useAutosave<EditableInvitationState | null>({
    storageKey: `nimonton-draft-${invitationId}`,
    value: undoRedo.state,
    enabled: initialized && Boolean(undoRedo.state),
    delayMs: 1200,
    onSave: async (payload) => {
      if (!payload) return;
      const updated = await apiRequest<Invitation>(`/invitations/${invitationId}`, {
        method: 'PATCH',
        body: {
          title: payload.title,
          slug: payload.slug,
          languageMode: payload.languageMode,
          eventDate: payload.eventDate || null,
          eventTime: payload.eventTime || null,
          coverImageUrl: payload.coverImageUrl,
          content: payload.content,
          design: payload.design,
          musicTrackId: payload.musicTrackId,
          musicSettings: payload.musicSettings,
        },
      });
      qc.setQueryData(['invitation', invitationId], (prev: Invitation | undefined) => ({
        ...prev,
        ...updated,
        media: prev?.media ?? galleryMedia,
      }));
    },
  });

  React.useEffect(() => {
    if (invitation && !initialized) {
      const baseline = toEditable(invitation);
      undoRedo.reset(baseline);
      setGalleryMedia((invitation.media || []).filter((m) => m.role === 'gallery'));
      setSelectedMusicTrack(invitation.musicTrack || null);
      setStatusState(invitation.status);
      setPaymentStatus(invitation.paymentStatus || (isAdmin ? 'paid' : 'unpaid'));
      autosave.markBaseline(baseline);
      setInitialized(true);
    }
  }, [invitation, initialized, undoRedo, autosave, isAdmin]);

  const publishMutation = useMutation({
    mutationFn: async (action: 'publish' | 'unpublish') => {
      await autosave.saveNow();
      return apiRequest<Invitation>(`/invitations/${invitationId}/${action}`, { method: 'POST' });
    },
    onSuccess: (updated, action) => {
      setStatusState(updated.status);
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success(
        action === 'publish' ? 'পাবলিশ সফল!' : 'আনপাবলিশ হয়েছে',
        action === 'publish' ? `Live at /i/${updated.slug}` : 'কার্ডটি এখন প্রাইভেট।'
      );
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 402) {
        setPaymentModalOpen(true);
        return;
      }
      toast.error('Action failed', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  if (isLoading || !initialized || !undoRedo.state) {
    if (error) {
      return (
        <div className="p-8 max-w-xl mx-auto mt-16">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Could not load invitation.'}
            onRetry={() => refetch()}
          />
        </div>
      );
    }
    return <LoadingState label="Opening simple guided editor..." className="min-h-screen" />;
  }

  const draft = undoRedo.state;
  const updateDraft = (updater: (prev: EditableInvitationState) => EditableInvitationState) => {
    undoRedo.set((curr) => (curr ? updater(curr) : curr));
  };
  const updateLocaleField = (key: keyof InvitationContent['bn'], value: string) => {
    updateDraft((p) => ({
      ...p,
      content: {
        ...p.content,
        [editLang]: {
          ...p.content[editLang],
          [key]: value,
        },
      },
    }));
  };

  const isPaid = isAdmin || paymentStatus === 'paid';
  const publicUrl = getPublicInvitationUrl(draft.slug);

  const handlePublishClick = () => {
    if (statusState === 'published') {
      publishMutation.mutate('unpublish');
      return;
    }
    if (!isPaid) {
      setPaymentModalOpen(true);
      return;
    }
    publishMutation.mutate('publish');
  };

  const STEPS = [
    { id: 1 as const, label: '১. তথ্য', icon: FileText },
    { id: 2 as const, label: '২. সংস্কৃতি', icon: Palette },
    { id: 3 as const, label: '৩. ছবি ও গান', icon: ImageIcon },
    { id: 4 as const, label: '৪. প্রকাশ', icon: Send },
  ];

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-ivory">
      {/* Top Studio Header */}
      <header className="shrink-0 h-16 border-b border-sand bg-cream px-4 flex items-center justify-between gap-2 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/dashboard/invitations"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand hover:bg-beige text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg text-charcoal truncate leading-none">
                {draft.title || 'Untitled Invitation'}
              </h1>
              <Badge variant={statusState === 'published' ? 'sage' : 'gold'} className="hidden sm:inline-flex py-0.5 text-[10px]">
                {statusState}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-muted">
              {autosave.status === 'saving' && (
                <span className="inline-flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin text-gold" /> সেভ হচ্ছে...</span>
              )}
              {autosave.status === 'saved' && (
                <span className="inline-flex items-center gap-1 text-sage"><CheckCircle2 className="h-3 w-3" /> সেভ হয়েছে</span>
              )}
              {autosave.status === 'error' && (
                <button type="button" onClick={() => void autosave.saveNow()} className="inline-flex items-center gap-1 text-crimson hover:underline">
                  <AlertCircle className="h-3 w-3" /> Retry save
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 bg-beige p-1 rounded-full">
            <button type="button" disabled={!undoRedo.canUndo} onClick={undoRedo.undo} className="p-1.5 rounded-full hover:bg-cream disabled:opacity-30" aria-label="Undo">
              <Undo2 className="h-4 w-4" />
            </button>
            <button type="button" disabled={!undoRedo.canRedo} onClick={undoRedo.redo} className="p-1.5 rounded-full hover:bg-cream disabled:opacity-30" aria-label="Redo">
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={() => void autosave.saveNow()} className="hidden md:inline-flex">
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
          <Button
            variant={statusState === 'published' ? 'outline' : 'gold'}
            size="sm"
            disabled={publishMutation.isPending}
            onClick={handlePublishClick}
          >
            {publishMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : !isPaid && statusState !== 'published' ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            <span className="font-bn">
              {statusState === 'published' ? 'আনপাবলিশ' : isPaid ? 'পাবলিশ' : `পাবলিশ (৳${CARD_PRICE_BDT})`}
            </span>
          </Button>
        </div>
      </header>

      {/* Mobile Edit / Preview Switcher */}
      <div className="lg:hidden flex border-b border-sand bg-cream p-1.5 gap-1">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`flex-1 rounded-full py-1.5 font-bn text-xs font-semibold ${mobilePane === 'edit' ? 'bg-charcoal text-cream' : 'text-stone-muted'}`}
        >
          সহজ এডিটর
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 rounded-full py-1.5 font-bn text-xs font-semibold ${mobilePane === 'preview' ? 'bg-charcoal text-cream' : 'text-stone-muted'}`}
        >
          লাইভ প্রিভিউ
        </button>
      </div>

      {/* Clean 2-Pane Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT: Guided 4-Step Simple Editor */}
        <aside className={`w-full lg:w-[440px] xl:w-[480px] shrink-0 border-r border-sand bg-cream flex flex-col min-h-0 ${mobilePane === 'edit' ? 'flex' : 'hidden lg:flex'}`}>
          {/* Step Progress Bar */}
          <div className="grid grid-cols-4 border-b border-sand bg-ivory/70 p-1.5 gap-1">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1 font-bn text-[11px] font-semibold transition-all ${
                    active ? 'bg-[#4E1B16] text-[#FFF8EA] shadow-sm' : 'text-stone-muted hover:bg-beige'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bn-serif text-xl font-bold text-charcoal">মূল তথ্য লিখুন</h2>
                    <p className="font-bn text-xs text-stone-muted">নাম, তারিখ ও স্থানের তথ্য সহজভাবে পরিবর্তন করুন</p>
                  </div>
                  <div className="flex rounded-full bg-beige p-0.5 border border-sand">
                    <button type="button" onClick={() => setEditLang('bn')} className={`rounded-full px-3 py-1 font-bn text-[11px] font-semibold ${editLang === 'bn' ? 'bg-charcoal text-cream' : 'text-stone-muted'}`}>বাংলা</button>
                    <button type="button" onClick={() => setEditLang('en')} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${editLang === 'en' ? 'bg-charcoal text-cream' : 'text-stone-muted'}`}>EN</button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'বর-কনে / প্রধান নাম' : 'Couple / Honouree Names'}</Label>
                  <Input value={draft.content[editLang].coupleNames} onChange={(e) => updateLocaleField('coupleNames', e.target.value)} placeholder={editLang === 'bn' ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya'} />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'মোম-সিলের লেখা (ঐচ্ছিক, খামের সিল)' : 'Wax Seal Monogram (Optional)'}</Label>
                  <Input
                    value={draft.design.sealText || ''}
                    maxLength={12}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, design: { ...p.design, sealText: e.target.value } }))
                    }
                    placeholder={editLang === 'bn' ? 'যেমন: আ · সু' : 'e.g. A · S'}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'অনুষ্ঠানের শিরোনাম' : 'Event Title'}</Label>
                  <Input value={draft.content[editLang].eventTitle} onChange={(e) => updateLocaleField('eventTitle', e.target.value)} placeholder={editLang === 'bn' ? 'শুভ নিকাহ ও ওয়ালিমা' : 'Wedding Celebration'} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="font-bn text-xs">{editLang === 'bn' ? 'তারিখ (লেখা)' : 'Date Label'}</Label>
                    <Input value={draft.content[editLang].dateLabel} onChange={(e) => updateLocaleField('dateLabel', e.target.value)} placeholder={editLang === 'bn' ? '১৮ ডিসেম্বর ২০২৬' : '18 December 2026'} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bn text-xs">{editLang === 'bn' ? 'সময়' : 'Time Label'}</Label>
                    <Input value={draft.content[editLang].timeLabel} onChange={(e) => updateLocaleField('timeLabel', e.target.value)} placeholder={editLang === 'bn' ? 'সন্ধ্যা ৬:৩০' : '6:30 PM'} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'অনুষ্ঠানস্থলের নাম' : 'Venue Name'}</Label>
                  <Input value={draft.content[editLang].venueName} onChange={(e) => updateLocaleField('venueName', e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'ঠিকানা' : 'Venue Address'}</Label>
                  <Input value={draft.content[editLang].venueAddress} onChange={(e) => updateLocaleField('venueAddress', e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">{editLang === 'bn' ? 'আমন্ত্রণ বার্তা' : 'Invitation Message'}</Label>
                  <Textarea rows={3} value={draft.content[editLang].message} onChange={(e) => updateLocaleField('message', e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">Google Maps লিংক (ঐচ্ছিক)</Label>
                  <Input
                    value={draft.content.googleMapsUrl}
                    onChange={(e) => updateDraft((p) => ({ ...p, content: { ...p.content, googleMapsUrl: e.target.value } }))}
                    placeholder="https://maps.google.com/..."
                  />
                </div>

                {/* Collapsible Advanced Schedule & Extra Sections */}
                <button
                  type="button"
                  onClick={() => setShowAdvancedContent((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-sand bg-ivory px-4 py-3 font-bn text-xs font-semibold text-charcoal"
                >
                  <span>অনুষ্ঠানসূচি ও অতিরিক্ত অপশন (Advanced)</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedContent ? 'rotate-180' : ''}`} />
                </button>
                {showAdvancedContent && (
                  <div className="rounded-xl border border-sand bg-ivory/60 p-4">
                    <ContentPanel draft={draft} onChange={(fn) => updateDraft((prev) => ({ ...prev, ...fn(prev) }))} />
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-bn-serif text-xl font-bold text-charcoal">সংস্কৃতি ও চরিত্র নির্বাচন</h2>
                  <p className="font-bn text-xs text-stone-muted">আপনার অনুষ্ঠান অনুযায়ী পছন্দের চিত্র ও ভাষা বেছে নিন</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {CULTURE_OPTIONS.map((opt) => {
                    const selected = (draft.design.cultureTheme || 'muslim') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            design: { ...p.design, cultureTheme: opt.id as CultureTheme },
                          }))
                        }
                        className={`rounded-2xl border p-3 text-center transition-all flex flex-col items-center gap-2 ${
                          selected
                            ? 'border-[#7E292E] bg-[#FDF4E7] ring-2 ring-[#C5A059] shadow-md'
                            : 'border-sand bg-ivory hover:border-gold'
                        }`}
                      >
                        <img src={opt.previewImage} alt={opt.labelEn} className="h-24 w-auto object-contain" />
                        <div>
                          <p className="font-bn text-xs font-bold text-charcoal">{opt.labelBn}</p>
                          <p className="text-[10px] text-stone-muted mt-0.5">{opt.labelEn}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2 border-t border-sand">
                  <Label className="font-bn text-xs">সহজ সুইচ (Show / Hide)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { key: 'showEnvelope', label: 'খাম খোলা অ্যানিমেশন' },
                      { key: 'showCountdown', label: 'কাউন্টডাউন টাইমার' },
                      { key: 'showSchedule', label: 'অনুষ্ঠানসূচি' },
                      { key: 'showRsvp', label: 'RSVP ফর্ম' },
                    ] as const).map((toggle) => {
                      const active = Boolean(draft.design[toggle.key]);
                      return (
                        <button
                          key={toggle.key}
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              design: { ...p.design, [toggle.key]: !active },
                            }))
                          }
                          className={`rounded-xl border px-3 py-2 font-bn text-xs font-medium text-left transition-colors ${
                            active ? 'border-sage bg-sage/10 text-charcoal' : 'border-sand bg-ivory text-stone-muted'
                          }`}
                        >
                          {active ? '✓ ' : ''}{toggle.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAdvancedDesign((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-sand bg-ivory px-4 py-3 font-bn text-xs font-semibold text-charcoal"
                >
                  <span>ফন্ট, রঙ ও অ্যাডভান্সড স্টাইল</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedDesign ? 'rotate-180' : ''}`} />
                </button>
                {showAdvancedDesign && (
                  <div className="rounded-xl border border-sand bg-ivory/60 p-4">
                    <DesignPanel design={draft.design} onChange={(fn) => updateDraft((p) => ({ ...p, design: fn(p.design) }))} />
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-bn-serif text-xl font-bold text-charcoal">ছবি (ঐচ্ছিক) ও ব্যাকগ্রাউন্ড গান</h2>
                  <p className="font-bn text-xs text-stone-muted">ছবি না দিলেও কার্ডটি সুন্দর অ্যানিমেটেড ইলাস্ট্রেশন সহ সম্পূর্ণ দেখাবে।</p>
                </div>

                {/* Explicit Optional Photo Toggle */}
                <div className="rounded-2xl border border-sand bg-ivory p-4 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bn text-xs font-bold text-charcoal">ব্যক্তিগত ছবি দেখান (ঐচ্ছিক)</p>
                      <p className="font-bn text-[11px] text-stone-muted">
                        বন্ধ রাখলে শুধু হাতে-আঁকা ইলাস্ট্রেশন ও অ্যানিমেশন দেখাবে।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          design: { ...p.design, showGallery: !p.design.showGallery },
                        }))
                      }
                      className={`rounded-full px-3.5 py-1.5 font-bn text-[11px] font-bold transition-all shrink-0 ${
                        draft.design.showGallery
                          ? 'bg-[#4E1B16] text-[#FFF8EA]'
                          : 'bg-beige text-stone-muted border border-sand'
                      }`}
                    >
                      {draft.design.showGallery ? 'চালু' : 'বন্ধ (ঐচ্ছিক)'}
                    </button>
                  </div>
                </div>

                {(draft.design.showGallery || galleryMedia.length > 0 || Boolean(draft.coverImageUrl)) && (
                  <MediaPanel
                    invitationId={invitationId}
                    coverImageUrl={draft.coverImageUrl}
                    coverFocalPoint={draft.design.coverFocalPoint}
                    galleryMedia={galleryMedia}
                    onCoverChange={(url) => updateDraft((p) => ({ ...p, coverImageUrl: url }))}
                    onFocalChange={(focal) =>
                      updateDraft((p) => ({ ...p, design: { ...p.design, coverFocalPoint: focal } }))
                    }
                    onGalleryChange={setGalleryMedia}
                  />
                )}

                <div className="border-t border-sand pt-5">
                  <EditorMusicPanel
                    selectedTrackId={draft.musicTrackId}
                    musicSettings={draft.musicSettings}
                    onSelectTrack={(track) => {
                      setSelectedMusicTrack(track);
                      updateDraft((p) => ({ ...p, musicTrackId: track?.id ?? null }));
                    }}
                    onSettingsChange={(next) => updateDraft((p) => ({ ...p, musicSettings: next }))}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-bn-serif text-xl font-bold text-charcoal">প্রকাশ ও শেয়ার করুন</h2>
                  <p className="font-bn text-xs text-stone-muted">লিংক তৈরি করে অতিথিদের সাথে শেয়ার করুন</p>
                </div>

                {/* Payment Status Card */}
                <div className={`rounded-2xl border p-4 space-y-2 ${isPaid ? 'border-sage/40 bg-sage/10' : 'border-gold/50 bg-gold-soft/60'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bn text-xs font-bold text-charcoal">পেমেন্ট স্ট্যাটাস</span>
                    <Badge variant={isPaid ? 'sage' : 'gold'}>
                      {isPaid ? 'Paid · Unlocked' : paymentStatus === 'pending_verification' ? 'Pending Verification' : `৳${CARD_PRICE_BDT} Due`}
                    </Badge>
                  </div>
                  {!isPaid && (
                    <>
                      <p className="font-bn text-xs text-stone-muted">
                        এই কার্ডটি পাবলিশ করতে WhatsApp-এ এককালীন ৳{CARD_PRICE_BDT} টাকা পেমেন্ট করুন।
                      </p>
                      <div className="flex flex-col gap-2 pt-1">
                        <a
                          href={buildPaymentWhatsAppUrl({
                            invitationTitle: draft.title,
                            invitationId,
                            slug: draft.slug,
                            userEmail: owner?.email,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] font-bn text-xs font-bold text-white shadow"
                        >
                          <WhatsAppIcon className="h-4 w-4" /> WhatsApp-এ পেমেন্ট করুন
                        </a>
                        <Button variant="outline" size="sm" onClick={() => setPaymentModalOpen(true)}>
                          TrxID / রেফারেন্স জমা দিন
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bn text-xs">পাবলিক লিংক স্লাগ (/i/...)</Label>
                  <Input
                    value={draft.slug}
                    onChange={(e) => updateDraft((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                  />
                  <p className="text-[11px] text-stone-muted break-all">{publicUrl}</p>
                </div>

                <Button
                  variant={statusState === 'published' ? 'outline' : 'gold'}
                  size="lg"
                  className="w-full"
                  disabled={publishMutation.isPending}
                  onClick={handlePublishClick}
                >
                  {publishMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
                  <span className="font-bn">
                    {statusState === 'published' ? 'আনপাবলিশ করুন' : isPaid ? 'এখনই পাবলিশ করুন' : `পেমেন্ট করে পাবলিশ করুন (৳${CARD_PRICE_BDT})`}
                  </span>
                </Button>

                {statusState === 'published' && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        void navigator.clipboard.writeText(publicUrl);
                        toast.success('লিংক কপি হয়েছে!');
                      }}
                    >
                      <Copy className="h-4 w-4" /> Copy Link
                    </Button>
                    <a href={`/i/${draft.slug}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="secondary" className="w-full">
                        <ExternalLink className="h-4 w-4" /> Open Live
                      </Button>
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step Navigation Footer */}
          <div className="shrink-0 border-t border-sand bg-ivory px-5 py-3 flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}>
              ← আগের ধাপ
            </Button>
            {step < 4 ? (
              <Button variant="gold" size="sm" onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}>
                পরের ধাপ →
              </Button>
            ) : (
              <span className="font-bn text-[11px] text-stone-muted">সব ধাপ সম্পন্ন</span>
            )}
          </div>
        </aside>

        {/* RIGHT: Prominent Live Animated Phone Preview */}
        <section className={`flex-1 bg-beige/70 overflow-y-auto p-4 sm:p-8 flex flex-col items-center justify-start ${mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="w-full max-w-[420px]">
            <AnimatedInvitationExperience
              title={draft.title}
              content={draft.content}
              design={draft.design}
              languageMode={draft.languageMode}
              eventDate={draft.eventDate}
              eventTime={draft.eventTime}
              coverImageUrl={draft.coverImageUrl}
              media={galleryMedia}
              theme={getStorybookTheme(invitation?.slug, invitation?.eventCategory)}
              isPreviewMode
              embedded
            />
            <div className="mt-3 flex justify-center">
              <FloatingMusicPlayer
                variant="inline"
                track={
                  selectedMusicTrack ||
                  (draft.musicSettings.customYoutubeUrl
                    ? createCustomYoutubeTrack(
                        draft.musicSettings.customYoutubeUrl,
                        draft.musicSettings.customYoutubeTitle
                      )
                    : null) ||
                  getTemplateDefaultYoutubeTrack(invitation?.slug, invitation?.eventCategory)
                }
                settings={{
                  ...draft.musicSettings,
                  showPlayer: draft.musicSettings.enabled,
                }}
              />
            </div>
          </div>
        </section>
      </div>

      <WhatsAppPaymentModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        invitationId={invitationId}
        invitationTitle={draft.title}
        slug={draft.slug}
        userEmail={owner?.email}
        currentPaymentStatus={paymentStatus}
        onSubmitted={() => {
          setPaymentStatus('pending_verification');
          void qc.invalidateQueries({ queryKey: ['invitation', invitationId] });
        }}
      />
    </div>
  );
}
