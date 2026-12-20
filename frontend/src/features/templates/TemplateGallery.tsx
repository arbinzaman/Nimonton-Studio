'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Heart,
  Eye,
  Monitor,
  Smartphone,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { InvitationRenderer } from './InvitationRenderer';
import { InvitationMotif } from './motifs';
import type { Invitation, LanguageMode, TemplateItem } from '@/types';

const CATEGORIES = [
  'All',
  'Wedding',
  'Holud',
  'Reception',
  'Engagement',
  'Birthday',
  'Anniversary',
  'Baby Shower',
  'Graduation',
  'Corporate',
  'General Events',
];

export function TemplateGallery({ authenticatedView = false }: { authenticatedView?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qc = useQueryClient();
  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const [category, setCategory] = React.useState(searchParams.get('category') || 'All');
  const [search, setSearch] = React.useState('');
  const [language, setLanguage] = React.useState<'all' | LanguageMode>('all');
  const [favoritesOnly, setFavoritesOnly] = React.useState(false);

  const [previewTemplate, setPreviewTemplate] = React.useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = React.useState<'desktop' | 'mobile'>('desktop');
  const [previewLang, setPreviewLang] = React.useState<LanguageMode>('bilingual');

  const queryString = React.useMemo(() => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    if (language !== 'all') params.set('language', language);
    if (favoritesOnly) params.set('favorite', 'true');
    const str = params.toString();
    return str ? `?${str}` : '';
  }, [category, search, language, favoritesOnly]);

  const { data: templates = [], isLoading, error, refetch } = useQuery({
    queryKey: ['templates', queryString],
    queryFn: () => apiRequest<TemplateItem[]>(`/templates${queryString}`, { skipAuthCsrf: true }),
  });

  // Auto-open ?preview=slug
  React.useEffect(() => {
    const previewSlug = searchParams.get('preview');
    if (previewSlug && templates.length > 0 && !previewTemplate) {
      const found = templates.find((t) => t.slug === previewSlug);
      if (found) setPreviewTemplate(found);
    }
  }, [searchParams, templates, previewTemplate]);

  const toggleFavorite = useMutation({
    mutationFn: (templateId: string) =>
      apiRequest<TemplateItem>(`/templates/${templateId}/favorite`, { method: 'PATCH' }),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: ['templates'] });
      toast.success(
        updated.isFavorite ? 'Added to favorites' : 'Removed from favorites',
        updated.name
      );
    },
    onError: (err) => {
      toast.error(
        'Could not update favorite',
        err instanceof ApiError ? err.message : 'Sign in as owner to favorite templates.'
      );
    },
  });

  const createDraft = useMutation({
    mutationFn: (tpl: TemplateItem) =>
      apiRequest<Invitation>('/invitations', {
        method: 'POST',
        body: {
          templateId: tpl.id,
          title: `${tpl.name}`,
          languageMode: previewLang,
        },
      }),
    onSuccess: (draft) => {
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success('Draft created', 'Opening the invitation editor...');
      router.push(`/dashboard/invitations/${draft.id}/edit`);
    },
    onError: (err) => {
      toast.error('Failed to create draft', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  const handleUseTemplate = (tpl: TemplateItem) => {
    if (!isAuthenticated) {
      router.push(`/login?template=${encodeURIComponent(tpl.id)}`);
      return;
    }
    createDraft.mutate(tpl);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-deep mb-2">
            Atelier Library
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-charcoal">
            Invitation Templates
          </h1>
          <p className="text-sm text-stone-muted mt-1.5 max-w-xl">
            Every design is completely customizable in Bengali, English, or Bilingual mode. Selecting
            a template always creates a fresh draft without modifying the original.
          </p>
        </div>
        {authenticatedView && (
          <Button
            variant={favoritesOnly ? 'gold' : 'outline'}
            size="sm"
            onClick={() => setFavoritesOnly((v) => !v)}
          >
            <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
            Favorites Only
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-editorial border border-sand bg-cream p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-stone-light absolute left-4 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search by style, occasion, Bengali or English name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'all' | LanguageMode)}
            className="h-11 rounded-xl border border-sand-dark bg-cream px-4 text-sm text-charcoal focus-visible:outline-none focus-visible:border-gold"
            aria-label="Filter by language"
          >
            <option value="all">All Languages</option>
            <option value="bilingual">Bilingual (BN + EN)</option>
            <option value="bn">Bengali (বাংলা)</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border ${
                category === cat
                  ? 'bg-charcoal text-cream border-charcoal'
                  : 'bg-ivory text-stone-muted border-sand hover:border-gold hover:text-charcoal'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <LoadingState label="Loading template collection..." />
      ) : error ? (
        <ErrorState
          message={
            error instanceof ApiError
              ? error.message
              : 'Could not reach the template library API. Ensure backend and database are running.'
          }
          onRetry={() => refetch()}
        />
      ) : templates.length === 0 ? (
        <EmptyState
          title="No matching templates"
          description="Try clearing your search or choosing another occasion category."
          actionLabel="Reset Filters"
          onAction={() => {
            setCategory('All');
            setSearch('');
            setLanguage('all');
            setFavoritesOnly(false);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="group rounded-editorial border border-sand bg-cream p-3.5 shadow-card flex flex-col transition-all hover:border-gold hover:shadow-editorial"
            >
              {/* Visual Stationery Card Preview */}
              <div
                onClick={() => setPreviewTemplate(tpl)}
                className="relative cursor-pointer aspect-[4/5] rounded-xl border p-6 flex flex-col items-center justify-center text-center overflow-hidden"
                style={{
                  backgroundColor: tpl.thumbnailStyle.background,
                  borderColor: `${tpl.thumbnailStyle.accent}55`,
                  color: tpl.thumbnailStyle.text,
                }}
              >
                <Badge
                  className="absolute top-3 left-3 text-[10px] py-0.5 px-2.5"
                  style={{
                    backgroundColor: `${tpl.thumbnailStyle.surface}`,
                    color: tpl.thumbnailStyle.accent,
                    borderColor: `${tpl.thumbnailStyle.accent}45`,
                  }}
                >
                  {tpl.category}
                </Badge>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite.mutate(tpl.id);
                    }}
                    className="absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center backdrop-blur border transition-transform hover:scale-110"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.75)',
                      borderColor: `${tpl.thumbnailStyle.accent}40`,
                      color: tpl.isFavorite ? '#9E3E3E' : '#6B6359',
                    }}
                    aria-label="Toggle favorite"
                  >
                    <Heart className={`h-4 w-4 ${tpl.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                )}

                <InvitationMotif
                  motif={tpl.thumbnailStyle.motif}
                  color={tpl.thumbnailStyle.accent}
                  className="w-28 h-9 mb-4"
                />
                <p
                  className="text-[10px] uppercase tracking-[0.24em] mb-2 opacity-85"
                  style={{ color: tpl.thumbnailStyle.accent }}
                >
                  {tpl.defaultContent.en.eyebrow}
                </p>
                <h3 className="font-display text-3xl font-medium leading-tight">
                  {tpl.defaultContent.en.coupleNames}
                </h3>
                <p className="font-bn-serif text-lg mt-1.5 opacity-90">
                  {tpl.defaultContent.bn.coupleNames}
                </p>
                <div
                  className="w-12 h-px my-4 opacity-70"
                  style={{ backgroundColor: tpl.thumbnailStyle.accent }}
                />
                <p className="text-[11px] opacity-75">{tpl.defaultContent.en.dateLabel}</p>

                <div className="absolute inset-0 bg-charcoal/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewTemplate(tpl);
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                </div>
              </div>

              {/* Meta & Actions */}
              <div className="pt-4 px-1 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h4 className="font-display text-2xl font-medium text-charcoal leading-tight">
                    {tpl.name}
                  </h4>
                  <p className="font-bn text-xs text-gold-deep mt-0.5">{tpl.nameBn}</p>
                  <p className="text-xs text-stone-muted mt-2 line-clamp-2">{tpl.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setPreviewTemplate(tpl)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                  <Button
                    variant="gold"
                    size="sm"
                    className="flex-1"
                    disabled={createDraft.isPending}
                    onClick={() => handleUseTemplate(tpl)}
                  >
                    {createDraft.isPending && createDraft.variables?.id === tpl.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Use Design
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Template Preview Modal */}
      <Dialog open={Boolean(previewTemplate)} onOpenChange={(open) => !open && setPreviewTemplate(null)}>
        <DialogContent className="max-w-4xl">
          {previewTemplate && (
            <>
              <DialogHeader>
                <DialogTitle>{previewTemplate.name}</DialogTitle>
                <DialogDescription className="font-bn">
                  {previewTemplate.nameBn} · {previewTemplate.category}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-y border-sand">
                <div className="flex items-center gap-1.5 bg-beige p-1 rounded-full">
                  {(['bilingual', 'bn', 'en'] as LanguageMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPreviewLang(mode)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        previewLang === mode
                          ? 'bg-cream text-charcoal shadow-subtle'
                          : 'text-stone-muted hover:text-charcoal'
                      }`}
                    >
                      {mode === 'bilingual' ? 'Bilingual' : mode === 'bn' ? 'বাংলা' : 'English'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-beige p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={`rounded-full p-1.5 ${
                        previewDevice === 'desktop' ? 'bg-cream text-charcoal shadow-subtle' : 'text-stone-muted'
                      }`}
                      aria-label="Desktop preview"
                    >
                      <Monitor className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={`rounded-full p-1.5 ${
                        previewDevice === 'mobile' ? 'bg-cream text-charcoal shadow-subtle' : 'text-stone-muted'
                      }`}
                      aria-label="Mobile preview"
                    >
                      <Smartphone className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    variant="gold"
                    size="sm"
                    disabled={createDraft.isPending}
                    onClick={() => handleUseTemplate(previewTemplate)}
                  >
                    {createDraft.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Use This Template
                  </Button>
                </div>
              </div>

              <div className="bg-beige/60 rounded-2xl p-4 sm:p-6 flex justify-center overflow-y-auto max-h-[60vh]">
                <div className={previewDevice === 'mobile' ? 'w-full max-w-[375px]' : 'w-full'}>
                  <InvitationRenderer
                    content={previewTemplate.defaultContent}
                    design={previewTemplate.defaultDesign}
                    languageMode={previewLang}
                  />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
