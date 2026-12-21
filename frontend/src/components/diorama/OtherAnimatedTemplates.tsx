'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import {
  DriftingPaperClouds,
  SwayingBotanicalFrame,
  SwayingMarigoldGarlands,
  SwingingPaperLanterns,
  FloatingSkyLanterns,
  SwayingWaxSealTag,
} from './LivingPapercutLayers';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { toBengaliDigits } from '@/lib/utils';
import type { DioramaInvitationProps } from './KagojerGhorDiorama';
import type { AttendanceStatus } from '@/types';

function useLocalizedFields(props: DioramaInvitationProps, lang: 'bn' | 'en') {
  const isBn = lang === 'bn';
  const loc = isBn ? props.content.bn : props.content.en;
  const coupleNames = loc.coupleNames?.trim() || (isBn ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya');
  const eventTitle = loc.eventTitle?.trim() || (isBn ? 'শুভ অনুষ্ঠান' : props.title);
  const dateText = loc.dateLabel?.trim() || props.eventDate || (isBn ? '১৮ ডিসেম্বর ২০২৬' : '18 December 2026');
  const timeText = loc.timeLabel?.trim() || props.eventTime || (isBn ? 'সন্ধ্যা ৬:৩০' : '6:30 PM');
  const venueText = loc.venueName?.trim() || (isBn ? 'দ্য আইভরি প্যাভিলিয়ন, গুলশান, ঢাকা' : 'The Ivory Pavilion, Gulshan, Dhaka');
  const addressText = loc.venueAddress?.trim() || (isBn ? 'রোড ৪২, গুলশান-২, ঢাকা ১২১২' : 'Road 42, Gulshan-2, Dhaka 1212');
  const messageText =
    loc.message?.trim() ||
    (isBn
      ? 'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।'
      : 'Join us for an unforgettable evening filled with warmth, music, and blessings.');
  const mapUrl =
    props.content.googleMapsUrl?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueText} ${addressText}`)}`;
  const schedule =
    props.content.schedule && props.content.schedule.length > 0
      ? props.content.schedule.map((item) => ({
          title: isBn ? item.titleBn || item.titleEn : item.titleEn || item.titleBn,
          time: isBn ? item.timeBn || item.timeEn : item.timeEn || item.timeBn,
          description: isBn
            ? item.descriptionBn || item.descriptionEn || ''
            : item.descriptionEn || item.descriptionBn || '',
        }))
      : isBn
        ? [
            { title: 'অতিথি বরণ', time: 'সন্ধ্যা ৬:০০', description: 'সুর ও অভ্যর্থনা' },
            { title: 'মূল অনুষ্ঠান', time: 'রাত ৭:৩০', description: 'দোয়া ও শুভক্ষণের শুরু' },
            { title: 'প্রীতিভোজ', time: 'রাত ৮:৩০', description: 'সাদর আপ্যায়ন' },
          ]
        : [
            { title: 'Welcome', time: '6:00 PM', description: 'Reception & live melody' },
            { title: 'Main Ceremony', time: '7:30 PM', description: 'Vows & blessings' },
            { title: 'Dinner Banquet', time: '8:30 PM', description: 'Evening feast' },
          ];
  return { isBn, coupleNames, eventTitle, dateText, timeText, venueText, addressText, messageText, mapUrl, schedule };
}

function SharedLangPill({ lang, setLang }: { lang: 'bn' | 'en'; setLang: (l: 'bn' | 'en') => void }) {
  return (
    <div className="absolute right-3 top-3 z-50 flex items-center rounded-full bg-[#FFFDF8]/95 p-0.5 shadow-md border border-[#E5D7C0]">
      <button
        type="button"
        onClick={() => setLang('bn')}
        className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold ${
          lang === 'bn' ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'
        }`}
      >
        বাং
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
          lang === 'en' ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'
        }`}
      >
        EN
      </button>
    </div>
  );
}

