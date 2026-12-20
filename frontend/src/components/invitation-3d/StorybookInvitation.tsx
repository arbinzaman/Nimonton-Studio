'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Send,
  ChevronDown,
  Minus,
  Plus,
  Copy,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { ThreeAtmosphere } from './ThreeAtmosphere';
import { PapercutEnvelope3D } from './PapercutEnvelope3D';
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

export interface StorybookInvitationProps {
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
}

function useDaysRemaining(eventDate?: string | null, eventTime?: string | null) {
  const [days, setDays] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!eventDate) {
      setDays(null);
      return;
    }
    const target = new Date(eventTime ? `${eventDate}T${eventTime}:00` : `${eventDate}T18:00:00`).getTime();
    if (Number.isNaN(target)) {
      setDays(null);
      return;
    }
    const diff = target - Date.now();
    setDays(Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
  }, [eventDate, eventTime]);
  return days;
}

export function StorybookInvitation({
  slug,
  title,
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
}: StorybookInvitationProps) {
  const toast = useToast();
  const [lang, setLang] = React.useState<'bn' | 'en'>(languageMode === 'en' ? 'en' : 'bn');
  const [opened, setOpened] = React.useState(defaultOpen || !design.showEnvelope);

  // Hanging-Tag RSVP State
  const [attendance, setAttendance] = React.useState<AttendanceStatus>('attending');
  const [guestName, setGuestName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [guestCount, setGuestCount] = React.useState(1);
  const [rsvpBusy, setRsvpBusy] = React.useState(false);
  const [rsvpDone, setRsvpDone] = React.useState(false);
  const [rsvpError, setRsvpError] = React.useState<string | null>(null);

  // Vintage Postbox Blessing State
  const [wishName, setWishName] = React.useState('');
  const [wishText, setWishText] = React.useState('');
  const [wishSending, setWishSending] = React.useState(false);
  const [wishSent, setWishSent] = React.useState(false);

  const isBn = lang === 'bn';
  const daysLeft = useDaysRemaining(eventDate, eventTime);

  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setRsvpError(isBn ? 'অনুগ্রহ করে আপনার নাম লিখুন' : 'Please enter your name');
      return;
    }
    setRsvpError(null);
    if (isPreviewMode || !slug) {
      setRsvpDone(true);
      toast.success(
        isBn ? 'প্রিভিউ RSVP সম্পন্ন!' : 'Preview RSVP Confirmed!',
        isBn ? 'প্রকাশিত লিংকে এটি সরাসরি ডাটাবেসে সংরক্ষিত হবে।' : 'On live links this saves straight to Neon.'
      );
      return;
    }
    setRsvpBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: guestName.trim(),
          phone: phone.trim(),
          attendance,
          guestCount: attendance === 'not_attending' ? 1 : guestCount,
          message: wishText.trim(),
          website: '',
        },
        skipAuthCsrf: true,
      });
      setRsvpDone(true);
      toast.success(isBn ? 'ধন্যবাদ! আপনার উত্তর পাওয়া গেছে।' : 'Thank you! RSVP received.');
    } catch (err) {
      setRsvpError(err instanceof ApiError ? err.message : 'Could not save RSVP.');
    } finally {
      setRsvpBusy(false);
    }
  };

  const submitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wishName.trim().length < 2 || wishText.trim().length < 2) {
      toast.error(
        isBn ? 'নাম ও শুভকামনা লিখুন' : 'Enter your name and blessing',
        isBn ? 'ডাকবাক্সে পাঠাতে উভয় ঘর পূরণ করুন।' : 'Fill both fields to post your card.'
      );
      return;
    }
    if (isPreviewMode || !slug) {
      setWishSent(true);
      toast.success(
        isBn ? 'শুভকামনা ডাকবাক্সে পাঠানো হয়েছে!' : 'Blessing posted (Preview)!',
        isBn ? 'প্রকাশিত আমন্ত্রণে এটি সরাসরি সংরক্ষিত হবে।' : 'Live blessings appear in your RSVP guestbook.'
      );
      return;
    }
    setWishSending(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: wishName.trim(),
          attendance: 'maybe',
          guestCount: 1,
          message: wishText.trim(),
          website: '',
        },
        skipAuthCsrf: true,
      });
      setWishSent(true);
      toast.success(isBn ? 'আপনার শুভকামনা সংরক্ষিত হয়েছে!' : 'Your blessing has been saved!');
    } catch (err) {
      toast.error('Could not send blessing', err instanceof ApiError ? err.message : 'Try again.');
    } finally {
      setWishSending(false);
    }
  };

  const publicUrl = slug ? getPublicInvitationUrl(slug) : '';
  const handleCopy = async () => {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl).catch(() => {});
    toast.success(isBn ? 'লিংক কপি হয়েছে' : 'Link copied', publicUrl);
  };
  const handleShare = async () => {
    if (!publicUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title, url: publicUrl }).catch(() => {});
    } else {
      await handleCopy();
    }
  };

  const scheduleItems =
    content.schedule && content.schedule.length > 0
      ? content.schedule
      : [
          {
            id: 'd1',
            timeEn: '6:30 PM',
            timeBn: 'সন্ধ্যা ৬:৩০',
            titleEn: 'Mehendi & Welcome',
            titleBn: 'মেহেদি ও অভ্যর্থনা',
            venueEn: content.en.venueName,
            venueBn: content.bn.venueName,
          },
          {
            id: 'd2',
            timeEn: '8:00 PM',
            timeBn: 'রাত ৮:০০',
            titleEn: 'Ceremony & Blessings',
            titleBn: 'মূল অনুষ্ঠান ও দোয়া',
            venueEn: content.en.venueName,
            venueBn: content.bn.venueName,
          },
        ];

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#FAF5E9] ${
        embedded ? 'rounded-[1.25rem]' : 'max-w-[440px] mx-auto shadow-[0_30px_90px_-24px_rgba(32,20,12,0.45)]'
      }`}
    >
      {/* Floating Global Language Toggle once opened */}
      {opened && (
        <div className="sticky top-3 z-40 flex justify-end px-3 pointer-events-none h-0">
          <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF9]/95 p-1 shadow-md border border-[#E6DAC6] mt-1">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`font-bn rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                lang === 'bn' ? 'bg-[#4E201E] text-[#FFFDF8]' : 'text-[#5A4638]'
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                lang === 'en' ? 'bg-[#4E201E] text-[#FFFDF8]' : 'text-[#5A4638]'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      )}

      {/* SCENE 1 — Interactive 3D Papercut Envelope Opening */}
      <AnimatePresence initial={false}>
        {!opened && (
          <motion.div
            key="envelope-scene"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.55 }}
            className="relative"
          >
            <PapercutEnvelope3D
              coupleNamesEn={content.en.coupleNames}
              coupleNamesBn={content.bn.coupleNames}
              eyebrowEn={content.en.eyebrow}
              eyebrowBn={content.bn.eyebrow}
              eventTitleEn={content.en.eventTitle}
              eventTitleBn={content.bn.eventTitle}
              dateLabelEn={content.en.dateLabel}
              dateLabelBn={content.bn.dateLabel}
              venueEn={content.en.venueName}
              venueBn={content.bn.venueName}
              messageEn={content.en.message}
              messageBn={content.bn.message}
              headerTitleBn={theme.headerTitleBn}
              headerTitleEn={theme.headerTitleEn}
              defaultLanguage={lang}
              languageMode={languageMode}
              mode="intro"
              onAudioUnlock={onAudioUnlock}
              onOpenComplete={() => setOpened(true)}
              onClose={() => setOpened(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENES 2–6 — Scrollable 3D Illustrated Storybook Experience */}
      {opened && (
        <div className="relative w-full">
          {/* SCENE 2: ROYAL ILLUSTRATED COUPLE STAGE */}
          <section className="relative w-full aspect-[9/15.2] overflow-hidden bg-[#181B2C]">
            <img
              src={theme.royalCoupleScene}
              alt="Illustrated Bengali wedding stage diorama"
              className="h-full w-full object-cover"
            />
            <ThreeAtmosphere mode="fireflies" />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131426]/65 via-transparent to-[#131426]/75" />

            {/* Top Couple Title Banner inside the starry moon sky */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="absolute inset-x-6 top-[12%] text-center space-y-1.5"
            >
              <p
                className={`text-[#F0D594] ${
                  isBn ? 'font-bn text-xs tracking-wide' : 'text-[10px] uppercase tracking-[0.26em]'
                }`}
              >
                {isBn ? content.bn.eyebrow : content.en.eyebrow}
              </p>
              <h1
                className={`text-[#FFF8EC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] ${
                  isBn
                    ? 'font-bn-serif text-4xl font-semibold leading-snug'
                    : 'font-display text-4xl sm:text-5xl font-medium leading-tight'
                }`}
              >
                {isBn ? content.bn.coupleNames : content.en.coupleNames}
              </h1>
              <p
                className={`text-[#F2E6CE]/90 ${
                  isBn ? 'font-bn text-xs' : 'text-[11px] uppercase tracking-[0.2em]'
                }`}
              >
                {isBn ? content.bn.eventTitle : content.en.eventTitle}
              </p>
            </motion.div>

            {/* Bottom Scroll Cue + Invitation Message */}
            <div className="absolute inset-x-5 bottom-5 flex flex-col items-center text-center gap-2.5">
              <p
                className={`text-[#FCF3E3] text-xs leading-relaxed max-w-[300px] drop-shadow ${
                  isBn ? 'font-bn' : ''
                }`}
              >
                {isBn ? content.bn.message : content.en.message}
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8]/95 px-4 py-1.5 text-[11px] font-medium text-[#4E201E] shadow-lg">
                <span className={isBn ? 'font-bn' : ''}>
                  {isBn ? 'নিচে স্ক্রল করুন' : 'Scroll down'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
              </div>
            </div>
          </section>

          {/* SCENE 3: MEHENDI COURTYARD + UNFURLING SCHEDULE SCROLL */}
          <section className="relative w-full aspect-[9/14.8] overflow-hidden bg-[#F1E8D8]">
            <img
              src={theme.scheduleScene}
              alt="3D papercut courtyard with bride and brass lanterns"
              className="h-full w-full object-cover"
            />
            <ThreeAtmosphere mode={theme.particleMode} />

            {/* Unfurling Cream Parchment Scroll (Right Side) */}
            <motion.div
              initial={{ opacity: 0, y: 26, scaleY: 0.85 }}
              whileInView={{ opacity: 1, y: 0, scaleY: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'top center' }}
              className="paper-grain absolute right-3.5 top-[18%] w-[52%] max-w-[215px] rounded-[6px] border border-[#D4C3A3] bg-[#FBF4E4]/95 shadow-[0_18px_36px_-12px_rgba(45,30,18,0.35)] overflow-hidden"
            >
              {/* Scroll top wooden/paper roller */}
              <div className="h-3.5 bg-gradient-to-b from-[#DFD0B1] to-[#F5ECDA] border-b border-[#C9B691]" />

              <div className="px-3.5 py-4 space-y-3 text-center">
                <p
                  className={`text-[#6E262A] font-semibold ${
                    isBn ? 'font-bn-serif text-lg' : 'font-display text-xl'
                  }`}
                >
                  {isBn ? 'অনুষ্ঠানসূচি' : 'Order of Events'}
                </p>

                <div className="space-y-2.5 divide-y divide-[#E2D4BA]">
                  {scheduleItems.slice(0, 4).map((item) => (
                    <div key={item.id} className="pt-2 first:pt-0 space-y-0.5">
                      <p
                        className={`text-[12px] font-semibold text-[#3C281E] leading-snug ${
                          isBn ? 'font-bn' : ''
                        }`}
                      >
                        {isBn ? item.titleBn : item.titleEn}
                      </p>
                      <p className="text-[10.5px] font-medium text-[#8C6B2E]">
                        {isBn ? item.timeBn : item.timeEn}
                      </p>
                      {(item.venueEn || item.venueBn) && (
                        <p className="text-[9.5px] text-[#6E5C4D]">
                          {isBn ? item.venueBn || content.bn.venueName : item.venueEn || content.en.venueName}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Venue & Google Maps */}
                <div className="pt-2 border-t border-[#DFD1B7] space-y-1">
                  <p className="text-[9.5px] font-medium text-[#3C281E] flex items-center justify-center gap-1">
                    <MapPin className="h-3 w-3 text-[#8C6B2E] shrink-0" />
                    <span className="truncate">{isBn ? content.bn.venueName : content.en.venueName}</span>
                  </p>
                  {design.showMap && content.googleMapsUrl && (
                    <a
                      href={content.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#4E201E] text-[#FFFDF8] px-3 py-1 text-[9.5px] font-medium"
                    >
                      {isBn ? 'ম্যাপ দেখুন' : 'Open Map'} <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Scroll bottom roller */}
              <div className="h-3.5 bg-gradient-to-t from-[#DFD0B1] to-[#F5ECDA] border-t border-[#C9B691]" />
            </motion.div>
          </section>

          {/* SCENE 4: PASTORAL BENGALI VILLAGE INTERLUDE + OPTIONAL GALLERY */}
          <section className="relative w-full aspect-[9/13.5] overflow-hidden bg-[#EBC5AE]">
            <img
              src={theme.villageScene}
              alt="3D papercut Bengali village cottage and lotus pond"
              className="h-full w-full object-cover"
            />
            <ThreeAtmosphere mode="petals" />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="absolute inset-x-6 top-[13%] text-center space-y-1.5"
            >
              <div className="inline-block rounded-2xl bg-[#FFFDF8]/90 backdrop-blur-sm border border-[#E2D4BA] px-5 py-3.5 shadow-md space-y-1">
                <p className={`text-[10px] uppercase tracking-[0.2em] text-[#8C6B2E] ${isBn ? 'font-bn' : ''}`}>
                  {isBn ? 'শুভ তারিখ ও সময়' : 'Date & Venue'}
                </p>
                <p className={`text-base font-semibold text-[#3C281E] ${isBn ? 'font-bn-serif' : 'font-display text-xl'}`}>
                  {isBn ? content.bn.dateLabel : content.en.dateLabel}
                </p>
                <p className="text-xs text-[#6E5C4D]">
                  {isBn ? content.bn.timeLabel : content.en.timeLabel}
                </p>
                <p className="text-[11px] text-[#5C493C] pt-1">
                  {isBn ? content.bn.venueAddress : content.en.venueAddress}
                </p>
              </div>
            </motion.div>

            {/* Optional Photo Gallery Overlay */}
            {design.showGallery && media.filter((m) => m.role === 'gallery').length > 0 && (
              <div className="absolute inset-x-4 bottom-5 rounded-2xl bg-[#FFFDF8]/92 backdrop-blur p-3 shadow-editorial border border-[#E2D4BA]">
                <PhotoGallery
                  media={media}
                  palette={{
                    background: '#FAF5E9',
                    surface: '#FFFDF8',
                    text: '#2B241E',
                    muted: '#6B6359',
                    accent: '#8C6B2E',
                    secondary: '#C88D88',
                    border: '#DFD2B8',
                  }}
                  languageMode={lang}
                />
              </div>
            )}
          </section>

          {/* SCENE 5A: INTERACTIVE HANGING-TAGS RSVP */}
          {design.showRsvp && (
            <section className="relative w-full min-h-[540px] overflow-hidden bg-[#EBC5AE] flex flex-col items-center justify-between py-10 px-4">
              <img
                src="/images/papercut-garden-backdrop.jpg"
                alt="Papercut garden RSVP canopy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <ThreeAtmosphere mode="petals" />

              <div className="relative z-10 w-full flex flex-col items-center space-y-5 pt-6">
                <p
                  className={`rounded-full bg-[#FFFDF8]/92 px-4 py-1 text-[11px] font-semibold text-[#4E201E] shadow-sm border border-[#E2D4BA] ${
                    isBn ? 'font-bn' : 'uppercase tracking-[0.2em]'
                  }`}
                >
                  {isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}
                </p>

                {/* Two Swaying Hanging Paper Tags on Jute Twine */}
                <div className="flex items-start justify-center gap-5 w-full max-w-[300px]">
                  {(
                    [
                      {
                        id: 'attending',
                        bn: 'হ্যাঁ, আসছি',
                        en: "Yes, I'll Be There",
                        sway: [-2.4, 2.4, -2.4],
                      },
                      {
                        id: 'not_attending',
                        bn: 'দুঃখিত, পারছি না',
                        en: "Sorry, Can't Make It",
                        sway: [2.2, -2.2, 2.2],
                      },
                    ] as const
                  ).map((tag) => {
                    const active = attendance === tag.id;
                    return (
                      <motion.button
                        key={tag.id}
                        type="button"
                        onClick={() => setAttendance(tag.id)}
                        animate={{ rotate: active ? 0 : [...tag.sway] }}
                        transition={{
                          rotate: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                        }}
                        style={{ transformOrigin: 'top center' }}
                        className="group flex flex-col items-center focus:outline-none"
                      >
                        <svg viewBox="0 0 28 42" className="w-7 h-10 -mb-2 drop-shadow-sm">
                          <path d="M12 0 C9 16 10 28 14 40" stroke="#8C6E4A" strokeWidth="1.8" fill="none" />
                          <path d="M16 0 C19 16 18 28 14 40" stroke="#755A3B" strokeWidth="1.6" fill="none" />
                        </svg>
                        <div
                          className={`paper-grain w-[118px] px-3 pt-4 pb-6 text-center transition-all shadow-[0_14px_26px_-10px_rgba(38,24,14,0.4)] ${
                            active ? 'scale-105 ring-2 ring-[#4E201E]' : 'opacity-90 hover:opacity-100'
                          }`}
                          style={{
                            backgroundColor: active ? '#FFF9EC' : '#F3EBD8',
                            clipPath: 'polygon(18% 0, 82% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)',
                          }}
                        >
                          <div className="mx-auto mb-2.5 h-2.5 w-2.5 rounded-full bg-[#B09066] ring-2 ring-[#E3D6BD]" />
                          <span
                            className={`block text-xs font-semibold text-[#3E271E] leading-snug ${
                              isBn ? 'font-bn text-[13px]' : ''
                            }`}
                          >
                            {isBn ? tag.bn : tag.en}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Compact RSVP Confirm Panel */}
                <div className="w-full max-w-[300px] rounded-2xl bg-[#FFFDF8]/95 backdrop-blur border border-[#E2D4BA] p-4 shadow-editorial">
                  {rsvpDone ? (
                    <div className="py-3 text-center space-y-2">
                      <CheckCircle2 className="h-8 w-8 text-[#5F7A61] mx-auto" />
                      <p className={`text-sm font-semibold text-[#3C281E] ${isBn ? 'font-bn' : ''}`}>
                        {isBn ? 'আপনার উত্তর সংরক্ষিত হয়েছে!' : 'RSVP Confirmed!'}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={submitRsvp} className="space-y-2.5">
                      {rsvpError && (
                        <p className="text-[11px] text-[#9E3E3E] text-center">{rsvpError}</p>
                      )}
                      <input
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={isBn ? 'আপনার নাম' : 'Your full name'}
                        className="w-full h-9 rounded-full border border-[#DFD2B8] bg-[#FAF5E9] px-4 text-xs text-[#2B241E] focus:outline-none focus:border-[#4E201E]"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={isBn ? 'ফোন (ঐচ্ছিক)' : 'Phone (opt.)'}
                          className="flex-1 h-9 rounded-full border border-[#DFD2B8] bg-[#FAF5E9] px-3.5 text-xs text-[#2B241E] focus:outline-none"
                        />
                        {attendance !== 'not_attending' && (
                          <div className="flex items-center gap-1.5 rounded-full border border-[#DFD2B8] bg-[#FAF5E9] px-2 h-9">
                            <button
                              type="button"
                              onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                              className="p-0.5 text-[#5A4638]"
                              aria-label="Less guests"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-semibold w-4 text-center">{guestCount}</span>
                            <button
                              type="button"
                              onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                              className="p-0.5 text-[#5A4638]"
                              aria-label="More guests"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={rsvpBusy}
                        className="w-full h-9 rounded-full bg-[#4E201E] text-[#FFFDF8] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#3A1614] transition-colors"
                      >
                        {rsvpBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span className={isBn ? 'font-bn' : ''}>
                          {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SCENE 5B: VINTAGE POSTBOX BLESSING CARD */}
          <section className="relative w-full aspect-[9/14.6] overflow-hidden bg-[#EBC5AE] flex flex-col items-center justify-end pb-12 px-5">
            <img
              src={theme.postboxScene}
              alt="Vintage burgundy postbox in papercut rose garden"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <ThreeAtmosphere mode="petals" />

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative z-10 w-full max-w-[300px]"
            >
              {/* Angled cream backing envelope peek */}
              <div
                aria-hidden="true"
                className="paper-grain absolute -left-4 bottom-2 h-44 w-28 -rotate-12 rounded-md border border-[#DFD2B8] bg-[#F4EEE0] shadow-md"
              />

              {/* Lined Blessing Card + Circular Burgundy Wax-Seal Send Button */}
              <div className="paper-grain relative rounded-md border border-[#DFD2B8] bg-[#FBF6E8] p-5 shadow-[0_18px_40px_-14px_rgba(38,22,12,0.42)]">
                {wishSent ? (
                  <div className="py-8 text-center space-y-2">
                    <CheckCircle2 className="h-9 w-9 text-[#812A2F] mx-auto" />
                    <p className={`text-sm font-semibold text-[#3C281E] ${isBn ? 'font-bn' : ''}`}>
                      {isBn ? 'শুভকামনা পৌঁছে গেছে!' : 'Sent to the Couple!'}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitWish} className="space-y-3">
                    <input
                      value={wishName}
                      onChange={(e) => setWishName(e.target.value)}
                      placeholder={isBn ? 'আপনার নাম' : 'Your name'}
                      className={`w-full border-b border-[#D8CAAF] bg-transparent py-1.5 text-xs text-[#3A281E] placeholder:text-[#8E7B69] focus:outline-none focus:border-[#812A2F] ${
                        isBn ? 'font-bn' : ''
                      }`}
                    />
                    <textarea
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      rows={4}
                      placeholder={isBn ? 'আপনার শুভকামনা লিখুন...' : 'Write your blessings & wishes...'}
                      className={`w-full bg-transparent text-xs text-[#3A281E] placeholder:text-[#8E7B69] focus:outline-none resize-none leading-6 ${
                        isBn ? 'font-bn' : ''
                      }`}
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(to bottom, transparent, transparent 23px, #E2D6BF 24px)',
                      }}
                    />

                    {/* Circular Burgundy Wax-Seal Send Button */}
                    <div className="flex justify-end -mb-9">
                      <button
                        type="submit"
                        disabled={wishSending}
                        className="h-14 w-14 rounded-full bg-gradient-to-br from-[#A64247] via-[#7E282D] to-[#521519] text-[#FAF0E6] shadow-[0_10px_20px_-6px_rgba(62,18,22,0.55)] border border-[#C66B70]/60 flex flex-col items-center justify-center transition-transform hover:scale-105 active:scale-95"
                        aria-label="Send blessing"
                      >
                        {wishSending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Send className="h-3 w-3 mb-0.5" />
                            <span className={isBn ? 'font-bn text-[10px] font-semibold' : 'text-[9px] font-semibold uppercase'}>
                              {isBn ? 'পাঠান' : 'Send'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <p
                className={`mt-8 text-center inline-block w-full`}
              >
                <span
                  className={`inline-block rounded-full bg-[#FFFDF8]/92 px-4 py-1 text-[10.5px] font-medium text-[#4E201E] shadow-sm ${
                    isBn ? 'font-bn' : ''
                  }`}
                >
                  {isBn
                    ? 'শুভকামনা লিখে সিলে চাপ দিতে পারেন'
                    : 'Write a blessing & tap the wax seal'}
                </span>
              </p>
            </motion.div>
          </section>

          {/* SCENE 6: STARLIT SKY-LANTERNS FINALE + COUNTDOWN + THANK YOU */}
          <section className="relative w-full aspect-[9/15.2] overflow-hidden bg-[#121926] flex flex-col items-center justify-between py-9 px-5">
            <img
              src={theme.finaleScene}
              alt="Starlit midnight garden with floating sky lanterns and couple under floral arch"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <ThreeAtmosphere mode="lanterns" />

            {/* Floating Countdown Pill */}
            <div className="relative z-10">
              <div className="rounded-full bg-[#FFFDF8]/92 backdrop-blur px-5 py-2 shadow-lg border border-[#E6DAC6]">
                <p className={`text-[11px] font-semibold text-[#3C281E] ${isBn ? 'font-bn' : ''}`}>
                  {daysLeft !== null
                    ? isBn
                      ? `আর ${toBengaliDigits(daysLeft)} দিন বাকি, দেখা হবে অনুষ্ঠানে`
                      : `${daysLeft} days to go — see you there!`
                    : isBn
                      ? 'আপনার অপেক্ষায় আছি'
                      : 'We cannot wait to celebrate with you'}
                </p>
              </div>
            </div>

            {/* Bottom Thank You Ribbon + Share Bar */}
            <div className="relative z-10 flex flex-col items-center gap-3 w-full">
              <div
                className="paper-grain px-10 py-2.5 rounded-full border border-[#DECFA8] bg-[#F7EFDD]/95 shadow-[0_12px_28px_-8px_rgba(0,0,0,0.45)]"
              >
                <p
                  className={`text-2xl font-semibold text-[#3F291A] ${
                    isBn ? 'font-bn-serif' : 'font-display'
                  }`}
                >
                  {isBn ? 'ধন্যবাদ' : 'Thank You'}
                </p>
              </div>

              {publicUrl && (
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${publicUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/92 px-3 py-1.5 text-[10.5px] font-medium text-[#3C281E] shadow"
                  >
                    <MessageCircle className="h-3 w-3 text-[#8C6B2E]" /> WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/92 px-3 py-1.5 text-[10.5px] font-medium text-[#3C281E] shadow"
                  >
                    <Copy className="h-3 w-3 text-[#8C6B2E]" /> {isBn ? 'কপি' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare()}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/92 px-3 py-1.5 text-[10.5px] font-medium text-[#3C281E] shadow"
                  >
                    <Share2 className="h-3 w-3 text-[#8C6B2E]" /> {isBn ? 'শেয়ার' : 'Share'}
                  </button>
                </div>
              )}

              <div className="rounded-full bg-[#FFFDF8]/90 px-4 py-1 text-[10px] text-[#5C4638] shadow-sm">
                Crafted with ♥ <span className="font-bn font-semibold text-[#6E262A]">নিমন্ত্রণ স্টুডিও</span>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
