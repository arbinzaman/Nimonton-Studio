'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Copy,
  MessageCircle,
  Share2,
  Minus,
  Plus,
  Images,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { getCultureAssets } from './cultureAssets';
import {
  DriftingPaperClouds,
  SwayingBotanicalFrame,
  WroughtIronGates,
  FlowingPaperRiver,
  PartingVelvetCurtains,
  SwingingBrassLanterns,
  SwingingPaperLanterns,
  FloatingSkyLanterns,
  SceneWipeTransition,
  SwayingWaxSealTag,
  FlutteringButterflies,
  GlidingSongbirds,
  FallingRosePetals,
  SwayingChandelier,
  SwayingPalmAndBamboo,
  RisingSparkleComets,
} from './LivingPapercutLayers';
import { PhotoGallery } from '@/features/public-invitation/PhotoGallery';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { getPublicInvitationUrl, toBengaliDigits } from '@/lib/utils';
import type { StorybookThemeConfig } from '@/features/templates/storybookThemes';
import type {
  AttendanceStatus,
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  MediaItem,
} from '@/types';

export interface DioramaInvitationProps {
  slug?: string;
  title: string;
  content: InvitationContent;
  design: InvitationDesign;
  languageMode: LanguageMode;
  eventDate?: string | null;
  eventTime?: string | null;
  coverImageUrl?: string | null;
  media?: MediaItem[];
  theme: StorybookThemeConfig;
  isPreviewMode?: boolean;
  onAudioUnlock?: () => void;
  defaultOpen?: boolean;
  embedded?: boolean;
  compact?: boolean;
  fullScreenMobile?: boolean;
}

const TOTAL_SCENES = 10;

function firstGrapheme(text: string): string {
  const clean = text.trim();
  if (!clean) return '';
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    for (const part of seg.segment(clean)) {
      if (part.segment.trim()) return part.segment;
    }
  }
  return Array.from(clean)[0] || '';
}

function extractInitials(coupleNames: string, isBn: boolean): string {
  const parts = coupleNames
    .split(/\s*(?:&|ও|এবং|and|\+)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const first = firstGrapheme(parts[0]);
    const second = firstGrapheme(parts[1]);
    return `${first} ${second}`.trim();
  }
  return isBn ? 'আ সু' : 'A S';
}

function useDaysRemaining(eventDate?: string | null, eventTime?: string | null) {
  const [days, setDays] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!eventDate) {
      setDays(null);
      return;
    }
    const target = new Date(
      eventTime ? `${eventDate}T${eventTime}:00` : `${eventDate}T18:00:00`
    ).getTime();
    if (Number.isNaN(target)) {
      setDays(null);
      return;
    }
    const diff = target - Date.now();
    setDays(Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
  }, [eventDate, eventTime]);
  return days;
}

