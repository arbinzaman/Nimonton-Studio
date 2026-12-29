'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Heart,
  Eye,
  Sparkles,
  Loader2,
  X,
  Info,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { CULTURE_OPTIONS, type CultureTheme } from '@/components/diorama/cultureAssets';
import { CustomBuildBanner } from '@/components/marketing/CustomBuildBanner';
import { CARD_PRICE_BDT } from '@/lib/whatsapp';
import { getStorybookTheme } from './storybookThemes';
import { FALLBACK_TEMPLATES } from './fallbackTemplates';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { getTemplateDefaultYoutubeTrack } from '@/lib/youtubeMusic';
import type { LanguageMode, TemplateItem } from '@/types';

const CATEGORY_PILLS = [
  { id: 'All', labelBn: 'সব', labelEn: 'All' },
  { id: 'Wedding', labelBn: 'বিয়ে', labelEn: 'Wedding' },
  { id: 'Holud', labelBn: 'হলুদ', labelEn: 'Holud' },
  { id: 'Reception', labelBn: 'বৌভাত', labelEn: 'Reception' },
  { id: 'Engagement', labelBn: 'বাগদান', labelEn: 'Engagement' },
  { id: 'Birthday', labelBn: 'জন্মদিন', labelEn: 'Birthday' },
  { id: 'Anniversary', labelBn: 'অ্যানিভার্সারি', labelEn: 'Anniversary' },
  { id: 'Baby Shower', labelBn: 'অন্নপ্রাশন / বেবি', labelEn: 'Baby Shower' },
  { id: 'Graduation', labelBn: 'সমাবর্তন', labelEn: 'Graduation' },
  { id: 'Corporate', labelBn: 'কর্পোরেট', labelEn: 'Corporate' },
  { id: 'General Events', labelBn: 'চিঠি ও অন্যান্য', labelEn: 'General' },
];

function AlponaMandalaCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <circle cx="0" cy="0" r="95" stroke="#C5A059" strokeWidth="1.2" opacity="0.32" />
      <circle cx="0" cy="0" r="135" stroke="#C5A059" strokeWidth="0.9" strokeDasharray="5 5" opacity="0.28" />
      <circle cx="0" cy="0" r="180" stroke="#C5A059" strokeWidth="1.2" opacity="0.26" />
      <circle cx="0" cy="0" r="220" stroke="#C5A059" strokeWidth="0.9" opacity="0.22" />
      {[0, 18, 36, 54, 72, 90].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M0 95 C14 115 14 125 0 148 C-14 125 -14 115 0 95 Z"
            stroke="#C5A059"
            strokeWidth="1.1"
            fill="none"
            opacity="0.34"
          />
          <path
            d="M0 155 C16 178 14 195 0 218 C-14 195 -16 178 0 155 Z"
            stroke="#C5A059"
            strokeWidth="1"
            fill="none"
            opacity="0.26"
          />
          <circle cx="0" cy="120" r="3" fill="#C5A059" opacity="0.32" />
          <circle cx="0" cy="186" r="2.5" fill="#C5A059" opacity="0.26" />
        </g>
      ))}
    </svg>
  );
}

