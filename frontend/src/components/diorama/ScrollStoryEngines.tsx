'use client';

import * as React from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Volume2,
  Coffee,
  Headphones,
  Camera,
  Star,
  Heart,
  X,
  ArrowUp,
} from 'lucide-react';
import { getCultureAssets } from './cultureAssets';
import {
  splitCoupleNames,
  useIsolateScrollContainer,
} from './StorytellingHelpers';
import { downloadEventIcs } from '@/lib/calendar';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { toBengaliDigits } from '@/lib/utils';
import type { DioramaInvitationProps } from './KagojerGhorDiorama';
import type { AttendanceStatus } from '@/types';

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                             */
/* -------------------------------------------------------------------------- */
function frameClass(props: DioramaInvitationProps) {
  if (props.fullScreenMobile) {
    return 'w-full max-w-none h-[100dvh] rounded-none border-0 shadow-none sm:max-w-[430px] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px] sm:rounded-[1.8rem] sm:border sm:shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  if (props.compact) {
    return 'w-full max-w-[420px] h-[560px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  if (props.embedded) {
    return 'w-full max-w-[420px] h-[74vh] min-h-[540px] max-h-[700px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.42)]';
  }
  return 'w-full max-w-[420px] h-[86vh] min-h-[640px] max-h-[820px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
}

function useBareCountdown(eventDate?: string | null, eventTime?: string | null) {
  const [left, setLeft] = React.useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  React.useEffect(() => {
    const safeDate =
      eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate.trim())
        ? eventDate.trim()
        : '2026-12-18';
    const safeTime =
      eventTime && /^\d{2}:\d{2}/.test(eventTime.trim())
        ? eventTime.trim().slice(0, 5)
        : '18:30';
    const target = new Date(`${safeDate}T${safeTime}:00`).getTime();
    const tick = () => {
      if (Number.isNaN(target)) return;
      const diff = Math.max(0, target - Date.now());
      setLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [eventDate, eventTime]);
  return left;
}

function useStoryData(props: DioramaInvitationProps, lang: 'bn' | 'en') {
  const isBn = lang === 'bn';
  const culture = getCultureAssets(props.design.cultureTheme);
  const cultureTheme = props.design.cultureTheme || 'muslim';
  const loc = isBn ? props.content.bn : props.content.en;
  const coupleNames =
    loc.coupleNames?.trim() || (isBn ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya');
  const [partnerA, partnerB] = splitCoupleNames(coupleNames, isBn);
  const sealText = props.design.sealText?.trim() || (isBn ? 'আ সু' : 'A S');
  const eventTitle =
    loc.eventTitle?.trim() ||
    (isBn ? culture.ceremonyTitleBn : culture.ceremonyTitleEn);
  const dateText =
    loc.dateLabel?.trim() ||
    props.eventDate ||
    (isBn ? '১৮ ডিসেম্বর ২০২৬' : '18 December 2026');
  const timeText =
    loc.timeLabel?.trim() || props.eventTime || (isBn ? 'সন্ধ্যা ৬:৩০' : '6:30 PM');
  const venueText =
    loc.venueName?.trim() ||
    (isBn ? 'দ্য আইভরি প্যাভিলিয়ন, গুলশান' : 'The Ivory Pavilion, Gulshan');
  const addressText =
    loc.venueAddress?.trim() ||
    (isBn ? 'রোড ৪২, গুলশান-২, ঢাকা ১২১২' : 'Road 42, Gulshan-2, Dhaka 1212');
  const messageText =
    loc.message?.trim() ||
    (isBn
      ? 'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।'
      : 'Your presence and heartfelt blessings are all we wish for as we begin our new chapter.');
  const mapUrl =
    props.content.googleMapsUrl?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueText} ${addressText}`)}`;
  const showPhotos =
    props.design.showGallery !== false && (props.media?.length || 0) > 0;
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
            { title: 'মেহেদি ও হলুদ', time: 'বিকেল ৪:৩০', description: 'কনের বাড়ির প্রাঙ্গণ' },
            { title: culture.ceremonyTitleBn, time: 'রাত ৭:৩০', description: venueText },
            { title: culture.receptionTitleBn, time: 'দুপুর ১:৩০', description: venueText },
          ]
        : [
            { title: 'Mehendi & Holud', time: '4:30 PM', description: 'Family Courtyard' },
            { title: culture.ceremonyTitleEn, time: '7:30 PM', description: venueText },
            { title: culture.receptionTitleEn, time: '1:30 PM', description: venueText },
          ];
  return {
    isBn,
    culture,
    cultureTheme,
    coupleNames,
    partnerA,
    partnerB,
    sealText,
    eventTitle,
    dateText,
    timeText,
    venueText,
    addressText,
    messageText,
    mapUrl,
    showPhotos,
    schedule,
  };
}

