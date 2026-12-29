'use client';

import * as React from 'react';
import { motion, useScroll, useSpring, useTransform, AnimatePresence } from 'framer-motion';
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
import { ThreeStoryCanvas } from './ThreeStoryCanvas';
import { ScratchRevealDateCard } from './ScratchRevealDateCard';
import {
  CurzonHallArchSvg,
  KrishnochuraBranchSvg,
  BotanicalTornCardLeaves,
} from './DhakaArtworks';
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

function stickyHeightClass(props: DioramaInvitationProps) {
  if (props.fullScreenMobile) {
    return 'h-[100dvh] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px]';
  }
  if (props.compact) return 'h-[560px]';
  if (props.embedded) return 'h-[74vh] min-h-[540px] max-h-[700px]';
  return 'h-[86vh] min-h-[640px] max-h-[820px]';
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
      ? 'টিএসসি-র লাল চা, কৃষ্ণচূড়ার বিকেল আর বুড়িগঙ্গার হাওয়ায় আমাদের গল্প শুরু — এবার নতুন জীবনের পথে আপনাকে পাশে চাই।'
      : 'From afternoon tea at TSC to twilight breezes over Dhaka — we wish to have you beside us as our forever begins.');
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
            { title: 'গায়ে হলুদ ও মেহেদি', time: 'বিকেল ৪:৩০', description: 'ধানমন্ডি বাড়ির প্রাঙ্গণ' },
            { title: culture.ceremonyTitleBn, time: 'রাত ৭:৩০', description: venueText },
            { title: culture.receptionTitleBn, time: 'দুপুর ১:৩০', description: venueText },
          ]
        : [
            { title: 'Holud & Mehendi', time: '4:30 PM', description: 'Dhanmondi Family Courtyard' },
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

function updateProgressFromScroll(
  el: HTMLDivElement,
  progressRef: React.MutableRefObject<number>
) {
  const max = Math.max(1, el.scrollHeight - el.clientHeight);
  progressRef.current = Math.max(0, Math.min(1, el.scrollTop / max));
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
        className="inline-flex items-center gap-1 border bg-[#FFFDF8]/90 px-3 py-1.5 font-bengali text-[10.5px] font-semibold shadow-sm transition-all hover:bg-[#FFFDF8] hover:-translate-y-0.5"
        style={{ borderColor, color: textColor }}
      >
        <MapPin className="h-3 w-3" />
        <span>{isBn ? 'ম্যাপ দেখুন' : 'View Map'}</span>
      </a>
      <button
        type="button"
        onClick={saveCal}
        className="inline-flex items-center gap-1 border bg-[#FFFDF8]/90 px-3 py-1.5 font-bengali text-[10.5px] font-semibold shadow-sm transition-all hover:bg-[#FFFDF8] hover:-translate-y-0.5"
        style={{ borderColor, color: textColor }}
      >
        <CalendarPlus className="h-3 w-3" />
        <span>{isBn ? 'ক্যালেন্ডারে রাখুন' : 'Add to Calendar'}</span>
      </button>
    </div>
  );
}