export function KagojerGhorDiorama({
  slug,
  content,
  design,
  languageMode,
  eventDate,
  eventTime,
  media = [],
  theme,
  isPreviewMode = false,
  onAudioUnlock,
  defaultOpen = false,
  embedded = false,
  compact = false,
  fullScreenMobile = false,
}: DioramaInvitationProps) {
  const toast = useToast();
  const [lang, setLang] = React.useState<'bn' | 'en'>(languageMode === 'en' ? 'en' : 'bn');
  const [scene, setScene] = React.useState<number>(defaultOpen || !design.showEnvelope ? 1 : 0);
  const [sealPhase, setSealPhase] = React.useState<'sealed' | 'cracked' | 'opened'>(
    defaultOpen || !design.showEnvelope ? 'opened' : 'sealed'
  );
  const [galleryOpen, setGalleryOpen] = React.useState(false);

  // Postbox wishes form state
  const [wishName, setWishName] = React.useState('');
  const [wishText, setWishText] = React.useState('');
  const [wishBusy, setWishBusy] = React.useState(false);
  const [wishDone, setWishDone] = React.useState(false);

  // Hanging-tag RSVP state
  const [rsvpChoice, setRsvpChoice] = React.useState<AttendanceStatus | null>(null);
  const [guestName, setGuestName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [guestCount, setGuestCount] = React.useState(1);
  const [rsvpBusy, setRsvpBusy] = React.useState(false);
  const [rsvpDone, setRsvpDone] = React.useState(false);
  const [rsvpError, setRsvpError] = React.useState<string | null>(null);

  const touchStartY = React.useRef<number | null>(null);
  const wheelLock = React.useRef<number>(0);

  const isBn = lang === 'bn';
  const culture = getCultureAssets(design.cultureTheme);
  const localeContent = isBn ? content.bn : content.en;
  const coupleNames =
    localeContent.coupleNames?.trim() || (isBn ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya');
  const initials = design.sealText?.trim() || extractInitials(coupleNames, isBn);
  const eventTitle =
    localeContent.eventTitle?.trim() || (isBn ? culture.ceremonyTitleBn : culture.ceremonyTitleEn);
  const dateText =
    localeContent.dateLabel?.trim() || eventDate || (isBn ? '১৮ ডিসেম্বর ২০২৬' : '18 December 2026');
  const timeText =
    localeContent.timeLabel?.trim() || eventTime || (isBn ? 'সন্ধ্যা ৬:৩০' : '6:30 PM');
  const venueText =
    localeContent.venueName?.trim() ||
    (isBn ? 'দ্য আইভরি প্যাভিলিয়ন, গুলশান, ঢাকা' : 'The Ivory Pavilion, Gulshan, Dhaka');
  const addressText =
    localeContent.venueAddress?.trim() ||
    (isBn ? 'রোড ৪২, গুলশান-২, ঢাকা ১২১২' : 'Road 42, Gulshan-2, Dhaka 1212');
  const messageText =
    localeContent.message?.trim() ||
    (isBn
      ? 'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।'
      : 'We warmly invite you to share in our joy, music, and blessings as we begin our new chapter together.');
  const mapUrl =
    content.googleMapsUrl?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueText} ${addressText}`)}`;

  const scheduleItems =
    content.schedule && content.schedule.length > 0
      ? content.schedule.map((item) => ({
          title: isBn ? item.titleBn || item.titleEn : item.titleEn || item.titleBn,
          time: isBn ? item.timeBn || item.timeEn : item.timeEn || item.timeBn,
          description: isBn
            ? item.descriptionBn || item.descriptionEn || ''
            : item.descriptionEn || item.descriptionBn || '',
        }))
      : isBn
        ? [
            { title: 'মেহেদি সন্ধ্যা', time: 'সন্ধ্যা ৬:০০', description: 'সুর, আলপনা ও মেহেদির আসর' },
            { title: 'গায়ে হলুদ', time: 'রাত ৮:০০', description: 'গাঁদা ফুল ও গানের উৎসব' },
            { title: 'আকদ ও বিবাহ', time: 'সন্ধ্যা ৭:০০', description: 'দোয়া ও শুভ বিবাহ অনুষ্ঠান' },
            { title: 'প্রীতিভোজ', time: 'রাত ৮:৩০', description: 'সাদর আপ্যায়ন ও সঙ্গীত' },
          ]
        : [
            { title: 'Mehendi Evening', time: '6:00 PM', description: 'Henna, lanterns & acoustic melody' },
            { title: 'Gaye Holud', time: '8:00 PM', description: 'Marigold garlands & family songs' },
            { title: 'Akd & Ceremony', time: '7:00 PM', description: 'Blessings & vow exchange' },
            { title: 'Grand Banquet', time: '8:30 PM', description: 'Festive dinner & celebration' },
          ];

  const daysLeft = useDaysRemaining(eventDate, eventTime);

  const handleOpenEnvelope = () => {
    if (sealPhase !== 'sealed') return;
    onAudioUnlock?.();
    setSealPhase('cracked');
    window.setTimeout(() => setSealPhase('opened'), 480);
    if (!compact) {
      window.setTimeout(() => setScene((prev) => (prev === 0 ? 1 : prev)), 2350);
    }
  };

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SCENES - 1, next));
    setScene(clamped);
    if (clamped > 0 && sealPhase === 'sealed') {
      setSealPhase('opened');
      onAudioUnlock?.();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (compact) return;
    const now = Date.now();
    if (now - wheelLock.current < 650) return;
    if (Math.abs(e.deltaY) < 24) return;
    wheelLock.current = now;
    if (e.deltaY > 0 && scene < TOTAL_SCENES - 1) goTo(scene + 1);
    else if (e.deltaY < 0 && scene > 0) goTo(scene - 1);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (compact || touchStartY.current === null) return;
    const delta = touchStartY.current - (e.changedTouches[0]?.clientY ?? touchStartY.current);
    touchStartY.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0 && scene < TOTAL_SCENES - 1) goTo(scene + 1);
    else if (delta < 0 && scene > 0) goTo(scene - 1);
  };

  const submitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    const sender = wishName.trim() || (isBn ? 'শুভাকাঙ্ক্ষী' : 'Well-Wisher');
    if (isPreviewMode || !slug) {
      setWishDone(true);
      toast.success(
        isBn ? 'চিঠিটি ডাকবাক্সে জমা হয়েছে!' : 'Letter posted!',
        isBn ? 'প্রিভিউ মোডে ডেমো সফল হয়েছে।' : 'Live links save directly to Neon.'
      );
      return;
    }
    setWishBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: sender,
          attendanceStatus: 'maybe',
          guestCount: 1,
          message: wishText.trim(),
          website: '',
        },
        skipAuthCsrf: true,
      });
      setWishDone(true);
      toast.success(isBn ? 'আপনার শুভকামনা পৌঁছে গেছে!' : 'Your blessing has been posted!');
    } catch (err) {
      toast.error(isBn ? 'পাঠানো যায়নি' : 'Could not send', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setWishBusy(false);
    }
  };

  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setRsvpError(isBn ? 'অনুগ্রহ করে আপনার নাম লিখুন' : 'Please enter your name');
      return;
    }
    setRsvpError(null);
    const chosen: AttendanceStatus = rsvpChoice || 'attending';
    if (isPreviewMode || !slug) {
      setRsvpDone(true);
      toast.success(
        isBn ? 'RSVP নিশ্চিত হয়েছে!' : 'RSVP Confirmed!',
        isBn ? 'প্রিভিউ মোডে ডেমো সফল হয়েছে।' : 'On live links this saves straight to Neon.'
      );
      return;
    }
    setRsvpBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: guestName.trim(),
          phone: phone.trim() || undefined,
          attendanceStatus: chosen,
          guestCount: chosen === 'not_attending' ? 0 : guestCount,
          message: wishText.trim() || undefined,
          website: '',
        },
        skipAuthCsrf: true,
      });
      setRsvpDone(true);
      toast.success(isBn ? 'আপনার RSVP সংরক্ষিত হয়েছে!' : 'Your RSVP is saved!');
    } catch (err) {
      setRsvpError(err instanceof ApiError ? err.message : isBn ? 'সাবমিট ব্যর্থ হয়েছে' : 'Submission failed');
    } finally {
      setRsvpBusy(false);
    }
  };

  const shareUrl = slug ? getPublicInvitationUrl(slug) : '';
  const handleCopy = () => {
    if (!shareUrl) return;
    void navigator.clipboard.writeText(shareUrl);
    toast.success(isBn ? 'লিংক কপি হয়েছে' : 'Link copied!');
  };

  const frameHeightClass = fullScreenMobile
    ? 'w-full max-w-none h-[100dvh] rounded-none border-0 shadow-none sm:max-w-[430px] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px] sm:rounded-[1.8rem] sm:border sm:shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]'
    : compact
      ? 'w-full max-w-[420px] h-[560px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]'
      : embedded
        ? 'w-full max-w-[420px] h-[78vh] min-h-[600px] max-h-[760px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]'
        : 'w-full max-w-[420px] h-[86vh] min-h-[640px] max-h-[820px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';

  const envelopeColors = {
    cream: { front: '#F6EFE2', flap: '#FCF8F0', inner: '#E9DEC8', ribbon: '#7B8FA6', ribbonDark: '#5B6F86' },
    blush: { front: '#F5E4E3', flap: '#FBF1F0', inner: '#E6CAC7', ribbon: '#C28A88', ribbonDark: '#9D6260' },
    marigold: { front: '#FBF0D6', flap: '#FFF8E8', inner: '#E9D39D', ribbon: '#C67B17', ribbonDark: '#9A5B0B' },
    crimson: { front: '#F6ECE4', flap: '#FCF6F0', inner: '#E2CEBE', ribbon: '#802A2E', ribbonDark: '#5B1A1D' },
    emerald: { front: '#EEF2EC', flap: '#F7FAF5', inner: '#D5E0D1', ribbon: '#486B58', ribbonDark: '#304C3D' },
    obsidian: { front: '#EDE9E2', flap: '#F7F4EE', inner: '#D6CEC2', ribbon: '#333C4D', ribbonDark: '#1F2633' },
  }[theme.envelopeStyle] || {
    front: '#F6EFE2',
    flap: '#FCF8F0',
    inner: '#E9DEC8',
    ribbon: '#7B8FA6',
    ribbonDark: '#5B6F86',
  };

  return (
    <div
      className={`relative mx-auto select-none overflow-hidden border-[#DFCEB3] bg-[#F1C9B0] ${frameHeightClass}`}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Floating Header inside Stage: Chapter Pill + বাং/EN Toggle */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-50 flex items-center justify-between px-3.5">
        <span className="pointer-events-auto rounded-full bg-[#3D2218]/65 px-2.5 py-1 text-[10px] font-medium text-[#FFF7E8] backdrop-blur-md">
          {isBn
            ? `${toBengaliDigits(scene + 1)} / ${toBengaliDigits(TOTAL_SCENES)}`
            : `${scene + 1} / ${TOTAL_SCENES}`}
        </span>

        {/* Exact Match বাং | EN Floating Pill */}
        <div className="pointer-events-auto flex items-center rounded-full bg-[#FFFDF8]/95 p-0.5 shadow-[0_6px_18px_rgba(40,22,12,0.22)] border border-[#E5D7C0]">
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold transition-all ${
              isBn ? 'bg-[#4E1B16] text-[#FFFDF8] shadow-sm' : 'text-[#4E382A]'
            }`}
          >
            বাং
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              !isBn ? 'bg-[#4E1B16] text-[#FFFDF8] shadow-sm' : 'text-[#4E382A]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Right-Edge Chapter Progress Dots */}
      {!compact && (
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1.5">
          {Array.from({ length: TOTAL_SCENES }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Scene ${i + 1}`}
              className={`rounded-full transition-all border ${
                scene === i
                  ? 'h-4 w-2 bg-[#7E292E] border-[#F8E2B0] shadow'
                  : 'h-2 w-2 bg-[#FFFDF8]/75 border-[#8A6D49]/50 hover:bg-[#C5A059]'
              }`}
            />
          ))}
        </div>
      )}

      {/* Main Animated Scene Switcher */}
      <AnimatePresence mode="wait">
        {/* ======================== SCENE 0: SEALED 3D ENVELOPE ======================== */}
        {scene === 0 && (
          <motion.div
            key="scene-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, #F0C6AD 0%, #E7BCA4 58%, #DFB299 100%)',
            }}
          >
            <DriftingPaperClouds />
            <GlidingSongbirds className="z-10" />
            <FlutteringButterflies tone="ivory" className="z-20" />
            <ThreeAtmosphere mode={theme.particleMode} className="z-10" />
            <WroughtIronGates parted={sealPhase === 'opened'} className="z-10" />
            <SwayingBotanicalFrame parted={sealPhase === 'opened'} tone="ivory" className="z-20" />

            {/* Center 3D Cream Envelope with Satin Ribbon, Realistic Melted Wax Seal & Swaying Tag */}
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pt-16 pb-10">
              <motion.div
                className="relative w-full max-w-[310px]"
                style={{ perspective: 1200 }}
                animate={sealPhase === 'sealed' ? { y: [0, -5, 0] } : { y: 48 }}
                transition={
                  sealPhase === 'sealed'
                    ? { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
                }
              >
                {/* Envelope Back Body (z-10) */}
                <div
                  className="paper-grain relative z-10 w-full aspect-[1.48/1] rounded-[4px] shadow-[0_24px_46px_-10px_rgba(58,34,20,0.44)]"
                  style={{ backgroundColor: envelopeColors.inner }}
                >
                  {/* Top Triangular 3D Flipping Flap — flips BEHIND the rising card once opened! */}
                  <motion.div
                    className={`absolute inset-x-0 top-0 h-[58%] origin-top pointer-events-none ${
                      sealPhase === 'opened' ? 'z-10' : 'z-30'
                    }`}
                    style={{
                      transformStyle: 'preserve-3d',
                      filter: 'drop-shadow(0 6px 8px rgba(72,48,30,0.18))',
                    }}
                    animate={{ rotateX: sealPhase === 'opened' ? 176 : 0 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <svg viewBox="0 0 300 118" className="h-full w-full" preserveAspectRatio="none">
                      <polygon
                        points="0,0 300,0 150,116"
                        fill={envelopeColors.flap}
                        stroke="rgba(160,136,104,0.28)"
                        strokeWidth="1"
                      />
                    </svg>
                  </motion.div>

                  {/* Rising Invitation Letter Card — emerges at z-40 completely uncropped! */}
                  <motion.div
                    className={`absolute inset-x-3 top-2 rounded-lg border border-[#D8C19A] bg-[#FCF8EF] px-4 py-4 text-center shadow-[0_18px_38px_rgba(45,28,16,0.26)] paper-grain ${
                      sealPhase === 'opened' ? 'z-40' : 'z-20 pointer-events-none'
                    }`}
                    initial={{ y: 18, opacity: 0, scale: 0.94 }}
                    animate={
                      sealPhase === 'opened'
                        ? { y: -124, opacity: 1, scale: 1 }
                        : { y: 18, opacity: 0, scale: 0.94 }
                    }
                    transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-bengali text-[10.5px] font-medium tracking-wide text-[#8C6432]">
                      {isBn ? culture.eyebrowBn : culture.eyebrowEn}
                    </p>
                    <h2 className="mt-1.5 font-bn-serif text-[22px] font-bold text-[#4E1B16] leading-snug">
                      {coupleNames}
                    </h2>
                    <div className="mx-auto my-2 h-px w-16 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
                    <p className="font-bengali text-xs font-semibold text-[#5A4230]">{dateText}</p>
                    <button
                      type="button"
                      onClick={() => goTo(1)}
                      className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#4E1B16] px-5 py-1.5 font-bengali text-[11px] font-semibold text-[#FFF8E8] shadow-md hover:bg-[#6A241E] transition-colors cursor-pointer"
                    >
                      <span>{isBn ? 'প্রবেশ করুন' : 'Enter Story'}</span>
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>

                  {/* Front Side & Bottom Folded Pocket Flaps (z-30) */}
                  <svg viewBox="0 0 300 202" className="absolute inset-0 h-full w-full z-30 pointer-events-none">
                    <polygon points="0,0 150,104 0,202" fill={envelopeColors.front} stroke="rgba(160,136,104,0.22)" strokeWidth="1" />
                    <polygon points="300,0 150,104 300,202" fill={envelopeColors.front} stroke="rgba(160,136,104,0.22)" strokeWidth="1" />
                    <polygon points="0,202 150,88 300,202" fill="#F2E9D9" stroke="rgba(155,130,96,0.3)" strokeWidth="1" />
                  </svg>

                  {/* Lush Slate-Blue Satin Ribbon & Multi-Layer Draped Bow */}
                  <motion.div
                    className="pointer-events-none absolute inset-x-[-2px] top-[48%] -translate-y-1/2 z-40"
                    animate={
                      sealPhase === 'sealed'
                        ? { opacity: 1, scaleX: 1 }
                        : sealPhase === 'cracked'
                          ? { opacity: 0.85, scaleX: 1.03 }
                          : { opacity: 0, scaleX: 1.15 }
                    }
                    transition={{ duration: 0.45 }}
                  >
                    <div
                      className="h-4 w-full shadow-[0_3px_8px_rgba(32,42,56,0.28)]"
                      style={{
                        background: `linear-gradient(180deg, #A8BACD 0%, ${envelopeColors.ribbon} 48%, ${envelopeColors.ribbonDark} 100%)`,
                      }}
                    />
                    <svg viewBox="0 0 240 96" className="absolute left-1/2 top-1/2 w-56 -translate-x-1/2 -translate-y-[42%] drop-shadow-[0_6px_10px_rgba(32,44,58,0.32)]">
                      {/* Left & Right draped satin loops with inner highlight */}
                      <path d="M116 40 C86 14 42 18 48 42 C52 56 84 52 116 42 Z" fill={envelopeColors.ribbon} stroke={envelopeColors.ribbonDark} strokeWidth="1" />
                      <path d="M108 38 C86 22 58 26 60 39 C64 46 86 44 108 38 Z" fill="rgba(255,255,255,0.2)" />
                      <path d="M124 40 C154 14 198 18 192 42 C188 56 156 52 124 42 Z" fill={envelopeColors.ribbon} stroke={envelopeColors.ribbonDark} strokeWidth="1" />
                      <path d="M132 38 C154 22 182 26 180 39 C176 46 154 44 132 38 Z" fill="rgba(255,255,255,0.2)" />
                      {/* Flowing silk ribbon tails */}
                      <path d="M114 42 C96 58 76 74 62 90 L76 86 L82 94 C94 74 108 58 119 46 Z" fill={envelopeColors.ribbonDark} />
                      <path d="M126 42 C144 58 164 74 178 90 L164 86 L158 94 C146 74 132 58 121 46 Z" fill={envelopeColors.ribbonDark} />
                    </svg>
                  </motion.div>

                  {/* Organic Hand-Melted Burgundy Wax Seal SVG — Clean Embossed Bengali Monogram! */}
                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="absolute left-1/2 top-[49%] z-50 -translate-x-1/2 -translate-y-1/2 h-[84px] w-[84px] cursor-pointer focus:outline-none"
                    aria-label={isBn ? 'খাম খুলুন' : 'Open Invitation'}
                  >
                    {sealPhase === 'sealed' ? (
                      <motion.div
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.94 }}
                        className="relative h-full w-full flex items-center justify-center"
                      >
                        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full drop-shadow-[0_9px_16px_rgba(52,12,16,0.52)]">
                          <defs>
                            <radialGradient id="waxMeltGrad" cx="35%" cy="30%" r="72%">
                              <stop offset="0%" stopColor="#B24A50" />
                              <stop offset="48%" stopColor="#84272D" />
                              <stop offset="85%" stopColor="#5B161B" />
                              <stop offset="100%" stopColor="#420E12" />
                            </radialGradient>
                          </defs>
                          {/* Organic wavy hand-poured wax silhouette */}
                          <path
                            d="M50 5 C62 3 72 10 80 18 C90 25 96 37 94 50 C96 63 89 75 79 83 C70 92 59 95 49 94 C36 96 24 90 17 80 C8 72 4 61 6 48 C4 35 11 23 21 15 C30 8 40 4 50 5 Z"
                            fill="url(#waxMeltGrad)"
                          />
                          {/* Recessed stamped inner ring */}
                          <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(232,172,158,0.42)" strokeWidth="2.2" />
                          <circle cx="50" cy="50" r="28" fill="none" stroke="rgba(42,6,10,0.4)" strokeWidth="1.2" />
                        </svg>
                        <span
                          className="relative z-10 font-bn-serif text-[14.5px] font-bold leading-[1.2] text-[#FBF0E2] whitespace-nowrap px-1"
                          style={{ textShadow: '0 1px 2px rgba(42, 6, 8, 0.72)' }}
                        >
                          {initials}
                        </span>
                      </motion.div>
                    ) : (
                      <>
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center rounded-full"
                          style={{
                            clipPath: 'polygon(0 0, 51% 0, 46% 35%, 54% 62%, 49% 100%, 0 100%)',
                            background: 'radial-gradient(circle at 35% 32%, #A63E44 0%, #7C2429 60%, #4E1418 100%)',
                          }}
                          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                          animate={{ x: -38, y: 30, rotate: -34, opacity: 0 }}
                          transition={{ duration: 0.65, ease: [0.32, 0, 0.67, 0] }}
                        >
                          <span className="font-bn-serif text-[14px] font-bold text-[#FBF0E4] whitespace-nowrap">
                            {initials}
                          </span>
                        </motion.div>
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center rounded-full"
                          style={{
                            clipPath: 'polygon(51% 0, 100% 0, 100% 100%, 49% 100%, 54% 62%, 46% 35%)',
                            background: 'radial-gradient(circle at 35% 32%, #A63E44 0%, #7C2429 60%, #4E1418 100%)',
                          }}
                          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                          animate={{ x: 38, y: 32, rotate: 34, opacity: 0 }}
                          transition={{ duration: 0.65, ease: [0.32, 0, 0.67, 0] }}
                        >
                          <span className="font-bn-serif text-[14px] font-bold text-[#FBF0E4] whitespace-nowrap">
                            {initials}
                          </span>
                        </motion.div>
                      </>
                    )}
                  </button>
                </div>

                {/* Hanging Notched Cream Tag on Jute Twine */}
                <AnimatePresence>
                  {sealPhase === 'sealed' && (
                    <motion.div
                      className="flex justify-center -mt-3 relative z-40"
                      exit={{ opacity: 0, y: 30, scale: 0.9 }}
                      transition={{ duration: 0.35 }}
                    >
                      <SwayingWaxSealTag
                        label={isBn ? 'খুলতে স্পর্শ\nকরুন' : 'Tap to\nOpen'}
                        onClick={handleOpenEnvelope}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ======================== SCENE 1: PARTING GATES & STANDING COUPLE ======================== */}
        {scene === 1 && (
          <motion.div
            key="scene-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #F4CEB6 0%, #EBC8B3 52%, #C9D8D3 100%)' }}
          >
            <DriftingPaperClouds />
            <GlidingSongbirds className="z-10" />
            <FlutteringButterflies tone="gold" className="z-20" />
            <ThreeAtmosphere mode="petals" className="z-10" />
            <FlowingPaperRiver className="z-10" />
            <WroughtIronGates parted className="z-10" />
            <SwayingBotanicalFrame parted tone="ivory" showHills={false} className="z-20" />

            {/* Pop-up White Floral Arch */}
            <motion.div
              className="absolute inset-x-0 bottom-[16%] top-[14%] z-20 flex flex-col items-center justify-end pointer-events-none"
              initial={{ scale: 0.85, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <svg viewBox="0 0 320 340" className="absolute bottom-0 w-[86%] max-w-[330px] drop-shadow-xl">
                <path
                  d="M36 340 V152 C36 68 92 22 160 22 C228 22 284 68 284 152 V340"
                  fill="none"
                  stroke="#FAF4E8"
                  strokeWidth="16"
                />
                <path
                  d="M52 340 V156 C52 80 100 38 160 38 C220 38 268 80 268 156 V340"
                  fill="rgba(255, 249, 239, 0.58)"
                  stroke="#DFC8A2"
                  strokeWidth="2"
                />
                {/* Rose accents along arch */}
                {[
                  [62, 118], [96, 56], [160, 26], [224, 56], [258, 118],
                ].map(([cx, cy], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="14" fill="#F2DDD4" />
                    <circle cx={cx} cy={cy} r="8" fill="#FAF5EC" />
                    <circle cx={cx} cy={cy} r="3.5" fill="#D4B596" />
                  </g>
                ))}
              </svg>

              {/* Unfolding Blue Ribbon Banner */}
              <motion.div
                className="relative z-30 mb-auto mt-14 px-6 py-2 shadow-md text-center"
                style={{
                  background: 'linear-gradient(90deg, #6E849C 0%, #839AB2 50%, #6E849C 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%)',
                }}
                initial={{ scaleX: 0.2, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.35 }}
              >
                <p className="font-bn-serif text-sm font-semibold text-[#FFFDF8]">{eventTitle}</p>
              </motion.div>

              {/* Standing Couple Paper Cutout */}
              <motion.img
                src={culture.standing}
                alt={coupleNames}
                className="relative z-30 h-[62%] w-auto object-contain drop-shadow-[0_14px_20px_rgba(44,30,18,0.34)]"
                initial={{ y: 45, opacity: 0 }}
                animate={{ y: [0, -4, 0], opacity: 1 }}
                transition={{
                  opacity: { duration: 0.7, delay: 0.25 },
                  y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
                }}
              />
            </motion.div>

            {/* Names Plaque */}
            <motion.div
              className="absolute inset-x-6 bottom-5 z-30 rounded-2xl border border-[#E2CFAF] bg-[#FFFDF8]/92 px-4 py-3 text-center shadow-lg backdrop-blur-sm"
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              <h2 className="font-bn-serif text-2xl font-bold text-[#4E1B16]">{coupleNames}</h2>
              <p className="font-bengali text-xs text-[#6B503E] mt-0.5">{dateText} · {timeText}</p>
            </motion.div>
          </motion.div>
        )}

        {/* ======================== SCENE 2: MEHENDI COURTYARD & UNROLLING SCROLL ======================== */}
        {scene === 2 && (
          <motion.div
            key="scene-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #E3DFC8 0%, #EFE9D7 55%, #D9D2BC 100%)' }}
          >
            {/* Courtyard Cream Palace Arches Background */}
            <svg viewBox="0 0 420 680" className="absolute inset-0 h-full w-full pointer-events-none" preserveAspectRatio="none">
              <path d="M0 0 H420 V110 Q315 160 210 100 Q105 160 0 110 Z" fill="#829B7E" opacity="0.92" />
              <path d="M24 680 V260 C24 190 95 165 130 220 V680 Z" fill="#F8F2E6" stroke="#CBB792" strokeWidth="2" />
              <path d="M148 680 V220 C148 150 272 150 272 220 V680 Z" fill="#F4ECDC" stroke="#CBB792" strokeWidth="2" />
              <path d="M290 680 V260 C290 190 396 190 396 260 V680 Z" fill="#F8F2E6" stroke="#CBB792" strokeWidth="2" />
              <rect x="0" y="560" width="420" height="120" fill="#DDD2B8" />
            </svg>

            <SwingingBrassLanterns className="z-20" />
            <ThreeAtmosphere mode="fireflies" className="z-10" />

            {/* Royal Carved Palace Archway framing Reception Stage */}
            <img
              src="/images/props/palace-gate-arch.png"
              alt="Palace Arch"
              className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 mx-auto max-h-[76%] w-auto max-w-[98%] object-contain opacity-85 drop-shadow-2xl"
            />

            {/* Unrolling 3D Parchment Scroll (Right Side) */}
            <div className="absolute right-4 top-28 bottom-24 w-[57%] z-30 flex flex-col">
              {/* Top Wooden Roller */}
              <div className="h-4 w-full rounded-full bg-gradient-to-b from-[#9E7342] via-[#C69C67] to-[#6E4924] shadow-md z-10" />
              <motion.div
                className="overflow-hidden border-x border-[#CEB68B] px-3.5 py-4 shadow-[0_18px_36px_rgba(68,46,20,0.28)]"
                style={{
                  background: 'linear-gradient(180deg, #FBF4E4 0%, #F4E7CC 100%)',
                }}
                initial={{ scaleY: 0.08, opacity: 0.4, transformOrigin: 'top' }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 1.05, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-bn-serif text-center text-base font-bold text-[#4E2B18] border-b border-[#D5BC91] pb-2 mb-3">
                  {isBn ? 'অনুষ্ঠানসূচি' : 'Event Schedule'}
                </p>
                <div className="space-y-3">
                  {scheduleItems.slice(0, 4).map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.55 + idx * 0.14 }}
                      className="border-l-2 border-[#C5A059] pl-2.5"
                    >
                      <p className="font-bengali text-xs font-bold text-[#4E1B16]">{item.title}</p>
                      <p className="font-bengali text-[10.5px] font-semibold text-[#8C6429]">{item.time}</p>
                      {item.description && (
                        <p className="font-bengali text-[10px] text-[#6A523F] leading-snug">
                          {item.description}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
              {/* Bottom Wooden Roller */}
              <div className="h-4 w-full rounded-full bg-gradient-to-b from-[#9E7342] via-[#C69C67] to-[#6E4924] shadow-md z-10 -mt-1" />
            </div>

            {/* Seated Mehendi Bride Cutout (Lower Left) */}
            <motion.img
              src={culture.mehendi}
              alt="Bride"
              className="absolute bottom-8 left-[-8%] z-30 w-[56%] max-w-[235px] object-contain drop-shadow-[0_14px_20px_rgba(52,36,18,0.34)]"
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, y: [0, -3, 0], opacity: 1 }}
              transition={{
                x: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
              }}
            />
          </motion.div>
        )}

        {/* ======================== SCENE 3: AKD PAVILION (ORGANIC SPLASH WIPE) ======================== */}
        {scene === 3 && (
          <motion.div
            key="scene-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #F6E6E2 0%, #EFE0DC 62%, #E1CEC7 100%)' }}
          >
            <SceneWipeTransition triggerKey="akd" variant="splash" />
            <DriftingPaperClouds tint="#FFF8F5" />
            <FallingRosePetals tone="rose" className="z-20" />
            <FlutteringButterflies tone="blush" className="z-20" />
            <ThreeAtmosphere mode="petals" className="z-10" />
            <SwayingBotanicalFrame tone="blush" className="z-20" />

            {/* Dropping Scalloped Cloud Plaque */}
            <motion.div
              className="relative z-30 mx-auto mt-16 w-[84%] rounded-[2rem] border border-[#E0C3BE] bg-[#FFFBF7]/95 px-5 py-4 text-center shadow-[0_14px_28px_rgba(92,50,48,0.16)]"
              initial={{ y: -90, opacity: 0 }}
              animate={{ y: [0, -3, 0], opacity: 1 }}
              transition={{
                y: { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.7 },
                opacity: { duration: 0.7, delay: 0.25 },
              }}
            >
              <span className="inline-block rounded-full bg-[#7E292E]/10 px-3 py-0.5 font-bengali text-[10px] font-semibold text-[#7E292E]">
                {isBn ? culture.ceremonyTitleBn : culture.ceremonyTitleEn}
              </span>
              <h3 className="mt-1 font-bn-serif text-2xl font-bold text-[#4E1B16]">{dateText}</h3>
              <p className="font-bengali text-xs text-[#6B4B44] mt-0.5">{timeText}</p>
              <p className="mt-1.5 flex items-center justify-center gap-1 font-bengali text-[11px] text-[#553D37]">
                <MapPin className="h-3 w-3 text-[#7E292E] shrink-0" />
                <span>{venueText}</span>
              </p>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#4E1B16] px-3.5 py-1 font-bengali text-[10.5px] font-medium text-[#FFF8EE] hover:bg-[#6A241E]"
              >
                <ExternalLink className="h-3 w-3" />
                {isBn ? 'গুগল ম্যাপে দেখুন' : 'View on Maps'}
              </a>
            </motion.div>

            {/* Ceremony Couple Seated / Standing */}
            <motion.img
              src={culture.akd}
              alt={coupleNames}
              className="absolute inset-x-0 bottom-[13%] z-30 mx-auto max-h-[50%] w-auto max-w-[92%] object-contain drop-shadow-[0_18px_26px_rgba(62,32,28,0.3)]"
              initial={{ scale: 0.9, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: [0, -3, 0], opacity: 1 }}
              transition={{
                opacity: { duration: 0.8, delay: 0.35 },
                y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
              }}
            />
          </motion.div>
        )}

        {/* ======================== SCENE 4: MIDNIGHT RECEPTION (PARTING VELVET CURTAINS) ======================== */}
        {scene === 4 && (
          <motion.div
            key="scene-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #101A30 0%, #1C2B4B 58%, #2E1F2A 100%)' }}
          >
            <RisingSparkleComets className="z-0" />
            <SwayingChandelier className="z-20" />

            {/* Descending Glowing Full Moon */}
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 top-14 h-28 w-28 rounded-full"
              style={{
                background: 'radial-gradient(circle, #FFFBF0 0%, #F5DFB0 58%, rgba(245,223,176,0) 74%)',
                boxShadow: '0 0 60px rgba(255, 232, 168, 0.5)',
              }}
              initial={{ y: -90, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />

            <ThreeAtmosphere mode="fireflies" className="z-10" />

            {/* Royal Carved Palace Archway framing Reception Stage */}
            <img
              src="/images/props/palace-gate-arch.png"
              alt="Palace Arch"
              className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 mx-auto max-h-[76%] w-auto max-w-[98%] object-contain opacity-85 drop-shadow-2xl"
            />

            {/* Grand Steps & Reception Stage */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] z-10 flex flex-col justify-end">
              <div className="mx-auto w-[72%] h-8 rounded-t-xl bg-gradient-to-b from-[#F5E8D1] to-[#D4BFA0] border-t border-[#FFF8EA]" />
              <div className="mx-auto w-[84%] h-9 bg-gradient-to-b from-[#EAD7B9] to-[#C8B18E] border-t border-[#FFF8EA]" />
              <div className="w-full h-14 bg-gradient-to-b from-[#6F1E25] to-[#4A1116] border-t-2 border-[#D6B062]" />
            </div>

            {/* Reception Couple on Crimson Loveseat */}
            <motion.img
              src={culture.seated}
              alt={coupleNames}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = culture.standing;
              }}
              className="absolute inset-x-0 bottom-[16%] z-20 mx-auto max-h-[52%] w-auto max-w-[92%] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, y: [0, -3, 0], opacity: 1 }}
              transition={{
                opacity: { duration: 0.85, delay: 0.6 },
                y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
              }}
            />

            <div className="absolute inset-x-6 bottom-5 z-30 text-center">
              <p className="font-bn-serif text-xl font-semibold text-[#FBE9BD] drop-shadow">
                {isBn ? culture.receptionTitleBn : culture.receptionTitleEn}
              </p>
              <p className="font-bengali text-[11px] text-[#E9DEC8]/90">{coupleNames}</p>
            </div>

            {/* Parting Crimson Velvet Curtains */}
            <PartingVelvetCurtains open className="z-30" />
          </motion.div>
        )}

        {/* ======================== SCENE 5: BENGALI VILLAGE (3D CURLING PARCHMENT WIPE) ======================== */}
        {scene === 5 && (
          <motion.div
            key="scene-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #F6E6C6 0%, #DFEBDC 54%, #9CB8B2 100%)' }}
          >
            <SceneWipeTransition triggerKey="village" variant="curl" />
            <DriftingPaperClouds />
            <GlidingSongbirds className="z-10" />
            <SwayingPalmAndBamboo className="z-10" />
            <ThreeAtmosphere mode="petals" className="z-10" />

            {/* Swaying Banana Leaves & Bamboo */}
            <motion.svg
              viewBox="0 0 120 260"
              className="pointer-events-none absolute left-[-6%] top-[18%] h-[46%] w-auto z-10 origin-bottom-left"
              animate={{ rotate: [-2.5, 2.5, -2.5] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M12 260 Q14 140 8 40" stroke="#758F5A" strokeWidth="10" fill="none" strokeLinecap="round" />
              <ellipse cx="42" cy="90" rx="46" ry="18" transform="rotate(-24 42 90)" fill="#709457" />
              <ellipse cx="52" cy="138" rx="44" ry="16" transform="rotate(8 52 138)" fill="#88AB6C" />
            </motion.svg>

            <FlowingPaperRiver className="z-10" />

            {/* Traditional Thatched Bengali Cottage (Kureghor) */}
            <motion.img
              src="/images/cutouts/village-hut.png"
              alt="Bengali Cottage"
              className="absolute right-[-4%] top-[24%] z-20 w-[68%] max-w-[270px] object-contain drop-shadow-[0_14px_22px_rgba(44,38,24,0.28)]"
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.25 }}
            />

            {/* Standing Couple overlooking the Pond */}
            <motion.img
              src={culture.standing}
              alt={coupleNames}
              className="absolute left-4 bottom-[16%] z-30 h-[44%] w-auto object-contain drop-shadow-[0_14px_20px_rgba(32,38,28,0.34)]"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: [0, -3, 0], opacity: 1 }}
              transition={{
                opacity: { duration: 0.75, delay: 0.45 },
                y: { duration: 4.6, repeat: Infinity, ease: 'easeInOut' },
              }}
            />

            {/* Venue & Gallery Card */}
            <div className="absolute inset-x-4 bottom-4 z-30 rounded-2xl border border-[#D8C7A6] bg-[#FFFDF8]/92 px-4 py-3 text-center shadow-lg backdrop-blur-sm">
              <p className="font-bn-serif text-base font-bold text-[#3E2417]">{venueText}</p>
              <p className="font-bengali text-[11px] text-[#634C3B]">{addressText}</p>
              {design.showGallery !== false && media.length > 0 && (
                <button
                  type="button"
                  onClick={() => setGalleryOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#4E1B16] px-3.5 py-1 font-bengali text-[10.5px] text-[#FFF8EA]"
                >
                  <Images className="h-3 w-3" />
                  {isBn ? `ছবির অ্যালবাম (${toBengaliDigits(media.length)})` : `Photo Gallery (${media.length})`}
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* ======================== SCENE 6: BURGUNDY FILIGREE & SWINGING PAPER LANTERNS ======================== */}
        {scene === 6 && (
          <motion.div
            key="scene-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 50% 35%, #6B2329 0%, #461419 65%, #2D0B0E 100%)' }}
          >
            {/* Scalloped Gold Filigree Frame */}
            <div className="pointer-events-none absolute inset-3 rounded-[1.4rem] border border-[#D8B465]/55" />
            <div className="pointer-events-none absolute inset-4 rounded-[1.2rem] border border-dashed border-[#D8B465]/35" />

            <ThreeAtmosphere mode="fireflies" className="z-10" />

            {/* Royal Carved Palace Archway framing Reception Stage */}
            <img
              src="/images/props/palace-gate-arch.png"
              alt="Palace Arch"
              className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 mx-auto max-h-[76%] w-auto max-w-[98%] object-contain opacity-85 drop-shadow-2xl"
            />
            <SwingingPaperLanterns className="z-20" />

            {/* Blessing Quote */}
            <motion.div
              className="absolute inset-x-7 bottom-16 z-30 rounded-2xl border border-[#DFBE74]/45 bg-[#2A0B0E]/60 p-5 text-center backdrop-blur-sm shadow-xl"
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.35 }}
            >
              <Sparkles className="mx-auto h-4 w-4 text-[#F0CE7D] mb-2" />
              <p className="font-bn-serif text-lg leading-relaxed text-[#FFF3DA]">
                &ldquo;{messageText}&rdquo;
              </p>
              <p className="mt-3 font-bengali text-xs text-[#E8C87A] tracking-wide">
                — {coupleNames}
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* ======================== SCENE 7: VINTAGE POSTBOX & WISHES LETTER ======================== */}
        {scene === 7 && (
          <motion.div
            key="scene-7"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #EEDAC9 0%, #DFEAE0 62%, #B5C5AE 100%)' }}
          >
            <DriftingPaperClouds />
            <SwayingBotanicalFrame tone="blush" className="z-10" />

            {/* Vintage Deep-Burgundy Postbox Cutout */}
            <motion.img
              src="/images/cutouts/postbox.png"
              alt="Vintage Postbox"
              className="absolute left-3 bottom-[10%] z-20 h-[56%] w-auto object-contain drop-shadow-[0_16px_22px_rgba(44,24,20,0.38)]"
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.2 }}
            />

            {/* Tilted Opening Cream Blessing Letter Card */}
            <motion.div
              className="absolute right-4 top-20 z-30 w-[64%] rounded-xl border border-[#DFCCA7] bg-[#FCF7EC] p-4 shadow-[0_22px_40px_rgba(45,28,16,0.28)]"
              initial={{ rotate: 4, y: 36, opacity: 0 }}
              animate={{ rotate: 1.5, y: 0, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.35 }}
            >
              <p className="font-bn-serif text-base font-bold text-[#4E1B16]">
                {isBn ? 'শুভকামনার চিঠি' : 'Send a Blessing'}
              </p>
              <p className="font-bengali text-[10px] text-[#7D634E] mb-3">
                {isBn ? 'ডাকবাক্সে আপনার দোয়া ও বার্তা পাঠান' : 'Drop a heartfelt note in our postbox'}
              </p>

              {wishDone ? (
                <div className="py-6 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-[#52795A]" />
                  <p className="font-bengali text-xs font-semibold text-[#3C2418]">
                    {isBn ? 'চিঠিটি ডাকবাক্সে জমা হয়েছে!' : 'Your letter is posted!'}
                  </p>
                </div>
              ) : (
                <form onSubmit={submitWish} className="space-y-2.5">
                  <input
                    type="text"
                    value={wishName}
                    onChange={(e) => setWishName(e.target.value)}
                    placeholder={isBn ? 'আপনার নাম' : 'Your name'}
                    className="w-full rounded border-b border-[#CDB68E] bg-transparent py-1.5 font-bengali text-xs text-[#3C2418] placeholder:text-[#9E8770] focus:border-[#7E292E] focus:outline-none"
                  />
                  <textarea
                    rows={4}
                    value={wishText}
                    onChange={(e) => setWishText(e.target.value)}
                    placeholder={isBn ? 'আপনার শুভকামনা লিখুন...' : 'Write your wishes...'}
                    className="w-full resize-none rounded border border-[#E5D5B6] bg-[#FFFDF8] p-2 font-bengali text-xs text-[#3C2418] placeholder:text-[#9E8770] focus:border-[#7E292E] focus:outline-none"
                  />
                  <div className="flex justify-end pt-1">
                    {/* Circular Burgundy Wax-Seal Send Button */}
                    <button
                      type="submit"
                      disabled={wishBusy}
                      className="flex h-14 w-14 items-center justify-center rounded-full font-bengali text-xs font-bold text-[#FFF5E8] shadow-[0_8px_18px_rgba(78,22,26,0.45)] transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 32%, #A63E44 0%, #7C2429 60%, #4E1418 100%)',
                        border: '2px solid rgba(226, 178, 128, 0.45)',
                      }}
                    >
                      {wishBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : isBn ? 'পাঠান' : 'Send'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* ======================== SCENE 8: MIDNIGHT SKY LANTERNS FINALE ======================== */}
        {scene === 8 && (
          <motion.div
            key="scene-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #0D1628 0%, #1B2945 55%, #2C3144 100%)' }}
          >
            <RisingSparkleComets className="z-0" />
            <FloatingSkyLanterns className="z-10" />
            <ThreeAtmosphere mode="lanterns" className="z-10" />

            {/* Golden Botanical Garden Arch + Couple */}
            <div className="absolute inset-x-0 bottom-[22%] top-[16%] z-20 flex flex-col items-center justify-end pointer-events-none">
              <svg viewBox="0 0 320 340" className="absolute bottom-0 w-[84%] max-w-[320px]">
                <path
                  d="M38 340 V150 C38 66 94 22 160 22 C226 22 282 66 282 150 V340"
                  fill="none"
                  stroke="#D9B462"
                  strokeWidth="5"
                  opacity="0.72"
                />
              </svg>
              <motion.img
                src={culture.standing}
                alt={coupleNames}
                className="relative z-20 h-[62%] w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            {/* Countdown Pill + Thank You Ribbon + Share Bar */}
            <div className="absolute inset-x-5 bottom-5 z-30 flex flex-col items-center gap-2.5 text-center">
              {daysLeft !== null && (
                <span className="rounded-full border border-[#E6C472]/55 bg-[#121D33]/80 px-4 py-1 font-bengali text-xs font-semibold text-[#F8E2A8] backdrop-blur-sm">
                  {isBn ? `আর ${toBengaliDigits(daysLeft)} দিন বাকি` : `${daysLeft} Days to Go`}
                </span>
              )}
              <div
                className="px-8 py-1.5 shadow-lg"
                style={{
                  background: 'linear-gradient(90deg, #C7A049 0%, #E7C978 50%, #C7A049 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 93% 50%, 100% 100%, 0 100%, 7% 50%)',
                }}
              >
                <p className="font-bn-serif text-lg font-bold text-[#2F1F0D]">
                  {isBn ? 'ধন্যবাদ' : 'Thank You'}
                </p>
              </div>
              {shareUrl && (
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/15 border border-white/25 px-3 py-1 text-[10.5px] text-[#FFF4DE] hover:bg-[#FFFDF8]/25"
                  >
                    <Copy className="h-3 w-3" /> {isBn ? 'লিংক' : 'Copy'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${coupleNames} — ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/85 px-3 py-1 text-[10.5px] font-medium text-white"
                  >
                    <MessageCircle className="h-3 w-3" /> WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) void navigator.share({ title: coupleNames, url: shareUrl });
                      else handleCopy();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/15 border border-white/25 px-3 py-1 text-[10.5px] text-[#FFF4DE]"
                  >
                    <Share2 className="h-3 w-3" /> {isBn ? 'শেয়ার' : 'Share'}
                  </button>
                </div>
              )}
              <p className="font-bengali text-[9.5px] text-[#E8D5A8]/65">
                Created by নিমন্ত্রণ স্টুডিও
              </p>
            </div>
          </motion.div>
        )}

        {/* ======================== SCENE 9: DUAL SWAYING HANGING-TAG RSVP ======================== */}
        {scene === 9 && (
          <motion.div
            key="scene-9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, #F5E8D5 0%, #EFE2CE 55%, #E3D3BB 100%)' }}
          >
            <SwayingBotanicalFrame tone="ivory" className="z-10 opacity-75" />

            <div className="relative z-30 flex h-full flex-col items-center px-5 pt-16 pb-16 overflow-y-auto">
              <p className="font-bn-serif text-2xl font-bold text-[#4E1B16] text-center">
                {isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}
              </p>
              <p className="font-bengali text-xs text-[#6B513D] text-center mt-1 mb-3">
                {isBn ? 'আপনার সিদ্ধান্ত জানাতে ট্যাগে স্পর্শ করুন' : 'Tap a hanging tag to confirm your RSVP'}
              </p>

              {/* Twin Swaying Notched Hanging Tags */}
              <div className="flex items-start justify-center gap-5 mb-4">
                {(
                  [
                    { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes,\nAttending', sway: [-3.5, 3.5, -3.5] },
                    { id: 'not_attending' as AttendanceStatus, bn: 'দুঃখিত,\nপারছি না', en: 'Sorry,\nDeclining', sway: [3.2, -3.2, 3.2] },
                  ] as const
                ).map((tag) => {
                  const active = rsvpChoice === tag.id;
                  return (
                    <motion.button
                      key={tag.id}
                      type="button"
                      onClick={() => {
                        setRsvpChoice(tag.id);
                        setRsvpDone(false);
                      }}
                      className="flex flex-col items-center origin-top focus:outline-none"
                      animate={{ rotate: active ? 0 : [...tag.sway] }}
                      transition={{ duration: 4.2, repeat: active ? 0 : Infinity, ease: 'easeInOut' }}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="h-9 w-[2px] bg-[#8E704B]" />
                      <div
                        className={`relative min-w-[116px] px-4 pt-5 pb-4 text-center shadow-lg transition-all ${
                          active
                            ? 'bg-gradient-to-b from-[#7E292E] to-[#53191D] text-[#FFF7E8] ring-2 ring-[#DFB864]'
                            : 'bg-gradient-to-b from-[#FCF7EC] to-[#EFE2C8] text-[#4A2D1B] border border-[#D4B98A]'
                        }`}
                        style={{
                          clipPath: 'polygon(16% 0%, 84% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%)',
                        }}
                      >
                        <span className="absolute top-2 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#B99E7E]/65" />
                        <span className="whitespace-pre-line font-bengali text-xs font-bold leading-snug">
                          {isBn ? tag.bn : tag.en}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* RSVP Input Card */}
              <AnimatePresence mode="wait">
                {rsvpDone ? (
                  <motion.div
                    key="done"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-full rounded-2xl border border-[#C6D4BE] bg-[#F4F9F2] p-5 text-center shadow-md space-y-2"
                  >
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#4A7853]" />
                    <p className="font-bn-serif text-lg font-bold text-[#2F4E35]">
                      {isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}
                    </p>
                    <p className="font-bengali text-xs text-[#4C6450]">
                      {isBn
                        ? 'আপনার উপস্থিতির বার্তা সফলভাবে সংরক্ষিত হয়েছে।'
                        : 'Your RSVP response has been recorded.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => goTo(0)}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#8DA48E] px-3.5 py-1 font-bengali text-[11px] text-[#35563B]"
                    >
                      <RotateCcw className="h-3 w-3" /> {isBn ? 'আবার দেখুন' : 'Replay Story'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={submitRsvp}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="w-full rounded-2xl border border-[#DFC9A4] bg-[#FFFDF8]/95 p-4 shadow-lg space-y-2.5"
                  >
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isBn ? 'আপনার পুরো নাম *' : 'Your full name *'}
                      className="w-full rounded-xl border border-[#DDD0B6] bg-[#FAF6EC] px-3 py-2 font-bengali text-xs text-[#3C2418] focus:border-[#7E292E] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone number (optional)'}
                      className="w-full rounded-xl border border-[#DDD0B6] bg-[#FAF6EC] px-3 py-2 font-bengali text-xs text-[#3C2418] focus:border-[#7E292E] focus:outline-none"
                    />
                    {rsvpChoice !== 'not_attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#DDD0B6] bg-[#FAF6EC] px-3 py-1.5">
                        <span className="font-bengali text-xs text-[#5B4230]">
                          {isBn ? 'অতিথি সংখ্যা' : 'Guests'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="h-6 w-6 rounded-full bg-[#EAE0CE] flex items-center justify-center text-[#4E1B16]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-bengali text-xs font-bold text-[#3C2418]">
                            {isBn ? toBengaliDigits(guestCount) : guestCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(12, c + 1))}
                            className="h-6 w-6 rounded-full bg-[#EAE0CE] flex items-center justify-center text-[#4E1B16]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                    {rsvpError && (
                      <p className="font-bengali text-[11px] text-[#9E2A2B]">{rsvpError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={rsvpBusy}
                      className="w-full h-10 rounded-full bg-gradient-to-r from-[#7E292E] to-[#561A1E] font-bengali text-xs font-semibold text-[#FFF8EA] shadow-md flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-60"
                    >
                      {rsvpBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Controls */}
      {!compact && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-3 z-50 flex items-center justify-center gap-2 px-4"
          style={{ paddingBottom: fullScreenMobile ? 'env(safe-area-inset-bottom)' : undefined }}
        >
          {scene > 0 && (
            <button
              type="button"
              onClick={() => goTo(scene - 1)}
              className="pointer-events-auto h-7 w-7 rounded-full bg-[#3D2218]/65 text-[#FFF8EA] flex items-center justify-center backdrop-blur-md hover:bg-[#3D2218]/85"
              aria-label="Previous scene"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
          )}
          {scene < TOTAL_SCENES - 1 && (
            <button
              type="button"
              onClick={() => goTo(scene + 1)}
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#3D2218]/65 px-3 py-1 font-bengali text-[10.5px] font-medium text-[#FFF8EA] backdrop-blur-md hover:bg-[#3D2218]/85"
            >
              <span>{isBn ? 'পরবর্তী দৃশ্য' : 'Next'}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Optional Gallery Lightbox Modal */}
      <AnimatePresence>
        {galleryOpen && media.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-charcoal/85 backdrop-blur-sm p-4 flex items-center justify-center"
            onClick={() => setGalleryOpen(false)}
          >
            <div
              className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#FAF5E9] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="font-bn-serif text-lg font-bold text-[#4E1B16]">
                  {isBn ? 'ছবির অ্যালবাম' : 'Photo Gallery'}
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryOpen(false)}
                  className="rounded-full bg-[#E9DEC8] px-3 py-1 text-xs text-[#4E1B16]"
                >
                  {isBn ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
              <PhotoGallery media={media} palette={design.palette} languageMode={languageMode} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