function InlineRsvpForm({
  slug,
  isPreviewMode,
  isBn,
  dark = false,
}: {
  slug?: string;
  isPreviewMode?: boolean;
  isBn: boolean;
  dark?: boolean;
}) {
  const toast = useToast();
  const [name, setName] = React.useState('');
  const [status, setStatus] = React.useState<AttendanceStatus>('attending');
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    if (isPreviewMode || !slug) {
      setDone(true);
      toast.success(isBn ? 'RSVP নিশ্চিত হয়েছে!' : 'Preview RSVP Confirmed!');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: { guestName: name.trim(), attendanceStatus: status, guestCount: status === 'not_attending' ? 0 : 1, website: '' },
        skipAuthCsrf: true,
      });
      setDone(true);
      toast.success(isBn ? 'আপনার RSVP সংরক্ষিত হয়েছে!' : 'RSVP saved!');
    } catch (err) {
      toast.error(isBn ? 'ব্যর্থ হয়েছে' : 'Error', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className={`rounded-xl p-4 text-center space-y-1.5 ${dark ? 'bg-white/10 text-[#FFF5DC]' : 'bg-[#F0F7EE] text-[#2F4F36]'}`}>
        <CheckCircle2 className="mx-auto h-7 w-7" />
        <p className="font-bengali text-xs font-semibold">
          {isBn ? 'ধন্যবাদ! আপনার বার্তা সংরক্ষিত হয়েছে।' : 'Thank you! Your RSVP is confirmed.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={isBn ? 'আপনার নাম লিখুন *' : 'Your full name *'}
        className={`w-full rounded-xl px-3 py-2 font-bengali text-xs border focus:outline-none ${
          dark
            ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55'
            : 'bg-[#FFFDF8] border-[#D8C6A7] text-[#3A2418]'
        }`}
      />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setStatus('attending')}
          className={`rounded-full py-1.5 font-bengali text-[11px] font-semibold border transition-all ${
            status === 'attending'
              ? 'bg-[#7E292E] text-[#FFF8EA] border-[#C5A059]'
              : dark
                ? 'bg-white/5 text-white/80 border-white/20'
                : 'bg-[#FFFDF8] text-[#4E382A] border-[#D8C6A7]'
          }`}
        >
          {isBn ? 'হ্যাঁ, আসছি' : 'Attending'}
        </button>
        <button
          type="button"
          onClick={() => setStatus('not_attending')}
          className={`rounded-full py-1.5 font-bengali text-[11px] font-semibold border transition-all ${
            status === 'not_attending'
              ? 'bg-[#5B4B41] text-[#FFF8EA] border-[#C5A059]'
              : dark
                ? 'bg-white/5 text-white/80 border-white/20'
                : 'bg-[#FFFDF8] text-[#4E382A] border-[#D8C6A7]'
          }`}
        >
          {isBn ? 'পারছি না' : 'Declining'}
        </button>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="w-full h-9 rounded-full bg-gradient-to-r from-[#D4AE52] to-[#B88D31] font-bengali text-xs font-bold text-[#2C1C0E] shadow flex items-center justify-center gap-1.5"
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 2: Vintage Diary 3D Page-Flipping Hardcover Scrapbook               */
/* -------------------------------------------------------------------------- */
export function VintageDiaryEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const [page, setPage] = React.useState(0); // 0=cover, 1=story, 2=schedule, 3=venue+rsvp
  const f = useLocalizedFields(props, lang);
  const frameClass = props.compact ? 'h-[560px]' : props.embedded ? 'h-[78vh] min-h-[600px] max-h-[760px]' : 'h-[86vh] min-h-[640px] max-h-[820px]';

  return (
    <div
      className={`relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.8rem] border border-[#D4C3A7] shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)] ${frameClass}`}
      style={{ background: 'linear-gradient(155deg, #4B3527 0%, #2F2017 100%)', perspective: 1400 }}
    >
      <SharedLangPill lang={lang} setLang={setLang} />
      <ThreeAtmosphere mode="petals" className="z-10 opacity-70" />

      <AnimatePresence mode="wait">
        {page === 0 ? (
          <motion.div
            key="diary-cover"
            initial={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -95, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center p-7 origin-left"
          >
            {/* Hardcover Leather-Bound Journal */}
            <div className="relative w-full max-w-[300px] aspect-[3/4.1] rounded-r-2xl rounded-l-sm border-2 border-[#C7A15A]/65 bg-gradient-to-br from-[#6D4732] via-[#593826] to-[#3E261A] shadow-[16px_22px_38px_rgba(0,0,0,0.55)] p-6 flex flex-col items-center justify-between text-center">
              <div className="absolute left-3 inset-y-0 w-[2px] bg-[#2D1A10]/60" />
              <div className="absolute inset-4 rounded-lg border border-[#E5C67E]/45 pointer-events-none" />

              {/* Swaying Gold Ribbon Bookmark */}
              <motion.div
                className="absolute -top-2 right-8 w-5 h-16 bg-gradient-to-b from-[#D4AE52] to-[#9E7422] shadow-md origin-top"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                animate={{ rotate: [-3, 3, -3] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              />

              <p className="mt-4 text-[10px] uppercase tracking-[0.26em] text-[#E9CA82]">
                {props.theme.headerTitleEn}
              </p>
              <div className="space-y-3">
                <BookOpen className="mx-auto h-7 w-7 text-[#E9CA82]" />
                <h2 className="font-bn-serif text-3xl font-bold text-[#FFF3D8] leading-tight">
                  {f.coupleNames}
                </h2>
                <div className="mx-auto h-px w-16 bg-[#D9B462]" />
                <p className="font-bengali text-xs text-[#F2DFB6]">{f.eventTitle}</p>
                <p className="font-bengali text-[11px] text-[#E3C78F]">{f.dateText}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  props.onAudioUnlock?.();
                  setPage(1);
                }}
                className="rounded-full border border-[#E9CA82] bg-[#E9CA82]/15 px-5 py-2 font-bengali text-xs font-semibold text-[#FFF4DC] hover:bg-[#E9CA82] hover:text-[#2F1F12] transition-all"
              >
                {f.isBn ? 'খাতাটি খুলুন →' : 'Open Diary →'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`diary-page-${page}`}
            initial={{ rotateY: 55, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -55, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-4 z-20 rounded-xl border border-[#DFCCA8] bg-[#FCF7EC] p-6 shadow-2xl flex flex-col origin-left overflow-y-auto"
            style={{
              backgroundImage:
                'repeating-linear-gradient(transparent, transparent 27px, rgba(185,156,112,0.22) 28px)',
            }}
          >
            <p className="font-bengali text-[10px] uppercase tracking-[0.2em] text-[#8E6A36] mb-3">
              {f.isBn ? `পৃষ্ঠা ${toBengaliDigits(page)} / ৩` : `Page ${page} / 3`}
            </p>

            {page === 1 && (
              <div className="my-auto text-center space-y-4">
                <img
                  src="/images/cutouts/couple-standing.png"
                  alt={f.coupleNames}
                  className="mx-auto h-56 w-auto object-contain drop-shadow-lg"
                />
                <h3 className="font-bn-serif text-3xl font-bold text-[#46291A]">{f.coupleNames}</h3>
                <p className="font-bengali text-sm text-[#5F4230] leading-relaxed">{f.messageText}</p>
              </div>
            )}

            {page === 2 && (
              <div className="my-auto space-y-4">
                <h3 className="font-bn-serif text-2xl font-bold text-[#46291A] text-center">
                  {f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}
                </h3>
                <div className="space-y-3">
                  {f.schedule.map((item, i) => (
                    <div key={i} className="rounded-xl border border-[#DEC8A0] bg-[#FFFDF8]/90 p-3.5 shadow-sm">
                      <p className="font-bengali text-sm font-bold text-[#4E1B16]">{item.title}</p>
                      <p className="font-bengali text-xs font-semibold text-[#946A28]">{item.time}</p>
                      {item.description && (
                        <p className="font-bengali text-xs text-[#6B503B] mt-0.5">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {page === 3 && (
              <div className="my-auto space-y-4">
                <div className="text-center space-y-1">
                  <MapPin className="mx-auto h-5 w-5 text-[#7E292E]" />
                  <h3 className="font-bn-serif text-xl font-bold text-[#46291A]">{f.venueText}</h3>
                  <p className="font-bengali text-xs text-[#6A503B]">{f.addressText}</p>
                  <a
                    href={f.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#4E1B16] px-3.5 py-1 mt-1 font-bengali text-[10.5px] text-[#FFF7E8]"
                  >
                    <ExternalLink className="h-3 w-3" /> {f.isBn ? 'ম্যাপ দেখুন' : 'View Map'}
                  </a>
                </div>
                <div className="pt-2 border-t border-[#DFCCA8]">
                  <p className="font-bn-serif text-lg font-bold text-[#46291A] text-center mb-2">
                    {f.isBn ? 'উপস্থিতি নিশ্চিত করুন' : 'Confirm Attendance'}
                  </p>
                  <InlineRsvpForm slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} />
                </div>
              </div>
            )}

            <div className="mt-auto pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#D4BF97] bg-[#FFFDF8] px-3 py-1 font-bengali text-xs text-[#4E311E]"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> {f.isBn ? 'আগে' : 'Prev'}
              </button>
              {page < 3 && (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(3, p + 1))}
                  className="inline-flex items-center gap-1 rounded-full bg-[#4E1B16] px-3.5 py-1 font-bengali text-xs text-[#FFF7E8]"
                >
                  {f.isBn ? 'পরে' : 'Next'} <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 3: Bengali Watercolor & Red Silk Thread (আঁচলের সুতো)               */
/* -------------------------------------------------------------------------- */
export function BengaliWatercolorEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const f = useLocalizedFields(props, lang);
  const frameClass = props.compact ? 'h-[560px]' : props.embedded ? 'h-[78vh] min-h-[600px] max-h-[760px]' : 'h-[86vh] min-h-[640px] max-h-[820px]';

  return (
    <div
      className={`relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.8rem] border border-[#E0C8AC] shadow-[0_28px_80px_-20px_rgba(78,24,24,0.38)] ${frameClass}`}
      style={{ background: 'linear-gradient(180deg, #FDF4E7 0%, #F5DFC9 60%, #ECD0BA 100%)' }}
    >
      <SharedLangPill lang={lang} setLang={setLang} />
      <ThreeAtmosphere mode="petals" className="z-10" />

      {/* Slowly Rotating Gold/Crimson Alpona Mandala */}
      <motion.svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 opacity-25 z-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="180" cy="180" r="140" stroke="#9B2D30" strokeWidth="2" fill="none" strokeDasharray="8 6" />
        <circle cx="180" cy="180" r="105" stroke="#C59133" strokeWidth="1.5" fill="none" />
        {[0, 30, 60, 90, 120, 150].map((d) => (
          <ellipse key={d} cx="180" cy="180" rx="120" ry="34" transform={`rotate(${d} 180 180)`} stroke="#9B2D30" strokeWidth="1.2" fill="none" />
        ))}
      </motion.svg>

      {/* Flowing Red Benarasi Silk Thread SVG */}
      <svg viewBox="0 0 420 720" className="pointer-events-none absolute inset-0 h-full w-full z-10" fill="none">
        <motion.path
          d="M-20 120 C120 80 100 280 240 240 C360 210 310 420 440 390"
          stroke="#A12429"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />
        <motion.path
          d="M-20 132 C128 92 108 292 248 252 C368 222 318 432 440 402"
          stroke="#D4A64A"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.6, delay: 0.2 }}
        />
      </svg>

      {!opened ? (
        <div className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-5">
          <span className="rounded-full bg-[#8B1E24]/10 px-4 py-1 font-bengali text-xs font-semibold text-[#8B1E24]">
            {props.theme.headerTitleBn}
          </span>
          <motion.img
            src="/images/cutouts/couple-standing.png"
            alt={f.coupleNames}
            className="h-56 w-auto object-contain drop-shadow-[0_14px_20px_rgba(92,28,28,0.28)]"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <h2 className="font-bn-serif text-3xl font-bold text-[#6B1A1F]">{f.coupleNames}</h2>
          <p className="font-bengali text-xs text-[#6E493A]">{f.dateText} · {f.timeText}</p>
          <SwayingWaxSealTag
            label={f.isBn ? 'আমন্ত্রণ\nদেখুন' : 'View\nInvitation'}
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
          />
        </div>
      ) : (
        <div className="relative z-20 h-full overflow-y-auto px-5 pt-14 pb-8 space-y-4">
          <div className="rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/92 p-5 text-center shadow-lg space-y-2">
            <p className="font-bengali text-[11px] font-semibold text-[#9A282D]">{f.eventTitle}</p>
            <h2 className="font-bn-serif text-3xl font-bold text-[#61171B]">{f.coupleNames}</h2>
            <p className="font-bengali text-xs text-[#6E4B39] leading-relaxed">{f.messageText}</p>
            <p className="font-bengali text-xs font-semibold text-[#8E6222] pt-1">
              {f.dateText} · {f.timeText}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/92 p-4 shadow-md space-y-2.5">
            <p className="font-bn-serif text-lg font-bold text-[#61171B] text-center">
              {f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}
            </p>
            {f.schedule.map((item, i) => (
              <div key={i} className="flex items-center justify-between border-b border-[#EFE0CC] pb-2 last:border-0">
                <div>
                  <p className="font-bengali text-xs font-bold text-[#4E1B16]">{item.title}</p>
                  {item.description && <p className="font-bengali text-[10px] text-[#7A5B47]">{item.description}</p>}
                </div>
                <span className="font-bengali text-[11px] font-semibold text-[#9A6E2B]">{item.time}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/92 p-4 shadow-md space-y-3">
            <div className="text-center">
              <p className="font-bn-serif text-base font-bold text-[#61171B]">{f.venueText}</p>
              <p className="font-bengali text-[11px] text-[#6E503D]">{f.addressText}</p>
            </div>
            <InlineRsvpForm slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} />
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 4: Blush Floral Silk Envelope (ফুলের খাম)                           */
/* -------------------------------------------------------------------------- */
export function BlushFloralEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const f = useLocalizedFields(props, lang);
  const frameClass = props.compact ? 'h-[560px]' : props.embedded ? 'h-[78vh] min-h-[600px] max-h-[760px]' : 'h-[86vh] min-h-[640px] max-h-[820px]';

  return (
    <div
      className={`relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.8rem] border border-[#E5C9C8] shadow-[0_28px_80px_-20px_rgba(98,48,50,0.34)] ${frameClass}`}
      style={{ background: 'linear-gradient(180deg, #F8ECEA 0%, #EFE0DF 55%, #E7D2D1 100%)' }}
    >
      <SharedLangPill lang={lang} setLang={setLang} />
      <DriftingPaperClouds tint="#FFF8F7" />
      <ThreeAtmosphere mode="petals" className="z-10" />
      <SwayingBotanicalFrame tone="blush" className="z-10" />

      {!opened ? (
        <div className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
          <motion.img
            src="/images/cutouts/couple-akd.png"
            alt={f.coupleNames}
            className="w-[82%] max-w-[300px] object-contain drop-shadow-[0_14px_22px_rgba(92,48,48,0.28)]"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="rounded-2xl border border-[#E5C5C3] bg-[#FFFDFB]/92 px-6 py-3.5 shadow-md">
            <p className="font-bengali text-[10px] text-[#9A6062]">{props.theme.headerTitleBn}</p>
            <h2 className="font-bn-serif text-2xl font-bold text-[#612C30]">{f.coupleNames}</h2>
            <p className="font-bengali text-xs text-[#7E5252] mt-0.5">{f.dateText}</p>
          </div>
          <motion.button
            type="button"
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-full bg-gradient-to-r from-[#B87174] to-[#8C454A] px-6 py-2.5 font-bengali text-xs font-semibold text-[#FFF8F6] shadow-lg"
          >
            {f.isBn ? 'ফুলের খাম খুলুন ✨' : 'Open Floral Envelope ✨'}
          </motion.button>
        </div>
      ) : (
        <div className="relative z-20 h-full overflow-y-auto px-5 pt-14 pb-8 space-y-4">
          <div className="rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-5 text-center shadow-lg space-y-2">
            <Sparkles className="mx-auto h-4 w-4 text-[#B87174]" />
            <h2 className="font-bn-serif text-2xl font-bold text-[#5E282C]">{f.coupleNames}</h2>
            <p className="font-bengali text-xs text-[#7C5052] leading-relaxed">{f.messageText}</p>
            <p className="font-bengali text-xs font-semibold text-[#9C575B]">{f.dateText} · {f.timeText}</p>
          </div>
          <div className="rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-4 shadow-md space-y-2">
            {f.schedule.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between border-b border-[#F2DFDD] pb-2 last:border-0">
                <span className="font-bengali text-xs font-bold text-[#5E282C]">{item.title}</span>
                <span className="font-bengali text-[11px] text-[#9C575B]">{item.time}</span>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-4 shadow-md space-y-3">
            <p className="font-bengali text-xs text-center text-[#6A4446]">{f.venueText}</p>
            <InlineRsvpForm slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} />
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 5: Festive Celebration (গাঁদা ফুলের ছোঁয়া / জ্যোৎস্নার রাত / Birthday) */
/* -------------------------------------------------------------------------- */
export function FestiveCelebrationEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const f = useLocalizedFields(props, lang);
  const isHolud = props.theme.slug === 'holud-invitation';
  const frameClass = props.compact ? 'h-[560px]' : props.embedded ? 'h-[78vh] min-h-[600px] max-h-[760px]' : 'h-[86vh] min-h-[640px] max-h-[820px]';

  return (
    <div
      className={`relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(32,20,10,0.48)] ${frameClass}`}
      style={{
        borderColor: isHolud ? '#E6C275' : '#3C4662',
        background: isHolud
          ? 'linear-gradient(180deg, #FFF3CC 0%, #FCE2A2 55%, #F2CA6C 100%)'
          : 'linear-gradient(180deg, #0D1628 0%, #1B2945 58%, #2B2235 100%)',
      }}
    >
      <SharedLangPill lang={lang} setLang={setLang} />
      {isHolud ? (
        <>
          <SwayingMarigoldGarlands className="z-20" />
          <ThreeAtmosphere mode="marigold" className="z-10" />
        </>
      ) : (
        <>
          <FloatingSkyLanterns className="z-10" />
          <SwingingPaperLanterns className="z-10" />
          <ThreeAtmosphere mode="lanterns" className="z-10" />
        </>
      )}

      {!opened ? (
        <div className="relative z-30 flex h-full flex-col items-center justify-end pb-10 px-6 text-center space-y-4">
          <motion.img
            src={isHolud ? '/images/cutouts/bride-mehendi.png' : '/images/cutouts/couple-loveseat.png'}
            alt={f.coupleNames}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/cutouts/couple-standing.png';
            }}
            className="w-[82%] max-w-[300px] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.34)]"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="space-y-1">
            <p className={`font-bengali text-xs font-semibold ${isHolud ? 'text-[#8C520C]' : 'text-[#F0CF7F]'}`}>
              {props.theme.headerTitleBn}
            </p>
            <h2 className={`font-bn-serif text-3xl font-bold ${isHolud ? 'text-[#5A2F06]' : 'text-[#FFF5DE]'}`}>
              {f.coupleNames}
            </h2>
            <p className={`font-bengali text-xs ${isHolud ? 'text-[#6D410E]' : 'text-[#E5D7B8]'}`}>
              {f.dateText} · {f.timeText}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
            className={`rounded-full px-6 py-2.5 font-bengali text-xs font-bold shadow-lg transition-transform hover:scale-105 ${
              isHolud
                ? 'bg-[#9E3D0B] text-[#FFF8E6]'
                : 'bg-gradient-to-r from-[#D8B454] to-[#B68D34] text-[#281B0B]'
            }`}
          >
            {f.isBn ? 'উৎসবে যোগ দিন ✨' : 'Enter Celebration ✨'}
          </button>
        </div>
      ) : (
        <div className="relative z-30 h-full overflow-y-auto px-5 pt-20 pb-8 space-y-4">
          <div
            className={`rounded-2xl p-5 text-center border shadow-xl space-y-2 backdrop-blur-sm ${
              isHolud
                ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]'
                : 'bg-[#141F36]/80 border-[#D8B465]/40 text-[#FFF5DD]'
            }`}
          >
            <p className="font-bengali text-xs font-semibold opacity-80">{f.eventTitle}</p>
            <h2 className="font-bn-serif text-2xl font-bold">{f.coupleNames}</h2>
            <p className="font-bengali text-xs leading-relaxed opacity-90">{f.messageText}</p>
          </div>

          <div
            className={`rounded-2xl p-4 border shadow-lg space-y-2 backdrop-blur-sm ${
              isHolud
                ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]'
                : 'bg-[#141F36]/80 border-[#D8B465]/40 text-[#FFF5DD]'
            }`}
          >
            {f.schedule.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between border-b border-current/15 pb-2 last:border-0">
                <span className="font-bengali text-xs font-bold">{item.title}</span>
                <span className="font-bengali text-[11px] opacity-85">{item.time}</span>
              </div>
            ))}
          </div>

          <div
            className={`rounded-2xl p-4 border shadow-lg space-y-3 backdrop-blur-sm ${
              isHolud
                ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]'
                : 'bg-[#141F36]/80 border-[#D8B465]/40 text-[#FFF5DD]'
            }`}
          >
            <p className="font-bengali text-xs text-center">{f.venueText}</p>
            <InlineRsvpForm slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} dark={!isHolud} />
          </div>
        </div>
      )}
    </div>
  );
}