function BareCountdown({
  eventDate,
  eventTime,
  isBn,
  numColor = '#7A1F24',
  lineColor = '#C89B90',
  labelColor = '#6B483D',
}: {
  eventDate?: string | null;
  eventTime?: string | null;
  isBn: boolean;
  numColor?: string;
  lineColor?: string;
  labelColor?: string;
}) {
  const left = useBareCountdown(eventDate, eventTime);
  const units = [
    { val: left.days, bn: 'দিন', en: 'Days' },
    { val: left.hours, bn: 'ঘণ্টা', en: 'Hrs' },
    { val: left.minutes, bn: 'মিনিট', en: 'Min' },
    { val: left.seconds, bn: 'সেকেন্ড', en: 'Sec' },
  ];
  return (
    <div className="grid grid-cols-4 gap-3 w-full max-w-[270px] mx-auto">
      {units.map((u) => {
        const s = String(u.val).padStart(2, '0');
        return (
          <div key={u.en} className="text-center">
            <p
              className="font-bn-serif text-3xl font-bold leading-none tabular-nums"
              style={{ color: numColor }}
            >
              {isBn ? toBengaliDigits(s) : s}
            </p>
            <div className="mx-auto mt-1.5 h-px w-10" style={{ backgroundColor: lineColor }} />
            <p className="mt-1 font-bengali text-[10px] font-medium" style={{ color: labelColor }}>
              {isBn ? u.bn : u.en}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function MinimalStationeryButtons({
  mapUrl,
  title,
  venue,
  address,
  eventDate,
  eventTime,
  isBn,
  borderColor = '#C6B09A',
  textColor = '#5E241E',
}: {
  mapUrl: string;
  title: string;
  venue: string;
  address?: string;
  eventDate?: string | null;
  eventTime?: string | null;
  isBn: boolean;
  borderColor?: string;
  textColor?: string;
}) {
  const toast = useToast();
  const saveCal = () => {
    downloadEventIcs({
      title,
      description: `${title} — ${venue}`,
      location: address ? `${venue}, ${address}` : venue,
      eventDate,
      eventTime,
    });
    toast.success(
      isBn ? 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে!' : 'Calendar invite (.ics) downloaded!'
    );
  };
  return (
    <div className="flex items-center justify-center gap-2.5 flex-wrap">
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 border bg-[#FFFDF8]/70 px-3 py-1.5 font-bengali text-[10.5px] font-semibold transition-colors hover:bg-[#FFFDF8]"
        style={{ borderColor, color: textColor }}
      >
        <MapPin className="h-3 w-3" />
        <span>{isBn ? 'ম্যাপ দেখুন' : 'View Map'}</span>
      </a>
      <button
        type="button"
        onClick={saveCal}
        className="inline-flex items-center gap-1 border bg-[#FFFDF8]/70 px-3 py-1.5 font-bengali text-[10.5px] font-semibold transition-colors hover:bg-[#FFFDF8]"
        style={{ borderColor, color: textColor }}
      >
        <CalendarPlus className="h-3 w-3" />
        <span>{isBn ? 'ক্যালেন্ডারে রাখুন' : 'Add to Calendar'}</span>
      </button>
    </div>
  );
}

/* ========================================================================== */
/*  ENGINE 1 (vid1): আঁচলের সুতো — Continuous Vertical Red-Thread Scroll        */
/* ========================================================================== */
export function AacholerShutoScrollEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const f = useStoryData(props, lang);
  const toast = useToast();
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  useIsolateScrollContainer(scrollRef, true);

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const threadLength = useTransform(scrollYProgress, [0, 0.98], [0.06, 1]);

  // RSVP state
  const [choice, setChoice] = React.useState<AttendanceStatus>('attending');
  const [guestName, setGuestName] = React.useState('');
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) return;
    if (props.isPreviewMode || !props.slug) {
      setDone(true);
      toast.success(f.isBn ? 'আপনার RSVP সংরক্ষিত হয়েছে!' : 'Preview RSVP saved!');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(props.slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: guestName.trim(),
          attendanceStatus: choice,
          guestCount: choice === 'not_attending' ? 0 : 1,
          message: note.trim() || undefined,
          website: '',
        },
        skipAuthCsrf: true,
      });
      setDone(true);
      toast.success(f.isBn ? 'ধন্যবাদ! আপনার উত্তর পৌঁছে গেছে।' : 'Thank you! RSVP saved.');
    } catch (err) {
      toast.error(f.isBn ? 'ব্যর্থ হয়েছে' : 'Error', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const ceremonyQuote = f.isBn
    ? f.cultureTheme === 'muslim'
      ? 'একটা সই, তিনটে কবুল আর আপনাদের দোয়া'
      : f.cultureTheme === 'hindu'
        ? 'সাত পাকের প্রতিজ্ঞা আর গুরুজনদের আশীর্বাদ'
        : f.cultureTheme === 'christian'
          ? 'ভালোবাসা ও বিশ্বাসের পবিত্র প্রতিজ্ঞা'
          : 'ভালোবাসা ও বন্ধুত্বের নতুন অধ্যায়ের সূচনা'
    : 'One signature, sacred vows & your heartfelt prayers';

  return (
    <div
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#DFCCB5] ivory-cotton-paper ${frameClass(props)}`}
    >
      {/* Minimal floating top-right language pill (matches vid1) */}
      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/92 border border-[#DEC9B3] p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}
          >
            বাং
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Floating bottom-right audio unlock icon (matches vid1) */}
      {props.onAudioUnlock && (
        <button
          type="button"
          onClick={props.onAudioUnlock}
          aria-label="Play music"
          className="absolute bottom-3.5 right-3.5 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-[#DEC9B3] bg-[#FFFDF8]/92 text-[#6B2327] shadow-sm hover:scale-105 transition-transform"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Continuous vertical scroll canvas */}
      <div
        ref={scrollRef}
        className="relative h-full w-full overflow-y-auto overscroll-contain scrollbar-none ivory-cotton-paper"
        onScroll={() => props.onAudioUnlock?.()}
      >
        <div className="relative w-full pb-12">
          {/* ONE continuous scroll-linked crimson silk thread weaving through all 10 chapters */}
          <svg
            viewBox="0 0 400 3200"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full z-0"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M200 110 C215 260 60 320 120 470 C190 620 340 600 280 790 C220 960 40 960 80 1150 C120 1320 350 1300 300 1480 C240 1640 70 1660 110 1850 C150 2020 350 2020 290 2200 C230 2380 50 2420 120 2580 C190 2740 310 2760 200 2960 L200 3160"
              stroke="#9A252A"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.7"
              style={{ pathLength: threadLength }}
            />
          </svg>

          {/* 1. Stitched V-flap envelope header ("আমরা বিয়ে করছি!") */}
          <section className="relative z-10 min-h-[540px] flex flex-col items-center justify-center px-6 pt-10 pb-8 text-center overflow-hidden">
            {/* Soft blush-mauve V-shaped stitched flap geometry (matches vid1 05.3s) */}
            <svg viewBox="0 0 400 250" className="pointer-events-none absolute inset-x-0 top-0 w-full h-56" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 H400 V150 L200 240 L0 150 Z" fill="#EFE4D7" />
              <path d="M0 150 L200 240 L400 150" stroke="#BA8D90" strokeWidth="10" fill="none" opacity="0.5" />
              <path d="M0 144 L200 234 L400 144" stroke="#9A252A" strokeWidth="1.2" strokeDasharray="5 5" fill="none" opacity="0.6" />
              <path d="M180 18 C200 68 205 68 220 18" stroke="#9A252A" strokeWidth="5" fill="none" opacity="0.65" />
            </svg>

            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="relative z-10 h-52 w-auto object-contain drop-shadow-md mt-8"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative z-10 -mt-1 space-y-1.5">
              <h2 className="font-bn-serif text-3xl font-bold text-[#6E1F23] tracking-tight">
                {f.isBn ? 'আমরা বিয়ে করছি!' : "We're Getting Married!"}
              </h2>
              <p className="font-bn-serif text-lg font-semibold text-[#4E231D]">
                {f.coupleNames}
              </p>
              <p className="font-bengali text-xs text-[#7D5748]">{f.dateText}</p>
              <p className="pt-4 font-bengali text-[10px] tracking-[0.2em] uppercase text-[#9A6E62]">
                {f.isBn ? 'নিচে স্ক্রল করে গল্প পড়ুন ↓' : 'Scroll to read our story ↓'}
              </p>
            </div>
          </section>

          {/* 2. Two Families Portrait ("দুই পরিবারের পক্ষ থেকে") */}
          <section className="relative z-10 px-6 py-14 text-center space-y-3">
            <img
              src={f.culture.seated}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt={f.coupleNames}
              className="mx-auto h-48 w-auto object-contain drop-shadow"
            />
            <p className="font-bengali text-[11px] font-semibold text-[#8C5B4D]">
              {f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}
            </p>
            <h3 className="font-bn-serif text-2xl font-bold text-[#5E1A1E]">
              {f.isBn ? 'দুই পরিবারের পক্ষ থেকে' : 'With Love from Both Families'}
            </h3>
            <p className="font-bengali text-xs text-[#61443A] leading-relaxed max-w-[270px] mx-auto">
              {f.messageText}
            </p>
            <p className="font-bn-serif text-xl font-bold text-[#7A1F24] pt-1">
              {f.coupleNames}
            </p>
          </section>

          {/* 3. Ornate Floral Double-Border Frame + Full-Width ECG Heartbeat Pulse */}
          <section className="relative z-10 px-6 py-10 text-center space-y-6">
            <div className="mx-auto max-w-[290px] border border-[#C6A29A] p-1.5 bg-[#FFFDF8]/60">
              <div className="border border-[#DFC4BC] px-5 py-6 space-y-1.5">
                <p className="font-bengali text-xs font-medium text-[#5A342B] leading-relaxed">
                  {f.isBn
                    ? 'এদের নতুন জীবনের শুরুতে আপনাকে পাশে চাই। আপনার দোয়া ছাড়া আমাদের আয়োজন পূর্ণ হবে না।'
                    : 'We wish to have you beside us as our new journey begins. Your blessings make our day complete.'}
                </p>
              </div>
            </div>

            {/* ECG Heartbeat Line */}
            <svg viewBox="0 0 380 80" className="w-full h-16 overflow-visible" fill="none" aria-hidden="true">
              <motion.path
                d="M0 44 H115 L130 22 L144 68 L162 12 L180 66 L196 44 H212 C222 26 242 26 242 44 C242 26 262 26 272 44 H380"
                stroke="#9A252A"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
              />
            </svg>

            <img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="mx-auto h-44 w-auto object-contain"
            />
          </section>

          {/* 4. Minimal Letterpress Countdown ("আর তর সইছে না") & "কবে, কোথায়" */}
          <section className="relative z-10 px-6 py-14 text-center space-y-5">
            <BareCountdown
              eventDate={props.eventDate}
              eventTime={props.eventTime}
              isBn={f.isBn}
            />
            <p className="font-bengali text-xs text-[#7E4F44]">
              {f.isBn ? 'আর তর সইছে না...' : 'Counting every heartbeat...'}
            </p>
            <div className="pt-4 space-y-1">
              <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
                {f.isBn ? 'কবে, কোথায়' : 'When & Where'}
              </h3>
              <p className="font-bengali text-xs text-[#6B4A3E]">
                {f.isBn ? 'দেখুন এই আয়োজনের বিস্তারিত' : 'Follow the red thread for each celebration'}
              </p>
            </div>
          </section>

          {/* 5. Mehendi & Holud Chapter */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <div className="space-y-0.5">
              <p className="font-bengali text-xs font-bold text-[#6E1F23]">{f.schedule[0]?.time}</p>
              <p className="font-bengali text-[11px] text-[#7D5748]">{f.schedule[0]?.description}</p>
            </div>
            <MinimalStationeryButtons
              mapUrl={f.mapUrl}
              title={`${f.coupleNames} — ${f.schedule[0]?.title || 'Mehendi'}`}
              venue={f.venueText}
              address={f.addressText}
              eventDate={props.eventDate}
              eventTime={props.eventTime}
              isBn={f.isBn}
            />
            <img
              src={f.culture.mehendi}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt="Mehendi"
              className="mx-auto h-48 w-auto object-contain drop-shadow"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#7A3F16]">
              {f.schedule[0]?.title || (f.isBn ? 'মেহেদি' : 'Mehendi')}
            </h3>
            <p className="font-bengali text-xs text-[#6A4A36] max-w-[260px] mx-auto">
              {f.isBn
                ? 'এই দুটো হাত আজ শুধু লাল নয়, নতুন স্বপ্নে আঁকা।'
                : 'Decorated in henna, warmth, and the melody of laughter.'}
            </p>
          </section>

          {/* 6. Akd / Main Ceremony Chapter */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <img
              src="/images/props/palace-gate-arch.png"
              alt="Ceremony Arch"
              className="mx-auto h-44 w-auto object-contain drop-shadow"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.eventTitle}
            </h3>
            <p className="font-bengali text-xs italic text-[#7A4236] max-w-[260px] mx-auto">
              {ceremonyQuote}
            </p>
            <p className="font-bengali text-xs font-bold text-[#5A2D24]">
              {f.dateText} · {f.timeText}
            </p>
            <p className="font-bengali text-[11px] text-[#7D5748]">{f.venueText}</p>
            <MinimalStationeryButtons
              mapUrl={f.mapUrl}
              title={`${f.coupleNames} — ${f.eventTitle}`}
              venue={f.venueText}
              address={f.addressText}
              eventDate={props.eventDate}
              eventTime={props.eventTime}
              isBn={f.isBn}
            />
          </section>

          {/* 7. Boubhat / Reception Feast Chapter */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <img
              src="/images/props/palki-palanquin.png"
              alt="Boubhat Palanquin"
              className="mx-auto w-[84%] max-w-[290px] object-contain drop-shadow"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'বউভাত' : f.culture.receptionTitleEn}
            </h3>
            <p className="font-bengali text-xs text-[#6B4A3D] max-w-[260px] mx-auto">
              {f.isBn
                ? 'পেট ভরে খেয়ে আসবেন, না বললেও প্লেট ভরবে!'
                : 'Come with a full heart and empty appetite — hospitality awaits!'}
            </p>
            <p className="font-bengali text-xs font-semibold text-[#5A2D24]">
              {f.dateText} · {f.venueText}
            </p>
            <MinimalStationeryButtons
              mapUrl={f.mapUrl}
              title={`${f.coupleNames} — Reception`}
              venue={f.venueText}
              address={f.addressText}
              eventDate={props.eventDate}
              eventTime={props.eventTime}
              isBn={f.isBn}
            />
          </section>

          {/* 8. "কিছু মুহূর্ত" — Golden Double Frame (Optional Gallery) */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <p className="font-bengali text-[11px] italic text-[#8C5B4D]">
              {f.isBn ? 'যা শেষ হয়ে গেছে ভেবেছেন? গল্পটা সবে শুরু...' : 'Thought it was over? Our story has only begun...'}
            </p>
            <div className="mx-auto w-[230px] border-[3px] border-[#C79B45] p-1.5 bg-[#FFFDF8] shadow-lg">
              <div className="border border-[#E5C989] p-2">
                <img
                  src={f.showPhotos ? props.media![0].url : f.culture.standing}
                  alt={f.coupleNames}
                  className={
                    f.showPhotos
                      ? 'h-52 w-full object-cover'
                      : 'mx-auto h-52 w-auto object-contain'
                  }
                />
              </div>
            </div>
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'কিছু মুহূর্ত' : 'Cherished Moments'}
            </h3>
            {f.showPhotos && (props.media?.length || 0) > 1 && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                {props.media!.slice(1, 5).map((m) => (
                  <img
                    key={m.id}
                    src={m.url}
                    alt=""
                    className="h-24 w-full object-cover border-2 border-white shadow-sm"
                  />
                ))}
              </div>
            )}
          </section>

          {/* 9. Red Pillar Postbox & Minimal Paper RSVP ("আপনি কি আসছেন?") */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <img
              src="/images/cutouts/postbox.png"
              alt="Red Postbox"
              className="mx-auto h-44 w-auto object-contain drop-shadow-lg"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}
            </h3>
            <p className="font-bengali text-[11px] text-[#7A5448]">
              {f.isBn ? 'চিঠিটি রেখে যান, আমরা পেয়ে যাবো' : 'Leave us a note & confirm your seat'}
            </p>

            {done ? (
              <div className="py-5 space-y-2 border-y border-[#DEC9B3]">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#46724D]" />
                <p className="font-bn-serif text-lg font-bold text-[#2E4D33]">
                  {f.isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}
                </p>
              </div>
            ) : (
              <form onSubmit={submitRsvp} className="max-w-[270px] mx-auto space-y-3 text-left pt-2">
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={f.isBn ? 'আপনার নাম *' : 'Your Name *'}
                  className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs text-[#4A251D] placeholder:text-[#9C786C] focus:outline-none focus:border-[#7A1F24]"
                />
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={f.isBn ? 'ছোট্ট শুভকামনা (ঐচ্ছিক)' : 'Short wish (optional)'}
                  className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs text-[#4A251D] placeholder:text-[#9C786C] focus:outline-none focus:border-[#7A1F24]"
                />
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {([
                    { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes, Attending' },
                    { id: 'not_attending' as AttendanceStatus, bn: 'পারছি না', en: "Can't Make It" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setChoice(opt.id)}
                      className={`border py-2 font-bengali text-[11px] font-semibold transition-colors ${
                        choice === opt.id
                          ? 'bg-[#6E1F23] border-[#6E1F23] text-[#FFF8EE]'
                          : 'bg-[#FFFDF8]/80 border-[#C6B09A] text-[#5E2A22]'
                      }`}
                    >
                      {f.isBn ? opt.bn : opt.en}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-[#6E1F23] py-2.5 font-bengali text-xs font-bold text-[#FFF8EE] hover:bg-[#541418] flex items-center justify-center gap-1.5"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {f.isBn ? 'জানিয়ে দিন' : 'Send RSVP'}
                </button>
              </form>
            )}
          </section>

          {/* 10. Joyful Farewell ("দেখা হবে!") */}
          <section className="relative z-10 px-6 pt-10 pb-8 text-center space-y-3">
            <img
              src="/images/props/palki-palanquin.png"
              alt="Farewell"
              className="mx-auto w-[72%] max-w-[250px] object-contain"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'দেখা হবে!' : 'See You There!'}
            </h3>
            <p className="font-bengali text-xs text-[#7D5748]">
              {f.isBn ? 'ভালোবাসা নেবেন' : 'With all our love'}
            </p>
            <p className="font-bn-serif text-lg font-bold text-[#5E1A1E]">
              {f.coupleNames}
            </p>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="mt-2 inline-flex items-center gap-1 font-bengali text-[10.5px] font-semibold text-[#7A1F24] underline underline-offset-4"
            >
              <ArrowUp className="h-3 w-3" />
              {f.isBn ? 'শুরুতে ফিরে যান' : 'Back to top'}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/*  ENGINE 2 (vid2): পুরান ঢাকার গলি — Continuous Horizontal Street Panorama   */
/* ========================================================================== */
function OldDhakaFacadeChrome({ wallColor }: { wallColor: string }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ backgroundColor: wallColor }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 paper-grain opacity-75" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-[#6A4328]/20" />

      {/* Top continuous swaying marigold garland */}
      <svg viewBox="0 0 420 56" className="absolute inset-x-0 top-0 w-full h-14 z-10" preserveAspectRatio="none" fill="none">
        <path d="M0 10 Q105 46 210 10 T420 10" stroke="#D97B1C" strokeWidth="6" strokeDasharray="7 4" />
        <path d="M0 14 Q105 50 210 14 T420 14" stroke="#F4B629" strokeWidth="4" strokeDasharray="5 5" />
        <path d="M210 10 V32" stroke="#D97B1C" strokeWidth="3" strokeDasharray="4 3" />
      </svg>

      {/* Cornice ledge */}
      <div className="absolute inset-x-0 top-[14%] h-3 bg-[#E9DAC2]/75 border-y border-[#8E6A44]/25" />

      {/* Row of 3 arched wooden louvered shutters matching vid2 */}
      <div className="absolute inset-x-5 top-[18%] flex justify-between gap-4 opacity-90">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 80 120" className="w-[26%] max-w-[82px] h-auto drop-shadow-sm">
            <path d="M8 118 V44 A32 32 0 0 1 72 44 V118 Z" fill="#C69D72" stroke="#855C37" strokeWidth="2.5" />
            <path d="M14 114 V46 A26 26 0 0 1 66 46 V114 Z" fill="#5D3A21" />
            <path d="M16 44 A24 24 0 0 1 64 44 Z" fill="#A87849" />
            <line x1="40" y1="20" x2="40" y2="114" stroke="#3D2412" strokeWidth="2" />
            {[50, 60, 70, 80, 90, 100].map((y) => (
              <line key={y} x1="18" y1={y} x2="62" y2={y} stroke="#8B6138" strokeWidth="2.2" />
            ))}
            <rect x="4" y="114" width="72" height="5" fill="#9E744B" />
          </svg>
        ))}
      </div>

      {/* Bottom brick-curb cobblestone street */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 border-t-4 border-[#9C724E]"
        style={{
          backgroundColor: '#CCA984',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(105,68,38,0.18) 0 2px, transparent 2px 26px), repeating-linear-gradient(0deg, rgba(255,244,225,0.22) 0 1px, transparent 1px 13px)',
        }}
      />
    </div>
  );
}

function CyclingCoupleForeground({ standingSrc }: { standingSrc: string }) {
  return (
    <div
      className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
      aria-hidden="true"
    >
      <motion.div
        animate={{ y: [0, -2.5, 0] }}
        transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
        className="flex flex-col items-center"
      >
        <img
          src={standingSrc}
          alt=""
          className="h-24 w-auto object-contain -mb-8 drop-shadow-md"
        />
        <svg viewBox="0 0 150 56" className="w-36 h-14 drop-shadow-md" fill="none">
          {/* Rear spinning wheel */}
          <motion.g
            style={{ transformOrigin: '32px 34px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="32" cy="34" r="18" stroke="#4B2E1E" strokeWidth="3.2" />
            <circle cx="32" cy="34" r="3" fill="#4B2E1E" />
            <line x1="32" y1="16" x2="32" y2="52" stroke="#6E4A32" strokeWidth="1.2" />
            <line x1="14" y1="34" x2="50" y2="34" stroke="#6E4A32" strokeWidth="1.2" />
          </motion.g>
          {/* Front spinning wheel */}
          <motion.g
            style={{ transformOrigin: '116px 34px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="116" cy="34" r="18" stroke="#4B2E1E" strokeWidth="3.2" />
            <circle cx="116" cy="34" r="3" fill="#4B2E1E" />
            <line x1="116" y1="16" x2="116" y2="52" stroke="#6E4A32" strokeWidth="1.2" />
            <line x1="98" y1="34" x2="134" y2="34" stroke="#6E4A32" strokeWidth="1.2" />
          </motion.g>
          {/* Vintage bicycle frame */}
          <path d="M32 34 L62 34 L94 16 L116 34 M62 34 L54 14 M94 16 L100 8 H110" stroke="#7A2424" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 14 H62" stroke="#3B2316" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </motion.div>
    </div>
  );
}

export function OldDhakaPanoramaEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const [sheet, setSheet] = React.useState<'none' | 'wish' | 'rsvp'>('none');
  const [name, setName] = React.useState('');
  const [wish, setWish] = React.useState('');
  const [choice, setChoice] = React.useState<AttendanceStatus>('attending');
  const [busy, setBusy] = React.useState(false);

  const f = useStoryData(props, lang);
  const toast = useToast();
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  useIsolateScrollContainer(scrollRef, true);

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const panX = useTransform(scrollYProgress, [0, 1], ['0%', '-87.5%']);
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['4%', '100%']);

  const submitSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (props.isPreviewMode || !props.slug) {
      toast.success(
        sheet === 'wish'
          ? f.isBn ? 'আপনার চিঠি লাল ডাকবাক্সে জমা হয়েছে!' : 'Blessing saved!'
          : f.isBn ? 'RSVP নিশ্চিত হয়েছে!' : 'Preview RSVP confirmed!'
      );
      setSheet('none');
      setWish('');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(props.slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: name.trim(),
          attendanceStatus: sheet === 'wish' ? 'maybe' : choice,
          guestCount: sheet === 'wish' || choice === 'not_attending' ? 0 : 1,
          message: wish.trim() || undefined,
          website: '',
        },
        skipAuthCsrf: true,
      });
      toast.success(f.isBn ? 'সফলভাবে সংরক্ষিত হয়েছে!' : 'Saved successfully!');
      setSheet('none');
      setWish('');
    } catch (err) {
      toast.error(f.isBn ? 'ব্যর্থ হয়েছে' : 'Error', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#D6B990] bg-[#EDD7B8] ${frameClass(props)}`}
    >
      {/* Minimal top-right language toggle */}
      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/95 border border-[#DEC9B3] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>EN</button>
        </div>
      </div>

      {/* Entry Gate (Sunlit perspective Old Dhaka alley, matches vid2 12.7s) */}
      {!opened ? (
        <div ref={scrollRef} className="relative h-full w-full overflow-hidden">
          <img
            src="/images/storybook/scene-bengal-village.jpg"
            alt="Old Dhaka Alley"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ filter: 'sepia(0.32) saturate(1.22) brightness(1.03)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FCE6C2]/55 via-transparent to-[#5B3118]/55" />
          <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 text-center space-y-4">
            <img src="/images/props/palace-gate-arch.png" alt="Gate" className="h-44 w-auto object-contain drop-shadow-xl" />
            <div className="space-y-1 drop-shadow">
              <p className="font-bengali text-xs font-bold text-[#FFF7E4] tracking-wider">
                {f.isBn ? 'পুরান ঢাকার গলি' : 'Old Dhaka Lane'}
              </p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#FFF9EE]">
                {f.coupleNames}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                props.onAudioUnlock?.();
                setOpened(true);
              }}
              className="rounded-full bg-[#7A1E24] px-6 py-2.5 font-bengali text-xs font-bold text-[#FFF7E8] shadow-xl hover:bg-[#5E161B] transition-colors"
            >
              {f.isBn ? 'গলিতে প্রবেশ করুন →' : 'Enter the Lane →'}
            </button>
          </div>
        </div>
      ) : (
        /* Scroll-driven Horizontal 8-Wall Panorama */
        <div
          ref={scrollRef}
          className="relative h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
        >
          <div className="relative h-[4400px] w-full">
            <div
              className={`sticky top-0 w-full overflow-hidden ${
                props.fullScreenMobile
                  ? 'h-[100dvh] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px]'
                  : props.compact
                    ? 'h-[560px]'
                    : props.embedded
                      ? 'h-[74vh] min-h-[540px] max-h-[700px]'
                      : 'h-[86vh] min-h-[640px] max-h-[820px]'
              }`}
            >
              <motion.div style={{ x: panX }} className="flex h-full w-[800%]">
                {/* Wall 1: Cream Plaster Calligraphy */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#EFE0C8" />
                  <div className="relative z-10 mt-16 space-y-1">
                    <h2 className="font-bn-serif text-4xl font-bold text-[#7A2018] leading-tight">
                      {f.partnerA}
                    </h2>
                    <p className="font-display text-2xl italic text-[#9E4234]">&amp;</p>
                    <h2 className="font-bn-serif text-4xl font-bold text-[#7A2018] leading-tight">
                      {f.partnerB}
                    </h2>
                    <p className="pt-2 font-bengali text-xs font-semibold text-[#5E3A24]">
                      {f.dateText}
                    </p>
                    <p className="pt-3 font-bengali text-[10px] tracking-wider text-[#8C5B38]">
                      {f.isBn ? 'স্ক্রল করে গলি ঘুরে আসুন ↓' : 'Scroll down to ride along ↓'}
                    </p>
                  </div>
                </div>

                {/* Wall 2: Olive-Sage "আমাদের গল্প" */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#D6DDBB" />
                  <div className="relative z-10 mt-16 max-w-[280px] space-y-2.5">
                    <h3 className="font-bn-serif text-3xl font-bold text-[#4A2F1C]">
                      {f.isBn ? 'আমাদের গল্প' : 'Our Story'}
                    </h3>
                    <div className="border-4 border-[#6B4B2E] bg-[#FBF4E4] p-2 shadow-md">
                      <img src={f.culture.seated} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} alt="" className="h-28 w-auto mx-auto object-contain" />
                    </div>
                    <p className="font-bengali text-xs text-[#3C3F2C] leading-relaxed">
                      {f.messageText}
                    </p>
                  </div>
                </div>

                {/* Wall 3: Dusty Terracotta Street Poster ("গায়ে হলুদ") */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#E7B0A2" />
                  <div className="relative z-10 mt-14 w-[86%] max-w-[270px] bg-[#F9EAD0] border-2 border-[#A63A24] px-5 py-6 shadow-xl space-y-1.5">
                    <p className="font-bengali text-[10px] font-bold tracking-[0.2em] text-[#9E321C]">
                      {f.isBn ? 'দেয়াল পোস্টার' : 'STREET POSTER'}
                    </p>
                    <h3 className="font-bn-serif text-3xl font-bold text-[#7A1F18]">
                      {f.schedule[0]?.title || (f.isBn ? 'গায়ে হলুদ' : 'Gaye Holud')}
                    </h3>
                    <p className="font-bengali text-xs font-bold text-[#9C5214]">{f.schedule[0]?.time}</p>
                    <p className="font-bengali text-[11px] text-[#5E381A]">{f.schedule[0]?.description}</p>
                  </div>
                </div>

                {/* Wall 4: Golden-Ochre Balcony & Hanging Wooden Signboard ("আকদ") */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-5 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#E5C68C" />
                  <div className="relative z-10 mt-10 w-full flex flex-col items-center">
                    {/* Wrought-iron balcony rail */}
                    <div className="w-[92%] h-7 border-y-2 border-[#3E2A1E] bg-[repeating-linear-gradient(90deg,transparent_0_14px,#3E2A1E_14px_16px)] opacity-75" />
                    <div className="flex gap-20">
                      <div className="h-6 w-[2px] bg-[#3E2A1E]" />
                      <div className="h-6 w-[2px] bg-[#3E2A1E]" />
                    </div>
                    <div className="-rotate-1 bg-[#B6884E] border-2 border-[#5C3A1E] px-5 py-4 shadow-xl text-[#FFF7E6] space-y-1.5 w-[88%]">
                      <h3 className="font-bn-serif text-2xl font-bold">{f.eventTitle}</h3>
                      <p className="font-bengali text-[11px]">{f.dateText} · {f.timeText}</p>
                      <p className="font-bengali text-[10.5px] opacity-90">{f.venueText}</p>
                    </div>
                    <div className="mt-3">
                      <MinimalStationeryButtons
                        mapUrl={f.mapUrl}
                        title={`${f.coupleNames} — ${f.eventTitle}`}
                        venue={f.venueText}
                        address={f.addressText}
                        eventDate={props.eventDate}
                        eventTime={props.eventTime}
                        isBn={f.isBn}
                        borderColor="#6E4422"
                        textColor="#4A2B12"
                      />
                    </div>
                  </div>
                </div>

                {/* Wall 5: Old Dhaka Feast Shopfront ("বউভাত") */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-end px-6 text-center pb-28">
                  <OldDhakaFacadeChrome wallColor="#EBD3B5" />
                  <div className="relative z-10 w-[90%] max-w-[290px] border-2 border-[#6B3E22] bg-[#8E4F28] shadow-2xl overflow-hidden">
                    <div className="h-8 bg-[#6E281B] border-b-2 border-[#E3B962] flex items-center justify-center">
                      <span className="font-bn-serif text-sm font-bold text-[#FCE6B0]">
                        {f.isBn ? 'বউভাত · শাহী মেজবান' : 'Boubhat Feast'}
                      </span>
                    </div>
                    <div className="p-4 bg-[#FCF2DE] space-y-1.5">
                      <img src="/images/props/palki-palanquin.png" alt="Palanquin" className="mx-auto h-24 w-auto object-contain" />
                      <p className="font-bengali text-xs font-semibold text-[#5E2814]">
                        {f.isBn ? 'পুরান ঢাকার মেহমানদারি — পেট ভরে খেয়ে আসবেন!' : 'Feast awaits at the reception!'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Wall 6: Wall-Mounted Polaroids (Optional photos or schedule) */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#F0E1C9" />
                  <div className="relative z-10 mt-14 w-full max-w-[290px] space-y-3">
                    {f.showPhotos ? (
                      <div className="grid grid-cols-2 gap-3">
                        {props.media!.slice(0, 4).map((m, i) => (
                          <div key={m.id} className={`bg-white p-1.5 pb-4 shadow-lg border border-[#E0D2B8] ${i % 2 === 0 ? '-rotate-2' : 'rotate-2'}`}>
                            <img src={m.url} alt="" className="h-24 w-full object-cover" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-left bg-[#FCF6E8]/92 border border-[#D4B88E] p-4 shadow-lg">
                        <h3 className="font-bn-serif text-xl font-bold text-[#5E241C] text-center">
                          {f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}
                        </h3>
                        {f.schedule.map((item, i) => (
                          <div key={i} className="flex items-center justify-between border-b border-[#E3CFA8] pb-1.5 last:border-0">
                            <span className="font-bengali text-xs font-bold text-[#4E1B16]">{item.title}</span>
                            <span className="font-bengali text-[10.5px] text-[#8E581E]">{item.time}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Wall 7: Dusty Rose "শুভকামনা জানান" + Red Postbox */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#E7B1A3" />
                  <img src="/images/cutouts/postbox.png" alt="Postbox" className="absolute right-4 bottom-20 h-32 w-auto object-contain drop-shadow-xl z-10" />
                  <div className="relative z-10 mt-14 space-y-3 pr-10">
                    <h3 className="font-bn-serif text-3xl font-bold text-[#6E1A1F]">
                      {f.isBn ? 'শুভকামনা জানান' : 'Send Your Wishes'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSheet('wish')}
                      className="bg-[#6E1A1F] px-5 py-2 font-bengali text-xs font-bold text-[#FFF7E8] shadow-lg hover:bg-[#521216]"
                    >
                      {f.isBn ? 'তুমি চিঠি লিখুন' : 'Write a Wish'}
                    </button>
                  </div>
                </div>

                {/* Wall 8: Soft Sage Farewell ("দেখা হবে!") */}
                <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-24">
                  <OldDhakaFacadeChrome wallColor="#D4DBBD" />
                  <div className="relative z-10 mt-14 space-y-3">
                    <h3 className="font-bn-serif text-4xl font-bold text-[#5E1A1E]">
                      {f.isBn ? 'দেখা হবে!' : 'See You There!'}
                    </h3>
                    <p className="font-bn-serif text-lg font-bold text-[#3C462C]">{f.coupleNames}</p>
                    <button
                      type="button"
                      onClick={() => setSheet('rsvp')}
                      className="bg-[#6E1A1F] px-6 py-2 font-bengali text-xs font-bold text-[#FFF7E8] shadow-lg hover:bg-[#521216]"
                    >
                      {f.isBn ? 'উপস্থিতি জানান (RSVP)' : 'Confirm RSVP'}
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Fixed foreground couple riding vintage bicycle past every wall */}
              <CyclingCoupleForeground standingSrc={f.culture.standing} />

              {/* Subtle bottom progress track */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-[#4E2C18]/20 z-40">
                <motion.div style={{ width: progressWidth }} className="h-full bg-[#7A1E24]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline Wish / RSVP Sheet Drawer */}
      <AnimatePresence>
        {sheet !== 'none' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end bg-black/45 p-3"
            onClick={() => setSheet('none')}
          >
            <motion.form
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={submitSheet}
              className="w-full rounded-xl border border-[#D4B88E] bg-[#FCF6E8] p-5 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bn-serif text-xl font-bold text-[#5E1A1E]">
                  {sheet === 'wish'
                    ? f.isBn ? 'শুভকামনার চিঠি' : 'Write a Blessing'
                    : f.isBn ? 'উপস্থিতি জানান' : 'Confirm RSVP'}
                </h4>
                <button type="button" onClick={() => setSheet('none')} aria-label="Close">
                  <X className="h-4 w-4 text-[#6B4A32]" />
                </button>
              </div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder={f.isBn ? 'আপনার নাম *' : 'Your Name *'}
                className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs focus:outline-none"
              />
              {sheet === 'rsvp' && (
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Attending' },
                    { id: 'not_attending' as AttendanceStatus, bn: 'পারছি না', en: 'Declining' },
                  ] as const).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setChoice(o.id)}
                      className={`border py-1.5 font-bengali text-xs font-semibold ${choice === o.id ? 'bg-[#6E1A1F] text-[#FFF8EE] border-[#6E1A1F]' : 'border-[#C9B08F] text-[#5A2D22]'}`}
                    >
                      {f.isBn ? o.bn : o.en}
                    </button>
                  ))}
                </div>
              )}
              <textarea
                rows={2}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                placeholder={f.isBn ? 'শুভকামনা লিখুন...' : 'Write a note...'}
                className="w-full border border-[#D4BC96] bg-[#FFFDF8] p-2 font-bengali text-xs focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#6E1A1F] py-2 font-bengali text-xs font-bold text-[#FFF8EE] flex items-center justify-center gap-1.5"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {f.isBn ? 'পাঠান' : 'Submit'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========================================================================== */
/*  ENGINE 3 (vid3): আমাদের খাতা — Continuous Kraft-Paper Scrapbook            */
/* ========================================================================== */
function KraftTape({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none h-3.5 w-14 bg-[#E5CFA1]/80 border border-[#C9AF7A]/45 shadow-sm ${className}`}
    />
  );
}

function SpiralHolesStrip() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1 top-6 bottom-6 flex flex-col justify-between z-20"
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="h-3 w-3 rounded-full bg-[#8A6D4F]/75 border border-[#5C422B]/50 shadow-inner" />
      ))}
    </div>
  );
}

export function AmaderKhataScrollEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const f = useStoryData(props, lang);
  const toast = useToast();
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  useIsolateScrollContainer(scrollRef, true);

  // RSVP state
  const [choice, setChoice] = React.useState<AttendanceStatus>('attending');
  const [guestName, setGuestName] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) return;
    if (props.isPreviewMode || !props.slug) {
      setDone(true);
      toast.success(f.isBn ? 'RSVP নিশ্চিত হয়েছে!' : 'Preview RSVP confirmed!');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(props.slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: guestName.trim(),
          attendanceStatus: choice,
          guestCount: choice === 'not_attending' ? 0 : 1,
          website: '',
        },
        skipAuthCsrf: true,
      });
      setDone(true);
      toast.success(f.isBn ? 'আপনার RSVP সংরক্ষিত হয়েছে!' : 'RSVP saved!');
    } catch (err) {
      toast.error(f.isBn ? 'ব্যর্থ হয়েছে' : 'Error', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const polaroids = f.showPhotos
    ? props.media!.slice(0, 3).map((m, i) => ({
        src: m.url,
        label: f.isBn ? ['প্রথম দেখা · ২০২২', 'বৃষ্টির দিন · ২০২৩', 'নতুন ঠিকানা · ২০২৬'][i] : ['First Hello · 2022', 'Rainy Day · 2023', 'Forever · 2026'][i],
        contain: false,
      }))
    : [
        { src: '/images/props/vintage-gramophone-books.png', label: f.isBn ? 'প্রথম দেখা · ২০২২' : 'First Hello · 2022', contain: true },
        { src: '/images/cutouts/village-hut.png', label: f.isBn ? 'বৃষ্টির দিন · ২০২৩' : 'Rainy Day · 2023', contain: true },
        { src: f.culture.seated, label: f.isBn ? 'নতুন ঠিকানা · ২০২৬' : 'Forever · 2026', contain: true },
      ];

  const menuItems = f.isBn
    ? ['কাচ্চি বিরিয়ানি', 'চিকেন রোস্ট', 'বিফ রেজালা', 'বোরহানি', 'শাহী জর্দা']
    : ['Kacchi Biryani', 'Chicken Roast', 'Beef Rezala', 'Borhani', 'Shahi Zorda'];

  return (
    <div
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#C7AC82] kraft-paper-canvas ${frameClass(props)}`}
    >
      {/* Floating top-right language pill */}
      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/92 border border-[#D4BC96] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>EN</button>
        </div>
      </div>

      {/* Floating bottom-left burgundy audio circle (matches vid3) */}
      {props.onAudioUnlock && (
        <button
          type="button"
          onClick={props.onAudioUnlock}
          aria-label="Play music"
          className="absolute bottom-3.5 left-3.5 z-40 flex h-8 w-8 items-center justify-center rounded-full bg-[#6E1F23] text-[#FFF6E6] shadow-md hover:scale-105 transition-transform"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      )}

      {!opened ? (
        /* Tactile Stitched Leather Diary Cover with Jute Twine & Rose */
        <div ref={scrollRef} className="relative h-full w-full flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative cursor-pointer w-[240px] aspect-[3/3.8] rounded-r-xl rounded-l-sm border-2 border-[#4E2F1B] bg-gradient-to-br from-[#8D613E] via-[#754C2E] to-[#56341D] shadow-[16px_22px_36px_rgba(38,22,12,0.55)] flex items-center justify-center overflow-hidden"
          >
            {/* Stitched perimeter */}
            <div className="pointer-events-none absolute inset-2.5 border border-dashed border-[#D8B480]/55 rounded-r-lg" />
            {/* Jute twine cross */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#E2CCA2]/90 shadow" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-[#E2CCA2]/80 shadow" />
            {/* Torn white title patch */}
            <div className="relative z-10 bg-[#FCF6EA] px-4 py-3 shadow-md jagged-torn-sheet max-w-[140px]">
              <p className="font-bn-serif text-base font-bold text-[#4A281A] leading-snug">
                {f.partnerA}
                <br />
                &amp;
                <br />
                {f.partnerB}
              </p>
            </div>
            {/* Tucked pink watercolor rose */}
            <svg viewBox="0 0 64 64" className="pointer-events-none absolute top-7 right-4 h-12 w-12 drop-shadow-md">
              <path d="M16 46 Q30 30 46 16" stroke="#537247" strokeWidth="2.5" fill="none" />
              <circle cx="44" cy="20" r="10" fill="#F4CCCB" />
              <circle cx="44" cy="20" r="5" fill="#C97079" />
            </svg>
            {/* Wax seal */}
            <div
              className="pointer-events-none absolute bottom-6 right-6 h-9 w-9 rounded-full border border-[#E6B8A6]/75 shadow-lg flex items-center justify-center"
              style={{ background: 'radial-gradient(circle at 35% 30%, #A93E44 0%, #6E1F23 75%)' }}
            >
              <span className="font-bn-serif text-[8px] font-bold text-[#FFF3E0]">{f.sealText}</span>
            </div>
          </motion.div>
          <p className="mt-5 font-bengali text-xs font-semibold text-[#5A341C] tracking-wide">
            {f.isBn ? 'খুলতে স্পর্শ করুন' : 'Tap to open scrapbook'}
          </p>
        </div>
      ) : (
        /* Continuous Vertical Kraft-Paper Scrapbook Scroll */
        <div
          ref={scrollRef}
          className="relative h-full w-full overflow-y-auto overscroll-contain scrollbar-none kraft-paper-canvas"
        >
          {/* 1. "দেখা হোক বর আর কনের সাথে" */}
          <section className="px-6 pt-14 pb-10 text-center space-y-4">
            <h2 className="font-bn-serif text-3xl font-bold text-[#6E1F23] leading-snug">
              {f.isBn ? 'দেখা হোক\nবর আর কনের সাথে' : 'Meet the\nBride & Groom'}
            </h2>
            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="mx-auto h-64 w-auto object-contain sticker-cutout"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.5, repeat: Infinity }}
            />
          </section>

          {/* 2. Partner A Personality Sticker Spread */}
          <section className="relative px-6 py-12 text-center space-y-2 overflow-hidden">
            <Coffee className="absolute left-6 top-20 h-9 w-9 p-1.5 rounded-full bg-white text-[#6B4423] shadow-md -rotate-12" />
            <Headphones className="absolute right-6 top-24 h-9 w-9 p-1.5 rounded-full bg-white text-[#7E292E] shadow-md rotate-12" />
            <Camera className="absolute left-7 bottom-14 h-9 w-9 p-1.5 rounded-full bg-white text-[#4E382A] shadow-md rotate-6" />
            <Star className="absolute right-8 bottom-16 h-9 w-9 p-1.5 rounded-full bg-white text-[#C48C28] fill-[#C48C28] shadow-md -rotate-6" />
            <h3 className="font-bn-serif text-4xl font-bold text-[#6E1F23]">{f.partnerA}</h3>
            <p className="font-bengali text-xs font-semibold text-[#5E3A24]">
              {f.isBn ? 'সবার প্রিয় · কফি ও গল্পপ্রেমী' : 'Storyteller · Coffee & Music Lover'}
            </p>
            <img
              src={f.culture.seated}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt={f.partnerA}
              className="mx-auto h-40 w-auto object-contain sticker-cutout pt-2"
            />
          </section>

          {/* Partner B Personality Strip */}
          <section className="px-6 pb-12 text-center space-y-1.5">
            <Heart className="mx-auto h-5 w-5 text-[#7E292E] fill-[#7E292E]" />
            <h3 className="font-bn-serif text-3xl font-bold text-[#7A2028]">{f.partnerB}</h3>
            <p className="font-bengali text-xs font-semibold text-[#5E3A24]">
              {f.isBn ? 'ঘরের প্রাণ · হাসিখুশি ও স্বপ্নবাজ' : 'Pure Sunshine · Dreamer & Bookworm'}
            </p>
          </section>

          {/* 3. "আমাদের গল্প" — 3 Staggered Taped Polaroids */}
          <section className="px-6 py-10 space-y-4">
            <h3 className="text-center font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'আমাদের গল্প' : 'Our Story'}
            </h3>
            <div className="space-y-5 max-w-[260px] mx-auto">
              {polaroids.map((p, i) => (
                <div
                  key={p.label}
                  className={`relative bg-[#FFFDF8] p-2 pb-5 shadow-xl border border-[#E5D5B6] ${i === 0 ? '-rotate-3 -ml-2' : i === 1 ? 'rotate-3 ml-4' : '-rotate-2 mx-auto'}`}
                >
                  <KraftTape className="absolute -top-2 left-1/2 -translate-x-1/2" />
                  <div className="h-32 w-full bg-[#F5EBDA] overflow-hidden flex items-center justify-center">
                    <img
                      src={p.src}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
                      alt={p.label}
                      className={p.contain ? 'h-full w-auto object-contain p-1' : 'h-full w-full object-cover'}
                    />
                  </div>
                  <p className="mt-2 text-center font-bengali text-[11px] font-bold text-[#5A321F]">
                    {p.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Jagged Torn-Edge Cream Wedding Card + Bare Countdown */}
          <section className="px-5 py-12 flex justify-center">
            <div className="relative w-full max-w-[300px] bg-[#FCF7EC] jagged-torn-sheet px-5 py-9 text-center space-y-4 shadow-2xl">
              <h3 className="font-bn-serif text-2xl font-bold text-[#6E1F23]">
                {f.coupleNames}
              </h3>
              <div className="relative flex items-center justify-center">
                <div className="h-20 w-20 rounded-full border-2 border-[#C49E5A] flex items-center justify-center">
                  <span className="font-bn-serif text-xl font-bold text-[#5E241C]">{f.sealText}</span>
                </div>
                <div
                  className="absolute right-8 -bottom-1 h-9 w-9 rounded-full border border-[#E3B4A4]/80 shadow-md"
                  style={{ background: 'radial-gradient(circle at 35% 30%, #A93E44 0%, #6E1F23 75%)' }}
                />
              </div>
              <p className="font-bengali text-[11px] text-[#7A543E]">
                {f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}
              </p>
              <p className="font-bn-serif text-xl font-bold text-[#5E1A1E]">{f.dateText}</p>
              <BareCountdown
                eventDate={props.eventDate}
                eventTime={props.eventTime}
                isBn={f.isBn}
                numColor="#5E241C"
                lineColor="#C9AE80"
                labelColor="#7A5A3E"
              />
              <p className="pt-1 font-bn-serif text-base font-semibold text-[#6E1F23]">
                {f.isBn ? 'আপনাকে পাশে চাই' : 'We want you beside us'}
              </p>
            </div>
          </section>

          {/* 5. Spiral-Bound Ruled Notebook Sheet ("আকদ") */}
          <section className="px-4 py-10">
            <div className="relative rounded-r-xl notebook-ruled pl-9 pr-5 py-8 shadow-2xl text-center space-y-3 border border-[#D4BA92]">
              <SpiralHolesStrip />
              <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">{f.eventTitle}</h3>
              <p className="font-bengali text-[11px] text-[#6B4A34]">
                {f.isBn ? 'দুটি পরিবারের মেলবন্ধন' : 'The uniting of two families'}
              </p>
              {/* Velvet Ring Box SVG Sticker */}
              <svg viewBox="0 0 80 80" className="mx-auto h-16 w-16 sticker-cutout my-1">
                <rect x="14" y="34" width="52" height="32" rx="6" fill="#7E1F25" />
                <path d="M14 34 L24 16 H56 L66 34 Z" fill="#A6343B" />
                <circle cx="40" cy="34" r="9" stroke="#F0CF7F" strokeWidth="3.5" fill="none" />
                <polygon points="40,18 45,25 35,25" fill="#FFFDF8" />
              </svg>
              <p className="font-bengali text-xs font-bold text-[#4E1B16]">{f.dateText} · {f.timeText}</p>
              <p className="font-bengali text-[11px] text-[#6B4A34]">{f.venueText}</p>
              <MinimalStationeryButtons
                mapUrl={f.mapUrl}
                title={`${f.coupleNames} — ${f.eventTitle}`}
                venue={f.venueText}
                address={f.addressText}
                eventDate={props.eventDate}
                eventTime={props.eventTime}
                isBn={f.isBn}
              />
            </div>
          </section>

          {/* 6. Full-Bleed Deep Burgundy Starry Reception Ticket Band ("রিসেপশন") */}
          <section
            className="relative px-5 py-14 text-center space-y-5 overflow-hidden"
            style={{ background: 'linear-gradient(180deg, #430F1A 0%, #2B0810 100%)' }}
          >
            {/* Fairy light dots */}
            <div className="pointer-events-none absolute top-3 inset-x-0 flex justify-around px-4" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="h-2 w-2 rounded-full bg-[#F8D882] shadow-[0_0_10px_#F8D882]" />
              ))}
            </div>
            <h3 className="font-bn-serif text-4xl font-bold text-[#FFF3D8]">
              {f.isBn ? 'রিসেপশন' : 'Reception'}
            </h3>
            {/* Tilted Cream Perforated VIP Ticket */}
            <div className="relative mx-auto max-w-[290px] rotate-1 bg-[#F5EBD7] text-[#4E1B16] px-5 py-4 shadow-2xl border-2 border-[#D4AF6A]">
              <div className="pointer-events-none absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#360B15]" />
              <div className="pointer-events-none absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#360B15]" />
              <p className="font-mono text-[9px] tracking-[0.25em] text-[#8E622A]">VIP PASS · ADMIT ONE</p>
              <p className="mt-1 font-bn-serif text-lg font-bold">{f.dateText}</p>
              <p className="font-bengali text-[11px] text-[#6B4630]">{f.timeText} · {f.venueText}</p>
            </div>
            <img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="mx-auto h-40 w-auto object-contain sticker-cutout pt-2"
            />
          </section>

          {/* 7. Banana-Leaf (কলাপাতা) Boubhat Feast Menu */}
          <section className="relative px-5 py-12 text-center space-y-3 overflow-hidden">
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'বউভাত' : 'Boubhat'}
            </h3>
            <p className="font-bengali text-xs text-[#5E3A24]">{f.dateText} · {f.venueText}</p>
            <div className="relative mx-auto max-w-[300px] min-h-[260px] flex items-center justify-center py-6">
              <svg viewBox="0 0 260 320" className="absolute left-0 top-0 h-full w-48 -rotate-12 drop-shadow-xl" aria-hidden="true">
                <path d="M130 10 C210 24 250 105 246 185 C242 260 198 302 130 310 C62 302 18 260 14 185 C10 105 50 24 130 10 Z" fill="#2F6E42" />
                <path d="M130 14 L130 306" stroke="#539463" strokeWidth="3.5" />
                {[60, 100, 140, 180, 220, 260].map((y) => (
                  <g key={y} stroke="#4D8C5C" strokeWidth="1.4" opacity="0.7">
                    <path d={`M130 ${y} Q80 ${y - 12} 24 ${y - 4}`} fill="none" />
                    <path d={`M130 ${y} Q180 ${y - 12} 236 ${y - 4}`} fill="none" />
                  </g>
                ))}
              </svg>
              <div className="relative z-10 ml-12 bg-[#FCF7EC] jagged-torn-sheet px-5 py-6 shadow-xl text-left space-y-1.5 min-w-[180px]">
                <p className="font-bn-serif text-xl font-bold text-[#2D5034]">
                  {f.isBn ? 'আজকের মেনু' : "Today's Menu"}
                </p>
                {menuItems.map((m) => (
                  <p key={m} className="font-bengali text-xs font-medium text-[#4A321F]">
                    • {m}
                  </p>
                ))}
              </div>
            </div>
          </section>

          {/* 8. Spiral-Bound Ruled Notebook RSVP ("আসছেন তো?") */}
          <section className="px-4 py-10">
            <div className="relative rounded-r-xl notebook-ruled pl-9 pr-5 py-8 shadow-2xl border border-[#D4BA92] space-y-4">
              <SpiralHolesStrip />
              <h3 className="text-center font-bn-serif text-3xl font-bold text-[#6E1F23]">
                {f.isBn ? 'আসছেন তো?' : 'Are You Coming?'}
              </h3>
              {done ? (
                <div className="py-6 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-[#3E6F49]" />
                  <p className="font-bn-serif text-lg font-bold text-[#2F4E35]">
                    {f.isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}
                  </p>
                </div>
              ) : (
                <form onSubmit={submitRsvp} className="space-y-3">
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={f.isBn ? 'আপনার নাম *' : 'Your Name *'}
                    className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes, Coming' },
                      { id: 'not_attending' as AttendanceStatus, bn: 'পারছি না', en: "Can't Come" },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setChoice(opt.id)}
                        className={`border py-2 font-bengali text-xs font-semibold ${choice === opt.id ? 'bg-[#6E1F23] text-[#FFF8EE] border-[#6E1F23]' : 'border-[#C9B08F] bg-white/70 text-[#5A2D22]'}`}
                      >
                        {f.isBn ? opt.bn : opt.en}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-[#6E1F23] py-2.5 font-bengali text-xs font-bold text-[#FFF8EE] flex items-center justify-center gap-1.5"
                  >
                    {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {f.isBn ? 'নিশ্চিত করুন' : 'Confirm RSVP'}
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* 9. Full-Bleed Espresso Farewell ("ধন্যবাদ") */}
          <section className="px-6 py-14 text-center space-y-3 bg-[#3B2214] text-[#FFF5E2]">
            <img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="mx-auto h-44 w-auto object-contain sticker-cutout"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#F5D78C]">
              {f.isBn ? 'ধন্যবাদ' : 'Thank You'}
            </h3>
            <p className="font-bengali text-xs text-[#EEDFC6] max-w-[250px] mx-auto leading-relaxed">
              {f.isBn
                ? 'আপনার দোয়া আর উপস্থিতি আমাদের সবচেয়ে বড় উপহার।'
                : 'Your blessings and presence are our greatest gift.'}
            </p>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pt-2 inline-flex items-center gap-1 font-bengali text-[10.5px] text-[#F5D78C] underline underline-offset-4"
            >
              <ArrowUp className="h-3 w-3" />
              {f.isBn ? 'আবার পড়ুন' : 'Replay'}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
