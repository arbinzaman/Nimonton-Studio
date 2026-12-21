'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Monitor,
  Smartphone,
  Maximize2,
  Minimize2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Globe,
  Copy,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Music2,
  Palette,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { useAutosave } from '@/hooks/useAutosave';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InvitationRenderer } from '@/features/templates/InvitationRenderer';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import { ContentPanel } from './ContentPanel';
import { DesignPanel } from './DesignPanel';
import { MediaPanel } from './MediaPanel';
import { EditorMusicPanel } from '@/features/music/EditorMusicPanel';
import { getPublicInvitationUrl } from '@/lib/utils';
import type {
  Invitation,
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  MediaItem,
  MusicSettings,
  MusicTrack,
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
    design: inv.design,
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

  const { data: invitation, isLoading, error, refetch } = useQuery({
    queryKey: ['invitation', invitationId],
    queryFn: () => apiRequest<Invitation>(`/invitations/${invitationId}`),
  });

  const [initialized, setInitialized] = React.useState(false);
  const [galleryMedia, setGalleryMedia] = React.useState<MediaItem[]>([]);
  const [selectedMusicTrack, setSelectedMusicTrack] = React.useState<MusicTrack | null>(null);
  const [statusState, setStatusState] = React.useState<'draft' | 'published' | 'archived'>('draft');
  const [recoveryBackup, setRecoveryBackup] = React.useState<EditableInvitationState | null>(null);

  const [leftTab, setLeftTab] = React.useState<'content' | 'media' | 'music' | 'design'>('content');
  const [mobilePane, setMobilePane] = React.useState<'edit' | 'preview' | 'design'>('edit');
  const [previewDevice, setPreviewDevice] = React.useState<'desktop' | 'mobile'>('mobile');
  const [previewStyle, setPreviewStyle] = React.useState<'storybook' | 'classic'>('storybook');
  const [fullscreen, setFullscreen] = React.useState(false);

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

      const backup = autosave.readBackup();
      if (backup && JSON.stringify(backup) !== JSON.stringify(baseline)) {
        setRecoveryBackup(backup);
      }

      autosave.markBaseline(baseline);
      setInitialized(true);
    }
  }, [invitation, initialized, undoRedo, autosave]);

  // Keyboard shortcuts for Undo / Redo
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (e.shiftKey) undoRedo.redo();
        else undoRedo.undo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undoRedo]);

  const publishMutation = useMutation({
    mutationFn: async (action: 'publish' | 'unpublish') => {
      await autosave.saveNow();
      return apiRequest<Invitation>(`/invitations/${invitationId}/${action}`, { method: 'POST' });
    },
    onSuccess: (updated, action) => {
      setStatusState(updated.status);
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      void qc.invalidateQueries({ queryKey: ['analytics'] });
      if (action === 'publish') {
        toast.success('Invitation published!', `Live at /i/${updated.slug}`);
      } else {
        toast.info('Invitation unpublished', 'It is now private again.');
      }
    },
    onError: (err) => {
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
    return <LoadingState label="Opening invitation studio..." className="min-h-screen" />;
  }

  const draft = undoRedo.state;
  const updateDraft = (updater: (prev: EditableInvitationState) => EditableInvitationState) => {
    undoRedo.set((curr) => (curr ? updater(curr) : curr));
  };

  const publicUrl = getPublicInvitationUrl(draft.slug);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success('Link copied', publicUrl);
    } catch {
      toast.error('Could not copy link');
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-ivory">
      {/* Top Studio Bar */}
      <header className="shrink-0 h-16 border-b border-sand bg-cream px-4 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard/invitations"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand hover:bg-beige text-charcoal"
            aria-label="Back to invitations"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg sm:text-xl text-charcoal truncate leading-none">
                {draft.title || 'Untitled Invitation'}
              </h1>
              <Badge
                variant={
                  statusState === 'published'
                    ? 'sage'
                    : statusState === 'archived'
                      ? 'outline'
                      : 'gold'
                }
                className="hidden sm:inline-flex py-0.5 px-2.5 text-[10px]"
              >
                {statusState}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-muted">
              {autosave.status === 'saving' && (
                <span className="inline-flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin text-gold" /> Saving...
                </span>
              )}
              {autosave.status === 'saved' && (
                <span className="inline-flex items-center gap-1 text-sage">
                  <CheckCircle2 className="h-3 w-3" /> All changes saved
                </span>
              )}
              {autosave.status === 'unsaved' && (
                <span className="text-gold-deep">Unsaved changes...</span>
              )}
              {autosave.status === 'error' && (
                <button
                  type="button"
                  onClick={() => void autosave.saveNow()}
                  className="inline-flex items-center gap-1 text-crimson hover:underline"
                >
                  <AlertCircle className="h-3 w-3" /> Save failed — Retry
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 bg-beige p-1 rounded-full">
            <button
              type="button"
              disabled={!undoRedo.canUndo}
              onClick={undoRedo.undo}
              className="p-1.5 rounded-full hover:bg-cream disabled:opacity-30"
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!undoRedo.canRedo}
              onClick={undoRedo.redo}
              className="p-1.5 rounded-full hover:bg-cream disabled:opacity-30"
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void autosave.saveNow()}
            className="hidden md:inline-flex"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>

          {statusState === 'published' && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 hidden sm:inline-flex"
                onClick={handleCopyUrl}
                title="Copy public URL"
                aria-label="Copy public URL"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <a
                href={`/i/${draft.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex"
              >
                <Button variant="secondary" size="sm">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live
                </Button>
              </a>
            </>
          )}

          <Button
            variant={statusState === 'published' ? 'outline' : 'gold'}
            size="sm"
            disabled={publishMutation.isPending}
            onClick={() =>
              publishMutation.mutate(statusState === 'published' ? 'unpublish' : 'publish')
            }
          >
            {publishMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            {statusState === 'published' ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
      </header>

      {/* Crash / Refresh Recovery Banner */}
      {recoveryBackup && (
        <div className="bg-gold-soft border-b border-gold/40 px-4 py-2 flex items-center justify-between gap-3 text-xs">
          <span className="text-charcoal">
            Unsaved edits were recovered from your previous browser session.
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="gold"
              className="h-7 px-3"
              onClick={() => {
                undoRedo.set(recoveryBackup);
                setRecoveryBackup(null);
              }}
            >
              Restore
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-3"
              onClick={() => {
                autosave.clearBackup();
                setRecoveryBackup(null);
              }}
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Mobile Workspace Tabs */}
      <div className="lg:hidden flex border-b border-sand bg-cream px-2 py-1.5 gap-1">
        {([
          { id: 'edit', label: 'Edit Content' },
          { id: 'preview', label: 'Preview' },
          { id: 'design', label: 'Design' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePane(tab.id)}
            className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-colors ${
              mobilePane === tab.id ? 'bg-charcoal text-cream' : 'text-stone-muted'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main 3-Pane Studio */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANE: Editing Tools */}
        {!fullscreen && (
          <aside
            className={`w-full lg:w-[340px] xl:w-[360px] shrink-0 border-r border-sand bg-cream flex flex-col min-h-0 ${
              mobilePane === 'edit' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="flex border-b border-sand px-2 pt-2 gap-1">
              {([
                { id: 'content', label: 'Content', icon: FileText },
                { id: 'media', label: 'Photos', icon: ImageIcon },
                { id: 'music', label: 'Music', icon: Music2 },
                { id: 'design', label: 'Style', icon: Palette, mobileOnly: true },
              ] as const).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`${
                      'mobileOnly' in tab && tab.mobileOnly ? 'lg:hidden' : ''
                    } flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                      leftTab === tab.id
                        ? 'border-gold text-charcoal'
                        : 'border-transparent text-stone-muted hover:text-charcoal'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {leftTab === 'content' && (
                <ContentPanel
                  draft={draft}
                  onChange={(fn) =>
                    updateDraft((prev) => ({
                      ...prev,
                      ...fn(prev),
                    }))
                  }
                />
              )}

              {leftTab === 'media' && (
                <MediaPanel
                  invitationId={invitationId}
                  coverImageUrl={draft.coverImageUrl}
                  coverFocalPoint={draft.design.coverFocalPoint}
                  galleryMedia={galleryMedia}
                  onCoverChange={(url) => updateDraft((p) => ({ ...p, coverImageUrl: url }))}
                  onFocalChange={(focal) =>
                    updateDraft((p) => ({
                      ...p,
                      design: { ...p.design, coverFocalPoint: focal },
                    }))
                  }
                  onGalleryChange={setGalleryMedia}
                />
              )}

              {leftTab === 'music' && (
                <EditorMusicPanel
                  selectedTrackId={draft.musicTrackId}
                  musicSettings={draft.musicSettings}
                  onSelectTrack={(track) => {
                    setSelectedMusicTrack(track);
                    updateDraft((p) => ({
                      ...p,
                      musicTrackId: track?.id ?? null,
                    }));
                  }}
                  onSettingsChange={(next) =>
                    updateDraft((p) => ({ ...p, musicSettings: next }))
                  }
                />
              )}

              {leftTab === 'design' && (
                <DesignPanel
                  design={draft.design}
                  onChange={(fn) => updateDraft((p) => ({ ...p, design: fn(p.design) }))}
                />
              )}
            </div>
          </aside>
        )}

        {/* CENTER PANE: Live Preview Canvas */}
        <section
          className={`flex-1 flex flex-col min-w-0 bg-beige/65 ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="shrink-0 h-11 border-b border-sand bg-ivory/80 px-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-full bg-beige p-0.5 border border-sand">
              <button
                type="button"
                onClick={() => setPreviewStyle('storybook')}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                  previewStyle === 'storybook' ? 'bg-charcoal text-cream' : 'text-stone-muted'
                }`}
              >
                3D Storybook
              </button>
              <button
                type="button"
                onClick={() => setPreviewStyle('classic')}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                  previewStyle === 'classic' ? 'bg-charcoal text-cream' : 'text-stone-muted'
                }`}
              >
                Classic Card
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded-full ${
                  previewDevice === 'desktop' ? 'bg-charcoal text-cream' : 'text-stone-muted hover:bg-beige'
                }`}
                aria-label="Desktop view"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded-full ${
                  previewDevice === 'mobile' ? 'bg-charcoal text-cream' : 'text-stone-muted hover:bg-beige'
                }`}
                aria-label="Mobile view"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFullscreen((v) => !v)}
                className="p-1.5 rounded-full text-stone-muted hover:bg-beige hidden lg:inline-flex"
                aria-label="Toggle fullscreen preview"
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center items-start">
            <div
              className={`transition-all duration-300 ${
                previewStyle === 'storybook'
                  ? 'w-full max-w-[420px]'
                  : previewDevice === 'mobile'
                    ? 'w-full max-w-[390px]'
                    : 'w-full max-w-3xl'
              }`}
            >
              {previewStyle === 'storybook' ? (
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
              ) : (
                <InvitationRenderer
                  content={draft.content}
                  design={draft.design}
                  languageMode={draft.languageMode}
                  coverImageUrl={draft.coverImageUrl}
                  galleryMedia={galleryMedia}
                />
              )}
              {selectedMusicTrack && draft.musicSettings.enabled && (
                <p className="text-center text-[11px] text-stone-muted mt-3">
                  ♪ {selectedMusicTrack.title}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANE: Design Properties (Desktop) */}
        {!fullscreen && (
          <aside
            className={`w-full lg:w-[300px] xl:w-[320px] shrink-0 border-l border-sand bg-cream overflow-y-auto p-5 ${
              mobilePane === 'design' ? 'block' : 'hidden lg:block'
            }`}
          >
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-gold-deep mb-4">
              Design Properties
            </h2>
            <DesignPanel
              design={draft.design}
              onChange={(fn) => updateDraft((p) => ({ ...p, design: fn(p.design) }))}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