/* ========================================================================== */
/*  ENGINE 1: আঁচলের সুতো — Vertical Red-Thread Scroll + Three.js 3D Silk      */
/* ========================================================================== */
export function AacholerShutoScrollEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const f = useStoryData(props, lang);
  const toast = useToast();
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const progressRef = React.useRef(0);
  useIsolateScrollContainer(frameRef, scrollRef, true, 'aachol');

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });
  const threadLength = useTransform(smoothProgress, [0, 0.98], [0.06, 1]);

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
      ref={frameRef}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#DFCCB5] ivory-cotton-paper ${frameClass(props)}`}
    >
      <ThreeStoryCanvas variant="crimson-ribbon" progressRef={progressRef} className="z-0 opacity-65" />

      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/92 border border-[#DEC9B3] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>EN</button>
        </div>
      </div>

      {props.onAudioUnlock && (
        <button
          type="button"
          onClick={props.onAudioUnlock}
          aria-label="Play music"
          className="absolute bottom-3.5 right-3.5 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-[#DEC9B3] bg-[#FFFDF8]/92 text-[#6B2327] shadow-sm"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      )}

      <div
        ref={scrollRef}
        className="relative z-10 h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
        onScroll={(e) => {
          updateProgressFromScroll(e.currentTarget, progressRef);
          props.onAudioUnlock?.();
        }}
      >
        <div className="relative w-full pb-12">
          {/* Smooth scroll-linked crimson SVG thread */}
          <svg
            viewBox="0 0 400 3450"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full z-0"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M200 110 C215 260 60 320 120 470 C190 620 340 600 280 790 C220 960 40 960 80 1150 C120 1320 350 1300 300 1480 C240 1640 70 1660 110 1850 C150 2020 350 2020 290 2200 C230 2380 50 2420 120 2580 C190 2740 310 2760 200 2960 L200 3380"
              stroke="#9A252A"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.72"
              style={{ pathLength: threadLength }}
            />
          </svg>

          {/* 1. Stitched V-flap Opening */}
          <section className="relative z-10 min-h-[540px] flex flex-col items-center justify-center px-6 pt-10 pb-8 text-center overflow-hidden">
            <svg viewBox="0 0 400 250" className="pointer-events-none absolute inset-x-0 top-0 w-full h-56" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 H400 V150 L200 240 L0 150 Z" fill="#EFE4D7" opacity="0.92" />
              <path d="M0 150 L200 240 L400 150" stroke="#BA8D90" strokeWidth="10" fill="none" opacity="0.5" />
              <path d="M0 144 L200 234 L400 144" stroke="#9A252A" strokeWidth="1.2" strokeDasharray="5 5" fill="none" opacity="0.6" />
              <path d="M180 18 C200 68 205 68 220 18" stroke="#9A252A" strokeWidth="5" fill="none" opacity="0.65" />
            </svg>
            <KrishnochuraBranchSvg className="absolute -left-2 top-6 w-36 opacity-90 z-10" />

            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="relative z-10 h-52 w-auto object-contain drop-shadow-md mt-8"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative z-10 -mt-1 space-y-1.5">
              <h2 className="font-bn-serif text-3xl font-bold text-[#6E1F23] tracking-tight">
                {f.isBn ? 'আমরা বিয়ে করছি!' : "We're Getting Married!"}
              </h2>
              <p className="font-bn-serif text-lg font-semibold text-[#4E231D]">{f.coupleNames}</p>
              <p className="font-bengali text-xs text-[#7D5748]">{f.dateText}</p>
              <motion.p
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="pt-4 font-bengali text-[10px] tracking-[0.2em] uppercase text-[#9A6E62]"
              >
                {f.isBn ? 'নিচে স্ক্রল করে গল্প পড়ুন ↓' : 'Scroll to read our story ↓'}
              </motion.p>
            </div>
          </section>

          {/* 2. Two Families & Dhaka Story */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className="relative z-10 px-6 py-14 text-center space-y-3"
          >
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
            <p className="font-bengali text-xs text-[#61443A] leading-relaxed max-w-[275px] mx-auto">
              {f.messageText}
            </p>
            <p className="font-bn-serif text-xl font-bold text-[#7A1F24] pt-1">{f.coupleNames}</p>
          </motion.section>

          {/* 3. Ornate Double-Border Frame + Horizontal ECG Heartbeat */}
          <section className="relative z-10 px-6 py-10 text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              className="mx-auto max-w-[290px] border border-[#C6A29A] p-1.5 bg-[#FFFDF8]/80 shadow-sm"
            >
              <div className="border border-[#DFC4BC] px-5 py-6 space-y-1.5">
                <p className="font-bengali text-xs font-medium text-[#5A342B] leading-relaxed">
                  {f.isBn
                    ? 'কৃষ্ণচূড়া ভেজা ঢাকার বিকেলে যে গল্পের শুরু, তার নতুন অধ্যায়ে আপনাকে পাশে চাই।'
                    : 'From golden Dhaka afternoons to forever — your blessings make our story complete.'}
                </p>
              </div>
            </motion.div>
            <svg viewBox="0 0 380 80" className="w-full h-16 overflow-visible" fill="none" aria-hidden="true">
              <motion.path
                d="M0 44 H115 L130 22 L144 68 L162 12 L180 66 L196 44 H212 C222 26 242 26 242 44 C242 26 262 26 272 44 H380"
                stroke="#9A252A"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />
            </svg>
            <img src={f.culture.standing} alt={f.coupleNames} className="mx-auto h-44 w-auto object-contain" />
          </section>

          {/* 4. Interactive Scratch Date + Minimal Countdown */}
          <section className="relative z-10 px-6 py-12 text-center space-y-5">
            <ScratchRevealDateCard
              dateText={f.dateText}
              subtitle={f.eventTitle}
              coupleNames={f.coupleNames}
              isBn={f.isBn}
              compact
            />
            <BareCountdown eventDate={props.eventDate} eventTime={props.eventTime} isBn={f.isBn} />
            <p className="font-bengali text-xs text-[#7E4F44]">
              {f.isBn ? 'আর তর সইছে না...' : 'Counting every heartbeat...'}
            </p>
          </section>

          {/* 5. Mehendi & Holud */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="relative z-10 px-6 py-12 text-center space-y-4 overflow-hidden"
          >
            <KrishnochuraBranchSvg className="absolute right-0 top-2 w-32 scale-x-[-1] opacity-75" />
            <p className="font-bengali text-xs font-bold text-[#6E1F23]">{f.schedule[0]?.time}</p>
            <p className="font-bengali text-[11px] text-[#7D5748]">{f.schedule[0]?.description}</p>
            <MinimalStationeryButtons
              mapUrl={f.mapUrl}
              title={`${f.coupleNames} — ${f.schedule[0]?.title || 'Holud'}`}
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
                : 'Henna, marigolds, and timeless songs with family.'}
            </p>
          </motion.section>

          {/* 6. Akd / Ceremony featuring Curzon Hall */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="relative z-10 px-6 py-12 text-center space-y-4"
          >
            <div className="mx-auto max-w-[300px]">
              <CurzonHallArchSvg className="drop-shadow-lg" />
            </div>
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">{f.eventTitle}</h3>
            <p className="font-bengali text-xs italic text-[#7A4236] max-w-[260px] mx-auto">{ceremonyQuote}</p>
            <p className="font-bengali text-xs font-bold text-[#5A2D24]">{f.dateText} · {f.timeText}</p>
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
          </motion.section>

          {/* 7. Boubhat featuring hand-painted Old Dhaka Shahi Kacchi Shopfront */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="relative z-10 px-5 py-12 text-center space-y-4"
          >
            <div className="mx-auto w-[86%] max-w-[270px] overflow-hidden rounded-t-[2rem] border-2 border-[#C79B45] bg-[#FFFDF8] p-1.5 shadow-xl">
              <img
                src="/images/premium/old-dhaka-kacchi-shop.jpg"
                alt="Old Dhaka Shahi Kacchi Shopfront"
                className="h-64 w-full object-cover rounded-t-[1.5rem]"
              />
            </div>
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'বউভাত' : f.culture.receptionTitleEn}
            </h3>
            <p className="font-bengali text-xs text-[#6B4A3D] max-w-[260px] mx-auto">
              {f.isBn
                ? 'পেট ভরে খেয়ে আসবেন, না বললেও প্লেট ভরবে!'
                : 'Authentic Dhaka hospitality — come hungry!'}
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
          </motion.section>

          {/* 8. "কিছু মুহূর্ত" — Watercolor Ahsan Manzil (or uploaded photos) */}
          <motion.section
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            className="relative z-10 px-6 py-12 text-center space-y-4"
          >
            <p className="font-bengali text-[11px] italic text-[#8C5B4D]">
              {f.isBn ? 'যা শেষ ভেবেছেন? আমাদের গল্পটা সবে শুরু...' : 'Our story has only begun...'}
            </p>
            <div className="mx-auto w-[285px] border-[3px] border-[#C79B45] p-1.5 bg-[#FFFDF8] shadow-xl">
              <div className="border border-[#E5C989] p-1.5 overflow-hidden">
                <img
                  src={f.showPhotos ? props.media![0].url : '/images/premium/watercolor-ahsan-manzil.jpg'}
                  alt={f.isBn ? 'আহসান মঞ্জিল' : 'Ahsan Manzil'}
                  className="h-48 w-full object-cover"
                />
              </div>
            </div>
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'কিছু মুহূর্ত' : 'Cherished Moments'}
            </h3>
          </motion.section>

          {/* 9. Red Pillar Postbox & Minimal Paper RSVP */}
          <section className="relative z-10 px-6 py-12 text-center space-y-4">
            <img src="/images/cutouts/postbox.png" alt="Red Postbox" className="mx-auto h-44 w-auto object-contain drop-shadow-lg" />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}
            </h3>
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
                  className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs text-[#4A251D] focus:outline-none focus:border-[#7A1F24]"
                />
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={f.isBn ? 'ছোট্ট শুভকামনা (ঐচ্ছিক)' : 'Short wish (optional)'}
                  className="w-full border-b border-[#BFA392] bg-transparent py-2 font-bengali text-xs text-[#4A251D] focus:outline-none focus:border-[#7A1F24]"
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
                      className={`border py-2 font-bengali text-[11px] font-semibold ${choice === opt.id ? 'bg-[#6E1F23] border-[#6E1F23] text-[#FFF8EE]' : 'bg-[#FFFDF8]/85 border-[#C6B09A] text-[#5E2A22]'}`}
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

          {/* 10. Hand-Painted Dhaka Floral Rickshaw Farewell */}
          <section className="relative z-10 px-6 pt-8 pb-8 text-center space-y-3">
            <motion.img
              src="/images/premium/dhaka-floral-rickshaw-couple.png"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt={f.coupleNames}
              animate={{ x: [-8, 8, -8], y: [0, -3, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              className="mx-auto h-48 w-auto object-contain drop-shadow-xl"
            />
            <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
              {f.isBn ? 'দেখা হবে!' : 'See You There!'}
            </h3>
            <p className="font-bengali text-xs text-[#7D5748]">
              {f.isBn ? 'ভালোবাসা নেবেন · ঢাকা' : 'With all our love · Dhaka'}
            </p>
            <p className="font-bn-serif text-lg font-bold text-[#5E1A1E]">{f.coupleNames}</p>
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
/*  ENGINE 2: পুরান ঢাকার গলি — Hand-Painted Watercolor Facade Panorama         */
/* ========================================================================== */
function PaintedFacadeBackdrop({
  src,
  wash,
}: {
  src: string;
  wash?: string;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <img src={src} alt="" className="h-full w-full object-cover" />
      {wash && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: wash, mixBlendMode: 'multiply' }}
        />
      )}
    </div>
  );
}

function OldDhakaPanoramaBody({
  props,
  f,
  scrollRef,
  progressRef,
  onOpenSheet,
}: {
  props: DioramaInvitationProps;
  f: ReturnType<typeof useStoryData>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  progressRef: React.MutableRefObject<number>;
  onOpenSheet: (s: 'wish' | 'rsvp') => void;
}) {
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });
  const panX = useTransform(smooth, [0, 1], ['0%', '-87.5%']);
  const progressWidth = useTransform(smooth, [0, 1], ['4%', '100%']);

  return (
    <div
      ref={scrollRef}
      className="relative h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
      onScroll={(e) => updateProgressFromScroll(e.currentTarget, progressRef)}
    >
      <div className="relative h-[4600px] w-full">
        <div className={`sticky top-0 w-full overflow-hidden ${stickyHeightClass(props)}`}>
          <ThreeStoryCanvas variant="dhaka-twilight" progressRef={progressRef} className="z-20 opacity-80" />

          <motion.div style={{ x: panX }} className="relative z-10 flex h-full w-[800%]">
            {/* Panel 1: Cream Heritage Facade + Calligraphy */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-cream.jpg" />
              <div className="relative z-20 mt-16 space-y-1">
                <span className="inline-block font-bengali text-[10px] font-bold tracking-[0.2em] text-[#8E562E]">
                  {f.isBn ? 'শাঁখারীবাজার মোড় · পুরান ঢাকা' : 'Shankhari Bazar · Old Dhaka'}
                </span>
                <h2 className="font-bn-serif text-4xl font-bold text-[#7A2018] leading-tight drop-shadow-sm">{f.partnerA}</h2>
                <p className="font-display text-2xl italic text-[#9E4234]">&amp;</p>
                <h2 className="font-bn-serif text-4xl font-bold text-[#7A2018] leading-tight drop-shadow-sm">{f.partnerB}</h2>
                <p className="pt-1 font-bengali text-xs font-semibold text-[#5E3A24]">{f.dateText}</p>
                <p className="pt-2 font-bengali text-[10px] font-semibold tracking-wider text-[#8C5B38]">
                  {f.isBn ? 'স্ক্রল করে গলি ঘুরে আসুন ↓' : 'Scroll to ride through Dhaka ↓'}
                </p>
              </div>
            </div>

            {/* Panel 2: Sage Watercolor Facade + Framed Ahsan Manzil */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-cream.jpg" wash="rgba(196,214,178,0.42)" />
              <div className="relative z-20 mt-20 max-w-[295px] space-y-2">
                <h3 className="font-bn-serif text-3xl font-bold text-[#3C2B1E] drop-shadow-sm">
                  {f.isBn ? 'আমাদের গল্প' : 'Our Story'}
                </h3>
                <div className="border-4 border-[#6B4B2E] bg-[#FBF4E4] p-1 shadow-xl">
                  <img src="/images/premium/watercolor-ahsan-manzil.jpg" alt="Ahsan Manzil" className="w-full h-auto object-cover" />
                </div>
                <p className="font-bengali text-[11.5px] text-[#2F3320] leading-relaxed font-semibold bg-[#FCF8EE]/75 rounded px-2.5 py-1.5">
                  {f.messageText}
                </p>
              </div>
            </div>

            {/* Panel 3: Terracotta Bougainvillea Facade + Dhaka Wall Poster */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-terracotta.jpg" />
              <div className="relative z-20 mt-14 w-[86%] max-w-[270px] -rotate-1 bg-[#FCECC8]/96 border-4 border-[#9E241C] p-1.5 shadow-2xl">
                <div className="border-2 border-[#0F7A5A] px-4 py-5 space-y-1.5">
                  <p className="font-bengali text-[10px] font-bold tracking-[0.2em] text-[#9E321C]">
                    {f.isBn ? 'ঢাকাই দেয়াল পোস্টার' : 'DHAKA WALL POSTER'}
                  </p>
                  <h3 className="font-bn-serif text-3xl font-bold text-[#7A1F18]">
                    {f.schedule[0]?.title || (f.isBn ? 'গায়ে হলুদ' : 'Gaye Holud')}
                  </h3>
                  <p className="font-bengali text-xs font-bold text-[#9C5214]">{f.schedule[0]?.time}</p>
                  <p className="font-bengali text-[11px] text-[#5E381A]">{f.schedule[0]?.description}</p>
                </div>
              </div>
            </div>

            {/* Panel 4: Ochre Facade + Swinging Wooden Signboard ("আকদ") */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-5 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-cream.jpg" wash="rgba(232,196,120,0.38)" />
              <div className="relative z-20 mt-18 w-full flex flex-col items-center">
                <div className="w-[88%] h-2 rounded-full bg-[#3E2A1E]/85" />
                <div className="flex gap-20">
                  <div className="h-6 w-[2.5px] bg-[#3E2A1E]" />
                  <div className="h-6 w-[2.5px] bg-[#3E2A1E]" />
                </div>
                <motion.div
                  animate={{ rotate: [-1.4, 1.4, -1.4] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="origin-top bg-[#6E3F20]/96 border-2 border-[#3E2312] px-5 py-4 shadow-2xl text-[#FFF7E6] space-y-1.5 w-[88%]"
                >
                  <h3 className="font-bn-serif text-2xl font-bold">{f.eventTitle}</h3>
                  <p className="font-bengali text-[11px] text-[#F5E0BD]">{f.dateText} · {f.timeText}</p>
                  <p className="font-bengali text-[10.5px] font-semibold text-[#F8D98C]">{f.venueText}</p>
                </motion.div>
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

            {/* Panel 5: Full-Bleed Hand-Painted Shahi Kacchi Shopfront */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-end px-5 text-center pb-32">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-kacchi-shop.jpg" />
              <div className="relative z-20 rounded-xl bg-[#5E161B]/90 border border-[#F0CF7F] px-4 py-2.5 shadow-2xl text-[#FFF5E2]">
                <p className="font-bn-serif text-xl font-bold text-[#F8DF9C]">
                  {f.isBn ? 'পুরান ঢাকার শাহী বউভাত' : 'Shahi Boubhat Feast'}
                </p>
                <p className="font-bengali text-[11px]">
                  {f.isBn ? 'কাচ্চি আর বোরহানি ছাড়া যাওয়া মানা!' : 'Authentic Old Dhaka feast awaits!'}
                </p>
              </div>
            </div>

            {/* Panel 6: Full-Bleed Hand-Painted Modern Dhaka Hatirjheel & Metro Rail */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-5 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/modern-dhaka-hatirjheel-night.jpg" />
              <div className="relative z-20 w-full max-w-[300px] space-y-3 mb-14">
                <span className="inline-block rounded-full bg-[#0E263D]/85 border border-[#7AE8E0]/55 px-3 py-0.5 font-bengali text-[10px] font-semibold text-[#A3F5EE]">
                  {f.isBn ? 'আধুনিক ঢাকা · হাতিরঝিল ও মেট্রোরেল' : 'Modern Dhaka · Hatirjheel & Metro'}
                </span>
                {f.showPhotos ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    {props.media!.slice(0, 4).map((m, i) => (
                      <div key={m.id} className={`bg-white p-1 pb-3 shadow-xl ${i % 2 === 0 ? '-rotate-2' : 'rotate-2'}`}>
                        <img src={m.url} alt="" className="h-24 w-full object-cover" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#0F243D]/78 border border-[#FFE8A3]/45 backdrop-blur-sm p-4 rounded-xl text-[#FFF6E0] space-y-2 shadow-2xl">
                    <h3 className="font-bn-serif text-xl font-bold text-[#FFE8A3]">
                      {f.isBn ? 'পুরান থেকে আধুনিক ঢাকা' : 'Our Dhaka Milestones'}
                    </h3>
                    <div className="flex flex-wrap justify-center gap-1.5 font-bengali text-[10.5px]">
                      {(f.isBn
                        ? ['টিএসসি · ২০২২', 'ধানমন্ডি লেক · ২০২৩', 'কার্জন হল · ২০২৪', 'হাতিরঝিল · ২০২৬']
                        : ['TSC · 2022', 'Dhanmondi Lake · 2023', 'Curzon Hall · 2024', 'Hatirjheel · 2026']
                      ).map((tag) => (
                        <span key={tag} className="rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Panel 7: Terracotta Facade + Red Postbox Wishes */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-terracotta.jpg" />
              <img src="/images/cutouts/postbox.png" alt="Postbox" className="absolute right-4 bottom-20 h-32 w-auto object-contain drop-shadow-xl z-20" />
              <div className="relative z-20 mt-16 space-y-3 pr-10">
                <h3 className="font-bn-serif text-3xl font-bold text-[#6E1A1F] drop-shadow-sm">
                  {f.isBn ? 'শুভকামনা জানান' : 'Send Your Wishes'}
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenSheet('wish')}
                  className="bg-[#6E1A1F] px-5 py-2 font-bengali text-xs font-bold text-[#FFF7E8] shadow-xl hover:bg-[#521216]"
                >
                  {f.isBn ? 'তুমি চিঠি লিখুন' : 'Write a Wish'}
                </button>
              </div>
            </div>

            {/* Panel 8: Sage Farewell Facade ("দেখা হবে!") */}
            <div className="relative h-full w-[12.5%] flex flex-col items-center justify-center px-6 text-center pb-28">
              <PaintedFacadeBackdrop src="/images/premium/old-dhaka-facade-cream.jpg" wash="rgba(186,208,180,0.42)" />
              <div className="relative z-20 mt-16 space-y-3">
                <h3 className="font-bn-serif text-4xl font-bold text-[#5E1A1E] drop-shadow-sm">
                  {f.isBn ? 'দেখা হবে!' : 'See You There!'}
                </h3>
                <p className="font-bn-serif text-lg font-bold text-[#3C462C]">{f.coupleNames}</p>
                <button
                  type="button"
                  onClick={() => onOpenSheet('rsvp')}
                  className="bg-[#6E1A1F] px-6 py-2 font-bengali text-xs font-bold text-[#FFF7E8] shadow-xl hover:bg-[#521216]"
                >
                  {f.isBn ? 'উপস্থিতি জানান (RSVP)' : 'Confirm RSVP'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Fixed foreground hand-painted Dhaka floral rickshaw couple */}
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-30">
            <motion.img
              src="/images/premium/dhaka-floral-rickshaw-couple.png"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt="Couple riding Dhaka floral rickshaw"
              animate={{ y: [0, -3, 0], rotate: [-0.6, 0.6, -0.6] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              className="h-36 w-auto object-contain drop-shadow-[0_10px_18px_rgba(40,20,10,0.45)]"
            />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-[#4E2C18]/25 z-40">
            <motion.div style={{ width: progressWidth }} className="h-full bg-[#7A1E24]" />
          </div>
        </div>
      </div>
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
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const progressRef = React.useRef(0);

  useIsolateScrollContainer(frameRef, scrollRef, true, opened);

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
      ref={frameRef}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#D6B990] bg-[#EDD7B8] ${frameClass(props)}`}
    >
      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/95 border border-[#DEC9B3] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>EN</button>
        </div>
      </div>

      {!opened ? (
        <div className="relative h-full w-full overflow-hidden">
          <motion.img
            src="/images/premium/old-dhaka-alley-cover.jpg"
            alt="Sunlit Old Dhaka Alleyway"
            initial={{ scale: 1.06 }}
            animate={{ scale: [1.06, 1.0, 1.06] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#2A1508]/25 via-transparent to-[#2B1408]/78" />
          <ThreeStoryCanvas variant="dhaka-twilight" progressRef={progressRef} className="z-0 opacity-60" />
          <div className="relative z-10 h-full flex flex-col items-center justify-end pb-14 px-6 text-center space-y-3">
            <span className="rounded-full bg-[#5A1E1E]/85 border border-[#F0CF7F]/70 px-3.5 py-1 font-bengali text-[11px] font-bold text-[#FDE6B0] backdrop-blur-sm">
              {f.isBn ? 'পুরান ঢাকা থেকে আধুনিক ঢাকা' : 'Old Dhaka to Modern Dhaka'}
            </span>
            <h2 className="font-bn-serif text-4xl font-bold text-[#FFF9EE] drop-shadow-lg">{f.coupleNames}</h2>
            <p className="font-bengali text-xs text-[#FBE8C6] drop-shadow">{f.dateText}</p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                props.onAudioUnlock?.();
                setOpened(true);
              }}
              className="rounded-full bg-gradient-to-r from-[#8E2228] to-[#5E1418] border border-[#E6C577] px-7 py-2.5 font-bengali text-xs font-bold text-[#FFF7E8] shadow-2xl"
            >
              {f.isBn ? 'গলিতে প্রবেশ করুন →' : 'Enter the Lane →'}
            </motion.button>
          </div>
        </div>
      ) : (
        <OldDhakaPanoramaBody
          props={props}
          f={f}
          scrollRef={scrollRef}
          progressRef={progressRef}
          onOpenSheet={setSheet}
        />
      )}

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
/*  ENGINE 3: আমাদের খাতা — Tactile Flatlay Cover + Watercolor Scrapbook       */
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
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const progressRef = React.useRef(0);
  useIsolateScrollContainer(frameRef, scrollRef, true, opened);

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
        label: f.isBn
          ? ['টিএসসি-তে প্রথম চা · ২০২২', 'ধানমন্ডি লেকের বৃষ্টি · ২০২৩', 'হাতিরঝিলে নতুন ঠিকানা · ২০২৬'][i]
          : ['First Tea at TSC · 2022', 'Rain at Dhanmondi Lake · 2023', 'New Home · 2026'][i],
        contain: false,
      }))
    : [
        { src: '/images/premium/watercolor-ahsan-manzil.jpg', label: f.isBn ? 'আহসান মঞ্জিলে বিকেল · ২০২২' : 'Afternoon at Ahsan Manzil · 2022', contain: false },
        { src: '/images/props/vintage-gramophone-books.png', label: f.isBn ? 'টিএসসি-তে প্রথম চা · ২০২৩' : 'First Tea at TSC · 2023', contain: true },
        { src: f.culture.seated, label: f.isBn ? 'নতুন ঠিকানা · ২০২৬' : 'New Chapter · 2026', contain: true },
      ];

  const menuItems = f.isBn
    ? ['কাচ্চি বিরিয়ানি', 'চিকেন রোস্ট', 'বিফ রেজালা', 'বোরহানি', 'শাহী জর্দা']
    : ['Kacchi Biryani', 'Chicken Roast', 'Beef Rezala', 'Borhani', 'Shahi Zorda'];

  return (
    <div
      ref={frameRef}
      style={{ perspective: 1200 }}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#C7AC82] kraft-paper-canvas ${frameClass(props)}`}
    >
      <ThreeStoryCanvas variant="kraft-bokeh" progressRef={progressRef} className="z-10 opacity-75" />

      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/92 border border-[#D4BC96] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A1E1E] text-[#FFFDF8]' : 'text-[#5A3A30]'}`}>EN</button>
        </div>
      </div>

      {props.onAudioUnlock && (
        <button
          type="button"
          onClick={props.onAudioUnlock}
          aria-label="Play music"
          className="absolute bottom-3.5 left-3.5 z-40 flex h-8 w-8 items-center justify-center rounded-full bg-[#6E1F23] text-[#FFF6E6] shadow-md"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      )}

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="khata-cover"
            exit={{ rotateY: -95, opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
            className="relative z-20 h-full w-full cursor-pointer origin-left overflow-hidden"
          >
            <img
              src="/images/premium/kraft-diary-cover.jpg"
              alt="Handcrafted Leather Scrapbook Journal"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#2D1A0E]/55" />
            <div className="relative z-10 h-full flex flex-col items-center justify-between py-12 px-6 text-center">
              <span className="rounded-full bg-[#FCF6EA]/90 border border-[#C7AC82] px-4 py-1 font-bengali text-[11px] font-bold text-[#5A321F] shadow">
                {f.isBn ? 'আমাদের খাতা · স্ক্র্যাপবুক' : 'Amader Khata · Scrapbook'}
              </span>
              <div className="space-y-2.5">
                <h2 className="font-bn-serif text-3xl font-bold text-[#FFF7E6] drop-shadow-lg">
                  {f.coupleNames}
                </h2>
                <span className="inline-block rounded-full bg-[#6E1F23]/92 border border-[#E6C577] px-5 py-2 font-bengali text-xs font-bold text-[#FFF5E2] shadow-xl">
                  {f.isBn ? 'খাতাটি খুলতে স্পর্শ করুন →' : 'Tap to open diary →'}
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="khata-body"
            ref={scrollRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="relative z-20 h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
            onScroll={(e) => updateProgressFromScroll(e.currentTarget, progressRef)}
          >
            {/* 1. Meet the Bride & Groom */}
            <section className="px-6 pt-14 pb-10 text-center space-y-4">
              <h2 className="font-bn-serif text-3xl font-bold text-[#6E1F23] leading-snug">
                {f.isBn ? 'দেখা হোক\nবর আর কনের সাথে' : 'Meet the\nBride & Groom'}
              </h2>
              <motion.img
                src={f.culture.standing}
                alt={f.coupleNames}
                className="mx-auto h-64 w-auto object-contain sticker-cutout"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4.5, repeat: Infinity }}
              />
            </section>

            {/* 2. Partner Personality Spreads */}
            <section className="relative px-6 py-12 text-center space-y-2 overflow-hidden">
              <Coffee className="absolute left-6 top-20 h-9 w-9 p-1.5 rounded-full bg-white text-[#6B4423] shadow-md -rotate-12" />
              <Headphones className="absolute right-6 top-24 h-9 w-9 p-1.5 rounded-full bg-white text-[#7E292E] shadow-md rotate-12" />
              <Camera className="absolute left-7 bottom-14 h-9 w-9 p-1.5 rounded-full bg-white text-[#4E382A] shadow-md rotate-6" />
              <Star className="absolute right-8 bottom-16 h-9 w-9 p-1.5 rounded-full bg-white text-[#C48C28] fill-[#C48C28] shadow-md -rotate-6" />
              <h3 className="font-bn-serif text-4xl font-bold text-[#6E1F23]">{f.partnerA}</h3>
              <p className="font-bengali text-xs font-semibold text-[#5E3A24]">
                {f.isBn ? 'সবার প্রিয় · ঢাকার লাল চা ও গল্পপ্রেমী' : 'Storyteller · Dhaka Tea & Music Lover'}
              </p>
              <img
                src={f.culture.seated}
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
                alt={f.partnerA}
                className="mx-auto h-40 w-auto object-contain sticker-cutout pt-2"
              />
            </section>

            <section className="px-6 pb-12 text-center space-y-1.5">
              <Heart className="mx-auto h-5 w-5 text-[#7E292E] fill-[#7E292E]" />
              <h3 className="font-bn-serif text-3xl font-bold text-[#7A2028]">{f.partnerB}</h3>
              <p className="font-bengali text-xs font-semibold text-[#5E3A24]">
                {f.isBn ? 'ঘরের প্রাণ · হাসিখুশি ও স্বপ্নবাজ' : 'Pure Sunshine · Dreamer & Bookworm'}
              </p>
            </section>

            {/* 3. Dhaka Memories Polaroids */}
            <section className="px-6 py-10 space-y-4">
              <h3 className="text-center font-bn-serif text-3xl font-bold text-[#6E1F23]">
                {f.isBn ? 'আমাদের ঢাকার গল্প' : 'Our Dhaka Story'}
              </h3>
              <div className="space-y-5 max-w-[270px] mx-auto">
                {polaroids.map((p, i) => (
                  <motion.div
                    key={p.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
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
                    <p className="mt-2 text-center font-bengali text-[11px] font-bold text-[#5A321F]">{p.label}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* 4. Jagged Torn-Edge Card with Botanical Leaves & Scratch Reveal */}
            <section className="px-5 py-12 flex justify-center">
              <div className="relative w-full max-w-[305px]">
                <BotanicalTornCardLeaves />
                <div className="relative z-10 bg-[#FCF7EC] jagged-torn-sheet px-5 py-9 text-center space-y-4 shadow-2xl">
                  <h3 className="font-bn-serif text-2xl font-bold text-[#6E1F23]">{f.coupleNames}</h3>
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
              </div>
            </section>

            {/* 5. Spiral Notebook Akd Page with Hand-Painted Velvet Ring Box */}
            <section className="px-4 py-10">
              <div className="relative rounded-r-xl notebook-ruled pl-9 pr-5 py-8 shadow-2xl text-center space-y-3 border border-[#D4BA92]">
                <SpiralHolesStrip />
                <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">{f.eventTitle}</h3>
                <p className="font-bengali text-[11px] text-[#6B4A34]">
                  {f.isBn ? 'দুটি পরিবারের মেলবন্ধন' : 'The uniting of two families'}
                </p>
                <img
                  src="/images/premium/watercolor-velvet-ringbox.png"
                  alt="Velvet Wedding Ring Box"
                  className="mx-auto h-32 w-auto object-contain sticker-cutout my-1"
                />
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

            {/* 6. Modern Dhaka Hatirjheel Reception VIP Ticket Band */}
            <section className="relative px-5 py-14 text-center space-y-5 overflow-hidden">
              <img
                src="/images/premium/modern-dhaka-hatirjheel-night.jpg"
                alt="Hatirjheel Modern Dhaka"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[#0A192D]/50" />
              <div className="relative z-10 space-y-4">
                <h3 className="font-bn-serif text-4xl font-bold text-[#FFE9A8] drop-shadow">
                  {f.isBn ? 'রিসেপশন' : 'Reception'}
                </h3>
                <div className="relative mx-auto max-w-[290px] rotate-1 bg-[#F5EBD7] text-[#4E1B16] px-5 py-4 shadow-2xl border-2 border-[#D4AF6A] overflow-hidden">
                  <div className="pointer-events-none absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#10263D]" />
                  <div className="pointer-events-none absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#10263D]" />
                  <p className="font-mono text-[9px] tracking-[0.25em] text-[#8E622A]">DHAKA VIP PASS · ADMIT ONE</p>
                  <p className="mt-1 font-bn-serif text-lg font-bold">{f.dateText}</p>
                  <p className="font-bengali text-[11px] text-[#6B4630]">{f.timeText} · {f.venueText}</p>
                </div>
                <img src={f.culture.standing} alt={f.coupleNames} className="mx-auto h-40 w-auto object-contain sticker-cutout pt-2" />
              </div>
            </section>

            {/* 7. Hand-Painted Banana-Leaf & Terracotta Kacchi Feast Menu */}
            <section className="relative px-5 py-12 text-center space-y-3 overflow-hidden">
              <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F23]">
                {f.isBn ? 'বউভাত' : 'Boubhat'}
              </h3>
              <p className="font-bengali text-xs text-[#5E3A24]">{f.dateText} · {f.venueText}</p>
              <img
                src="/images/premium/watercolor-banana-leaf-feast.png"
                alt="Banana Leaf Kacchi Feast"
                className="mx-auto h-44 w-auto object-contain drop-shadow-xl"
              />
              <div className="mx-auto max-w-[240px] bg-[#FCF7EC] jagged-torn-sheet px-5 py-5 shadow-xl text-left space-y-1.5">
                <p className="font-bn-serif text-xl font-bold text-[#2B4E33]">
                  {f.isBn ? 'আজকের মেনু' : "Today's Menu"}
                </p>
                {menuItems.map((m) => (
                  <p key={m} className="font-bengali text-xs font-semibold text-[#4A321F]">
                    • {m}
                  </p>
                ))}
              </div>
            </section>

            {/* 8. Spiral Notebook RSVP */}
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

            {/* 9. Espresso Farewell */}
            <section className="px-6 py-14 text-center space-y-3 bg-[#3B2214] text-[#FFF5E2]">
              <img src={f.culture.standing} alt={f.coupleNames} className="mx-auto h-44 w-auto object-contain sticker-cutout" />
              <h3 className="font-bn-serif text-3xl font-bold text-[#F5D78C]">{f.isBn ? 'ধন্যবাদ' : 'Thank You'}</h3>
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