export function DualPhoneTemplateCard({
  template,
  isAuthenticated,
  onPreview,
  onDetails,
  onUse,
  onToggleFavorite,
  creating,
}: {
  template: TemplateItem;
  isAuthenticated?: boolean;
  onPreview: () => void;
  onDetails?: () => void;
  onUse: () => void;
  onToggleFavorite?: () => void;
  creating?: boolean;
}) {
  const theme = getStorybookTheme(template.slug, template.category);

  return (
    <div
      className="group relative rounded-[1.5rem] border border-[#E5D8C1]/90 p-3.5 shadow-[0_14px_38px_-18px_rgba(45,30,18,0.18)] flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_56px_-20px_rgba(45,30,18,0.28)]"
      style={{ backgroundColor: theme.cardTint }}
    >
      {/* Dual Phone Mockup Stage (Left: Sealed Cover Bezel · Right: Interior Scene) */}
      <div
        onClick={onPreview}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPreview();
        }}
        className="relative cursor-pointer flex items-center justify-center gap-2.5 pt-2 pb-4 px-1 focus:outline-none"
      >
        {isAuthenticated && onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            className="absolute top-2 right-2 z-20 h-8 w-8 rounded-full bg-cream/90 border border-sand flex items-center justify-center hover:scale-110 transition-transform shadow-sm"
            style={{ color: template.isFavorite ? '#9E3E3E' : '#6B6359' }}
            aria-label="Toggle favorite"
          >
            <Heart className={`h-4 w-4 ${template.isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* LEFT PHONE MOCKUP (Black bezel + Dynamic Island + Unique Scenic Prop per Engine) */}
        <div className="relative w-[48%] aspect-[9/17] rounded-[1.4rem] border-[4px] border-[#1A1614] bg-[#FAF5E9] shadow-[0_14px_24px_-10px_rgba(20,14,10,0.45)] overflow-hidden transition-transform duration-500 group-hover:-rotate-1 group-hover:scale-[1.02]">
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 w-9 h-2 rounded-full bg-[#1A1614]" />
          <span className="absolute top-5 left-1.5 z-20 rounded-full bg-[#4E1B16]/85 px-1.5 py-0.5 font-bn text-[7.5px] font-semibold text-[#FFF4DC] shadow">
            {theme.engine === 'royal-velvet-scratch'
              ? '✨ স্ক্র্যাচ'
              : theme.engine === 'dushtu-mishti'
                ? 'কমিক গল্প'
                : theme.engine === 'papercut-garden'
                  ? '১০ দৃশ্য'
                  : 'গল্প স্ক্রল'}
          </span>
          <img
            src={theme.coverBackdrop}
            alt={`${template.name} cover`}
            className="h-full w-full object-cover"
          />
          {theme.engine === 'papercut-garden' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-2.5 pointer-events-none">
              <div className="relative w-full aspect-[1.45/1] rounded-[3px] bg-[#F6EFE2] border border-[#DFD2B6] shadow-md flex items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3.5px] bg-[#7B8FA6]" />
                <div className="relative z-10 h-4 w-4 rounded-full bg-[#7E292E] border border-[#C66B70]/60 shadow-sm flex items-center justify-center">
                  <span className="text-[4.5px] text-[#FCEFD9] font-bold">আ</span>
                </div>
              </div>
              <div className="w-[1px] h-2 bg-[#9B7E58]" />
              <div className="px-1.5 py-0.5 bg-[#FAF4E8] border border-[#D4BF99] text-[5.5px] font-bn text-[#4E2F1E] shadow-sm">
                খুলতে স্পর্শ করুন
              </div>
            </div>
          )}
          {theme.engine === 'bengali-watercolor' && (
            <div className="absolute inset-0 flex items-center justify-center p-2 pointer-events-none">
              <img src="/images/props/palki-palanquin.png" alt="" className="w-full h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          {theme.engine === 'vintage-diary' && (
            <div className="absolute inset-0 flex items-center justify-center p-2 pointer-events-none">
              <img src="/images/props/vintage-gramophone-books.png" alt="" className="w-[88%] h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          {theme.engine === 'blush-floral' && (
            <div className="absolute inset-0 flex items-center justify-center p-1.5 pointer-events-none">
              <img src="/images/props/floral-carriage-rose.png" alt="" className="w-[92%] h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          {theme.engine === 'festive-celebration' && (
            <div className="absolute inset-0 flex items-center justify-center p-1.5 pointer-events-none">
              <img
                src={
                  theme.slug === 'holud-invitation'
                    ? '/images/props/holud-stage-marigold.png'
                    : '/images/props/moonlit-boat-lantern.png'
                }
                alt=""
                className="w-[95%] h-auto object-contain drop-shadow-lg"
              />
            </div>
          )}
          {theme.engine === 'old-dhaka-lane' && (
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center p-1 pointer-events-none">
              <img src="/images/premium/dhaka-floral-rickshaw-couple.png" alt="" className="w-[88%] h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          {theme.engine === 'dushtu-mishti' && (
            <div className="absolute inset-x-0 bottom-4 flex items-center justify-center p-1 pointer-events-none">
              <img src="/images/premium/dhaka-floral-rickshaw-couple.png" alt="" className="w-[88%] h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          {theme.engine === 'royal-velvet-scratch' && (
            <div className="absolute inset-0 flex items-center justify-center p-2 pointer-events-none">
              <div className="rounded-lg border border-[#E6C577] bg-gradient-to-br from-[#681321]/90 to-[#330811]/92 px-2.5 py-2 text-center shadow-xl">
                <span className="font-bn text-[7.5px] font-bold text-[#F8DF9C]">✨ ঘষে তারিখ দেখুন</span>
              </div>
            </div>
          )}
          {theme.engine === 'lotus-pond' && (
            <div className="absolute inset-0 flex items-center justify-center p-2 pointer-events-none">
              <img src="/images/textures/pink-lotus-bloom.png" alt="" className="w-[88%] h-auto object-contain drop-shadow-lg" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-2 text-center">
            <span className="font-bn text-[9px] text-[#FFFDF8] drop-shadow">
              {template.defaultContent.bn.coupleNames}
            </span>
          </div>
        </div>

        {/* RIGHT PHONE CARD (Borderless rounded interior storybook scene) */}
        <div className="relative w-[48%] aspect-[9/17] -mt-5 rounded-[1.2rem] bg-[#FFFDF8] shadow-[0_14px_24px_-10px_rgba(20,14,10,0.28)] border border-white/70 overflow-hidden transition-transform duration-500 group-hover:rotate-1 group-hover:scale-[1.02]">
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 w-7 h-1 rounded-full bg-white/70" />
          <img
            src={theme.interiorPreview}
            alt={`${template.name} interior scene`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#1B1620]/65 via-[#1B1620]/20 to-transparent p-2.5 pt-4 text-center">
            <p className="font-bn-serif text-[10px] font-semibold text-[#FFF8E8] leading-tight drop-shadow">
              {template.defaultContent.bn.eventTitle}
            </p>
            <p className="font-display text-[9px] text-[#F0D594] truncate mt-0.5">
              {template.defaultContent.en.coupleNames}
            </p>
          </div>
        </div>
      </div>

      {/* Category Ribbon Strip */}
      <div
        className="w-full rounded-full py-1 px-3 text-center mb-3"
        style={{ backgroundColor: theme.ribbonBg, color: theme.ribbonText }}
      >
        <span className="font-bn text-[11px] font-medium">
          {template.category} · {theme.headerTitleEn}
        </span>
      </div>

      {/* Title & Premium Badge */}
      <div className="flex items-center justify-between gap-2 px-1 mb-3">
        <div className="min-w-0">
          <h3 className="font-bn-serif text-xl font-semibold text-[#2E1E16] truncate leading-snug">
            {theme.headerTitleBn}
          </h3>
          <p className="text-[11px] text-[#6B5A49] truncate">
            {template.name}
          </p>
          <p className="font-bn text-[10px] text-[#8A5A2A] truncate mt-0.5">
            ♪ {getTemplateDefaultYoutubeTrack(template.slug, template.category).title}
          </p>
        </div>
        <span className="shrink-0 rounded-md border border-[#C9B37D] bg-[#E3D19B]/75 px-2.5 py-0.5 font-bn text-[10.5px] font-semibold text-[#4D3812]">
          ৳{CARD_PRICE_BDT} · {theme.badgeLabelBn}
        </span>
      </div>

      {/* Side-by-Side Preview & Details */}
      <div className="grid grid-cols-2 gap-2 mb-2">
        <button
          type="button"
          onClick={onPreview}
          className="h-9 rounded-lg border border-[#DDD2BE] bg-[#FFFDF8] text-[#3C2B22] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FAF5E9] transition-colors"
        >
          <Eye className="h-3.5 w-3.5 text-[#8C6B2E]" />
          <span className="font-bn">প্রিভিউ</span>
        </button>
        <button
          type="button"
          onClick={onDetails || onPreview}
          className="h-9 rounded-lg border border-[#DDD2BE] bg-[#FFFDF8] text-[#3C2B22] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FAF5E9] transition-colors"
        >
          <Info className="h-3.5 w-3.5 text-[#8C6B2E]" />
          <span className="font-bn">ডিটেইলস</span>
        </button>
      </div>

      {/* Golden Full-Width Primary CTA */}
      <button
        type="button"
        disabled={creating}
        onClick={onUse}
        className="h-10 w-full rounded-lg bg-gradient-to-r from-[#D8B454] via-[#CFA94B] to-[#C59D3E] text-[#2F2010] text-xs font-semibold shadow-[0_8px_18px_-8px_rgba(176,133,38,0.65)] flex items-center justify-center gap-1.5 hover:brightness-[1.04] active:scale-[0.99] transition-all disabled:opacity-60"
      >
        {creating ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
        <span className="font-bn">এই ডিজাইনে তৈরি করুন</span>
      </button>
    </div>
  );
}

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
  const [previewCulture, setPreviewCulture] = React.useState<CultureTheme>('muslim');
  const [previewAudioTrigger, setPreviewAudioTrigger] = React.useState(0);
  const [detailsTemplate, setDetailsTemplate] = React.useState<TemplateItem | null>(null);
  const backdropRef = React.useRef<HTMLDivElement | null>(null);
  const previewStageRef = React.useRef<HTMLDivElement | null>(null);

  const queryString = React.useMemo(() => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    if (language !== 'all') params.set('language', language);
    if (favoritesOnly) params.set('favorite', 'true');
    const str = params.toString();
    return str ? `?${str}` : '';
  }, [category, search, language, favoritesOnly]);

  const { data: fetchedTemplates, isLoading, error, refetch } = useQuery({
    queryKey: ['templates', queryString],
    queryFn: () => apiRequest<TemplateItem[]>(`/templates${queryString}`, { skipAuthCsrf: true }),
    retry: 1,
  });

  // Gracefully use built-in catalog when remote Express API isn't configured yet (e.g. static preview on Vercel)
  const templates = React.useMemo(() => {
    if (fetchedTemplates && fetchedTemplates.length > 0) return fetchedTemplates;
    if (!error && isLoading) return [];
    const q = search.trim().toLowerCase();
    return FALLBACK_TEMPLATES.filter((t) => {
      if (category && category !== 'All' && t.category !== category) return false;
      if (language !== 'all' && !t.supportedLanguages.includes(language)) return false;
      if (favoritesOnly && !t.isFavorite) return false;
      if (
        q &&
        !`${t.name} ${t.nameBn} ${t.category} ${t.description} ${t.descriptionBn}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [fetchedTemplates, error, isLoading, category, search, language, favoritesOnly]);

  const handledQuerySlugRef = React.useRef<string | null>(null);

  const closePreview = React.useCallback(() => {
    const querySlug = searchParams.get('preview');
    if (querySlug) handledQuerySlugRef.current = querySlug;
    setPreviewTemplate(null);
    setPreviewAudioTrigger(0);
    if (querySlug) {
      router.replace(authenticatedView ? '/dashboard/templates' : '/templates', { scroll: false });
    }
  }, [searchParams, router, authenticatedView]);

  React.useEffect(() => {
    const previewSlug = searchParams.get('preview');
    if (previewSlug && previewSlug !== handledQuerySlugRef.current && templates.length > 0 && !previewTemplate) {
      const found = templates.find((t) => t.slug === previewSlug);
      if (found) {
        handledQuerySlugRef.current = previewSlug;
        setPreviewTemplate(found);
      }
    }
  }, [searchParams, templates, previewTemplate]);

  React.useEffect(() => {
    if (!previewTemplate) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const backdrop = backdropRef.current;
    const handleBackdropWheel = (e: WheelEvent) => {
      const stageEl = previewStageRef.current;
      if (stageEl && stageEl.contains(e.target as Node)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };
    backdrop?.addEventListener('wheel', handleBackdropWheel, { passive: false });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePreview();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      backdrop?.removeEventListener('wheel', handleBackdropWheel);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewTemplate, closePreview]);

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
      apiRequest<{ id: string }>('/invitations', {
        method: 'POST',
        body: {
          templateId: tpl.id,
          title: tpl.name,
          languageMode: 'bilingual',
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
      router.push(
        tpl.id.startsWith('fallback-')
          ? '/login?mode=register'
          : `/login?mode=register&template=${encodeURIComponent(tpl.id)}`
      );
      return;
    }
    if (tpl.id.startsWith('fallback-')) {
      router.push('/dashboard/templates');
      return;
    }
    createDraft.mutate(tpl);
  };

  const previewTheme = previewTemplate
    ? getStorybookTheme(previewTemplate.slug, previewTemplate.category)
    : null;

  return (
    <div className="relative space-y-8 overflow-hidden rounded-[2rem] py-4">
      {/* Subtle Giant Alpona Mandalas in Upper Corners */}
      <AlponaMandalaCorner className="hidden md:block absolute -top-6 -left-6 w-72 h-72" />
      <AlponaMandalaCorner className="hidden md:block absolute -top-6 -right-6 w-72 h-72 scale-x-[-1]" />

      {/* Centered Editorial Title Pill (Matches Reference Gallery) */}
      <div className="relative z-10 text-center space-y-3 pt-2">
        <p className="font-bn text-xs text-[#8C6B2E] tracking-wide">আমাদের সকল টেমপ্লেট</p>
        <div className="inline-flex items-center gap-3 rounded-full border border-[#D8BE86] bg-[#FFFDF8]/90 px-8 py-2.5 shadow-subtle">
          <span className="h-2 w-2 rounded-full bg-[#C5A059]" />
          <h1 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#3C221B]">
            আমাদের ডিজিটাল নিমন্ত্রণ
          </h1>
          <span className="h-2 w-2 rounded-full bg-[#C5A059]" />
        </div>
        <p className="text-xs sm:text-sm text-stone-muted max-w-lg mx-auto">
          Interactive 3D papercut &amp; Three.js storybook digital invitations in Bengali &amp;
          English. Tap any card&apos;s preview to experience the full animated diorama.
        </p>
      </div>

      {/* Category Pills (Deep Burgundy Active State) */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
        {CATEGORY_PILLS.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 font-bn text-xs font-medium transition-all border ${
                active
                  ? 'bg-[#4E191B] text-[#FFFDF8] border-[#4E191B] shadow-subtle'
                  : 'bg-[#FFFDF8] text-[#4E3B30] border-[#E2D6C0] hover:border-[#C5A059]'
              }`}
            >
              {cat.labelBn}
            </button>
          );
        })}
        {authenticatedView && (
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
              favoritesOnly
                ? 'bg-[#C5A059] text-cream border-[#C5A059]'
                : 'bg-[#FFFDF8] text-[#4E3B30] border-[#E2D6C0]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            Favorites
          </button>
        )}
      </div>

      {/* Search & Language Filter Bar */}
      <div className="relative z-10 mx-auto max-w-2xl flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-stone-light absolute left-4 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="টেমপ্লেট খুঁজুন (e.g. কাগজের ঘর, Royal, Holud)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-[#FFFDF8]"
          />
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as 'all' | LanguageMode)}
          className="h-10 rounded-xl border border-sand-dark bg-[#FFFDF8] px-3 text-xs text-charcoal"
          aria-label="Filter by language"
        >
          <option value="all">All Languages</option>
          <option value="bilingual">Bilingual (BN + EN)</option>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
        </select>
      </div>

      {/* Grid of Dual-Phone Illustrated Cards */}
      <div className="relative z-10">
        {isLoading ? (
          <LoadingState label="Loading 3D animated templates..." />
        ) : error && templates.length === 0 ? (
          <ErrorState
            message={
              error instanceof ApiError
                ? error.message
                : 'Could not load template library. Ensure the API server is running.'
            }
            onRetry={() => refetch()}
          />
        ) : templates.length === 0 ? (
          <EmptyState
            title="No matching templates"
            description="Try clearing your search or choosing another occasion category."
            actionLabel="Show All Templates"
            onAction={() => {
              setCategory('All');
              setSearch('');
              setLanguage('all');
              setFavoritesOnly(false);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {templates.map((tpl) => (
              <DualPhoneTemplateCard
                key={tpl.id}
                template={tpl}
                isAuthenticated={isAuthenticated}
                onPreview={() => {
                  setPreviewAudioTrigger(0);
                  setPreviewTemplate(tpl);
                }}
                onDetails={() => setDetailsTemplate(tpl)}
                onUse={() => handleUseTemplate(tpl)}
                onToggleFavorite={() => toggleFavorite.mutate(tpl.id)}
                creating={createDraft.isPending && createDraft.variables?.id === tpl.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full Tall 3D Storybook Preview Modal */}
      {previewTemplate && previewTheme && (
        <div
          ref={backdropRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 backdrop-blur-sm p-3 sm:p-5 overscroll-contain"
          onClick={closePreview}
        >
          <div
            className="w-full max-w-[420px] max-h-[94vh] rounded-[1.5rem] border border-[#E5D8C1] bg-[#FAF5E9] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="shrink-0 relative z-50 flex items-center justify-between px-4 py-2.5 border-b border-[#EDE3D0] bg-[#FAF5E9]">
              <div className="min-w-0">
                <p className="font-bn-serif text-base font-semibold text-[#3C221B] truncate">
                  {previewTheme.headerTitleBn}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closePreview();
                }}
                className="relative z-50 h-9 w-9 cursor-pointer rounded-full border border-[#DFD2BA] bg-[#FFFDF8] flex items-center justify-center text-[#5A4638] hover:bg-[#EFE6D6] hover:text-[#2F1B14] transition-colors"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 1-Click Cultural Artwork Switcher inside Preview */}
            <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 border-b border-[#EDE3D0] bg-[#FFFDF8]">
              {CULTURE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPreviewCulture(opt.id)}
                  className={`rounded-full px-2.5 py-1 font-bn text-[10.5px] font-semibold border transition-all ${
                    previewCulture === opt.id
                      ? 'bg-[#4E1B16] text-[#FFF8EA] border-[#4E1B16]'
                      : 'bg-[#FAF5E9] text-[#4E382A] border-[#E0D2B8]'
                  }`}
                >
                  {opt.labelEn}
                </button>
              ))}
            </div>

            {/* YouTube Wedding Soundtrack Bar inside Preview */}
            <div className="shrink-0 px-3 py-1.5 border-b border-[#EDE3D0] bg-[#FAF5E9]">
              <FloatingMusicPlayer
                variant="inline"
                track={getTemplateDefaultYoutubeTrack(previewTemplate.slug, previewTemplate.category)}
                settings={{
                  enabled: true,
                  autoplay: true,
                  showPlayer: true,
                  volume: 0.7,
                }}
                autoStartTrigger={previewAudioTrigger}
              />
            </div>

            {/* Full Living Multi-Layer Animated Diorama (strictly scroll-isolated) */}
            <div
              ref={previewStageRef}
              className="flex-1 overflow-hidden overscroll-contain p-2 bg-[#EFE5D5] flex items-center justify-center"
            >
              <AnimatedInvitationExperience
                title={previewTemplate.name}
                content={previewTemplate.defaultContent}
                design={{ ...previewTemplate.defaultDesign, cultureTheme: previewCulture }}
                languageMode="bilingual"
                eventDate="2026-12-18"
                eventTime="18:30"
                theme={previewTheme}
                isPreviewMode
                embedded
                onAudioUnlock={() => setPreviewAudioTrigger((n) => n + 1)}
              />
            </div>

            {/* Fixed Bottom Golden CTA */}
            <div className="shrink-0 p-3 border-t border-[#EDE3D0] bg-[#FAF5E9]">
              <Button
                variant="gold"
                className="w-full h-11 rounded-full bg-gradient-to-r from-[#D8B454] via-[#CFA94B] to-[#C59D3E] text-[#2F2010] font-semibold"
                disabled={createDraft.isPending}
                onClick={() => handleUseTemplate(previewTemplate)}
              >
                {createDraft.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span className="font-bn">এই ডিজাইন দিয়ে তৈরি করুন</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Build Promo Banner below Gallery */}
      <div className="relative z-10 pt-10">
        <CustomBuildBanner />
      </div>

      {/* Details Info Modal */}
      <Dialog
        open={Boolean(detailsTemplate)}
        onOpenChange={(open) => !open && setDetailsTemplate(null)}
      >
        <DialogContent className="max-w-md">
          {detailsTemplate && (
            <>
              <DialogHeader>
                <DialogTitle className="font-bn-serif">
                  {getStorybookTheme(detailsTemplate.slug, detailsTemplate.category).headerTitleBn} ·{' '}
                  {detailsTemplate.name}
                </DialogTitle>
                <DialogDescription>{detailsTemplate.category}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm text-stone-muted">
                <p>{detailsTemplate.description}</p>
                <p className="font-bn text-charcoal/90">{detailsTemplate.descriptionBn}</p>
                <ul className="list-disc pl-5 text-xs space-y-1 text-charcoal/80">
                  <li>Interactive 3D papercut envelope opening with wax seal &amp; twine tag</li>
                  <li>Three.js live atmospheric particles &amp; floating lanterns</li>
                  <li>6-scene illustrated scroll with schedule, hanging-tag RSVP &amp; postbox wishes</li>
                  <li>Full Bengali, English &amp; Bilingual live editor with music &amp; gallery</li>
                </ul>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    const tpl = detailsTemplate;
                    setDetailsTemplate(null);
                    setPreviewTemplate(tpl);
                  }}
                >
                  <Eye className="h-4 w-4" /> Preview 3D
                </Button>
                <Button
                  variant="gold"
                  className="flex-1"
                  onClick={() => {
                    const tpl = detailsTemplate;
                    setDetailsTemplate(null);
                    handleUseTemplate(tpl);
                  }}
                >
                  <Sparkles className="h-4 w-4" /> Use Design
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
