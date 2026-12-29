'use client';

import * as React from 'react';
import { motion, useScroll, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Volume2,
  Sparkles,
  ArrowUp,
  Send,
} from 'lucide-react';
import { getCultureAssets } from './cultureAssets';
import {
  splitCoupleNames,
  useIsolateScrollContainer,
} from './StorytellingHelpers';
import { ThreeStoryCanvas } from './ThreeStoryCanvas';
import { ScratchRevealDateCard } from './ScratchRevealDateCard';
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

function useThemeFields(props: DioramaInvitationProps, lang: 'bn' | 'en') {
  const isBn = lang === 'bn';
  const culture = getCultureAssets(props.design.cultureTheme);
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
      ? 'আমাদের জীবনের এই রাজকীয় সন্ধ্যায় আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।'
      : 'Join us beneath glowing lanterns for an unforgettable evening of love, melody, and blessings.');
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
            { title: culture.receptionTitleBn, time: 'রাত ৮:৩০', description: venueText },
          ]
        : [
            { title: 'Holud & Mehendi', time: '4:30 PM', description: 'Dhanmondi Courtyard' },
            { title: culture.ceremonyTitleEn, time: '7:30 PM', description: venueText },
            { title: culture.receptionTitleEn, time: '8:30 PM', description: venueText },
          ];
  return {
    isBn,
    culture,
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

/* ========================================================================== */
/*  THEME A: রাজকীয় মখমল (Royal Velvet Curtains + Gold Scratch Reveal)       */
/* ========================================================================== */
export function RoyalVelvetScratchEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const [opened, setOpened] = React.useState(Boolean(props.defaultOpen));
  const f = useThemeFields(props, lang);
  const countdown = useBareCountdown(props.eventDate, props.eventTime);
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

  const handleSaveCal = () => {
    downloadEventIcs({
      title: `${f.coupleNames} — ${f.eventTitle}`,
      description: f.messageText,
      location: `${f.venueText}, ${f.addressText}`,
      eventDate: props.eventDate,
      eventTime: props.eventTime,
    });
    toast.success(f.isBn ? 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে!' : 'Calendar invite (.ics) downloaded!');
  };

  return (
    <div
      ref={frameRef}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#C99B3B]/70 bg-[#26090F] ${frameClass(props)}`}
    >
      {/* Top-right বাং | EN pill */}
      <div className="pointer-events-none absolute right-3 top-3 z-50">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/95 border border-[#D4AF6A] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#5A141E] text-[#FFFDF8]' : 'text-[#5A2D28]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#5A141E] text-[#FFFDF8]' : 'text-[#5A2D28]'}`}>EN</button>
        </div>
      </div>

      {props.onAudioUnlock && (
        <button
          type="button"
          onClick={props.onAudioUnlock}
          aria-label="Play music"
          className="absolute bottom-3.5 right-3.5 z-50 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5C16E]/60 bg-[#3B0F18]/90 text-[#F8DF9C] shadow-lg"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Three.js 3D rising paper fanush lanterns */}
      <ThreeStoryCanvas variant="festival-lanterns" progressRef={progressRef} className="z-10 opacity-75" />

      {/* Continuous Royal Scroll Canvas (visible behind parting curtains) */}
      <div
        ref={scrollRef}
        className="relative z-20 h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
        style={{
          background:
            'radial-gradient(circle at 50% 10%, #5B1722 0%, #310B12 46%, #18050A 100%)',
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          progressRef.current = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
        }}
      >
        <div className="relative pb-12 text-[#FFF3D8]">
          {/* Section 1: Swaying Golden Chandelier & Royal Monogram */}
          <section className="relative px-6 pt-12 pb-10 text-center space-y-4">
            <motion.svg
              viewBox="0 0 180 90"
              className="mx-auto w-36 h-18 origin-top drop-shadow-[0_0_24px_rgba(248,214,126,0.5)]"
              animate={{ rotate: [-2.2, 2.2, -2.2] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <line x1="90" y1="0" x2="90" y2="28" stroke="#E5C06A" strokeWidth="2.5" />
              <path d="M24 54 Q90 24 156 54" stroke="#E5C06A" strokeWidth="2.5" fill="none" />
              <path d="M48 64 Q90 36 132 64" stroke="#F8E2A8" strokeWidth="2" fill="none" />
              {[28, 60, 90, 120, 152].map((cx) => (
                <circle key={cx} cx={cx} cy={cx === 90 ? 64 : 54} r="5.5" fill="#FFF3C4" />
              ))}
            </motion.svg>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-bengali text-xs font-semibold tracking-wider text-[#F0CF7F]"
            >
              {f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="font-bn-serif text-4xl font-bold gold-shimmer-text leading-tight"
            >
              {f.coupleNames}
            </motion.h2>
            <img
              src={f.culture.seated}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              alt={f.coupleNames}
              className="mx-auto h-48 w-auto object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
            />
            <p className="font-bengali text-xs text-[#F2DFBC]/90 leading-relaxed max-w-[280px] mx-auto">
              {f.messageText}
            </p>
          </section>

          {/* Section 2: Interactive Gold-Foil Scratch-to-Reveal Date Card */}
          <section className="px-5 py-8 text-center space-y-3">
            <p className="font-bengali text-xs font-bold uppercase tracking-[0.18em] text-[#F0CF7F]">
              {f.isBn ? 'বিশেষ তারিখ জানুন' : 'Reveal Our Date'}
            </p>
            <ScratchRevealDateCard
              dateText={f.dateText}
              subtitle={f.eventTitle}
              coupleNames={f.coupleNames}
              isBn={f.isBn}
            />
          </section>

          {/* Section 3: Live Countdown */}
          <section className="px-6 py-8 text-center space-y-3">
            <div className="grid grid-cols-4 gap-2.5 max-w-[290px] mx-auto">
              {[
                { val: countdown.days, bn: 'দিন', en: 'Days' },
                { val: countdown.hours, bn: 'ঘণ্টা', en: 'Hrs' },
                { val: countdown.minutes, bn: 'মিনিট', en: 'Min' },
                { val: countdown.seconds, bn: 'সেকেন্ড', en: 'Sec' },
              ].map((u) => {
                const s = String(u.val).padStart(2, '0');
                return (
                  <div key={u.en} className="rounded-xl border border-[#DFBE74]/40 bg-white/5 py-2.5 backdrop-blur-sm">
                    <p className="font-bn-serif text-2xl font-bold text-[#F9E1A2] tabular-nums">
                      {f.isBn ? toBengaliDigits(s) : s}
                    </p>
                    <p className="font-bengali text-[10px] text-[#E9D7B8] mt-0.5">
                      {f.isBn ? u.bn : u.en}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 4: Modern Dhaka Hatirjheel Illuminated Twilight Banquet */}
          <section className="relative mx-4 my-4 overflow-hidden rounded-2xl border border-[#E5C16E]/45 shadow-2xl">
            <img
              src="/images/premium/modern-dhaka-hatirjheel-night.jpg"
              alt="Hatirjheel Modern Dhaka"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/92 via-[#0B172B]/45 to-[#0B172B]/30" />
            <div className="relative z-10 px-5 py-10 text-center space-y-3">
              <Sparkles className="mx-auto h-5 w-5 text-[#F8DF9C]" />
              <h3 className="font-bn-serif text-2xl font-bold text-[#FFF3D8]">
                {f.venueText}
              </h3>
              <p className="font-bengali text-xs text-[#E8EEF5]">{f.addressText}</p>
              <p className="font-bengali text-xs font-semibold text-[#F6D789]">
                {f.dateText} · {f.timeText}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <a
                  href={f.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#DFB864] px-4 py-1.5 font-bengali text-[11px] font-bold text-[#2A1708]"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {f.isBn ? 'ম্যাপ দেখুন' : 'View Map'}
                </a>
                <button
                  type="button"
                  onClick={handleSaveCal}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F0CF7F]/65 bg-black/35 px-4 py-1.5 font-bengali text-[11px] font-semibold text-[#FFF4DC]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  {f.isBn ? 'ক্যালেন্ডারে রাখুন' : 'Add to Calendar'}
                </button>
              </div>
            </div>
          </section>

          {/* Section 5: Staggered Royal Event Schedule */}
          <section className="px-5 py-8 space-y-3">
            <h3 className="text-center font-bn-serif text-2xl font-bold text-[#F5D78C]">
              {f.isBn ? 'অনুষ্ঠানসূচি' : 'Celebration Timeline'}
            </h3>
            <div className="space-y-2.5">
              {f.schedule.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -18 : 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ type: 'spring', stiffness: 150, damping: 20, delay: i * 0.08 }}
                  className="rounded-xl border border-[#DFBE74]/35 bg-white/[0.06] px-4 py-3 flex items-center justify-between gap-2 backdrop-blur-sm"
                >
                  <div>
                    <p className="font-bengali text-sm font-bold text-[#FFF3D8]">{item.title}</p>
                    <p className="font-bengali text-[11px] text-[#E6D1AE]/80">{item.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#DFB864]/20 border border-[#DFB864]/45 px-2.5 py-0.5 font-bengali text-[10.5px] font-semibold text-[#F8DF9C]">
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Optional Gilded Gallery */}
          {f.showPhotos && (
            <section className="px-5 py-6 space-y-3">
              <h3 className="text-center font-bn-serif text-2xl font-bold text-[#F5D78C]">
                {f.isBn ? 'স্মৃতির গ্যালারি' : 'Gallery'}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {props.media!.slice(0, 4).map((m) => (
                  <img
                    key={m.id}
                    src={m.url}
                    alt=""
                    className="h-28 w-full object-cover rounded-lg border-2 border-[#DFBE74]/55 shadow-lg"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Section 6: Royal RSVP */}
          <section className="px-5 py-8 text-center space-y-3">
            <h3 className="font-bn-serif text-2xl font-bold text-[#F5D78C]">
              {f.isBn ? 'আপনার উপস্থিতি নিশ্চিত করুন' : 'Confirm Your Attendance'}
            </h3>
            {done ? (
              <div className="rounded-2xl border border-[#DFBE74]/45 bg-white/10 p-5 space-y-1.5">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#A3E4B5]" />
                <p className="font-bn-serif text-lg font-bold text-[#FFF3D8]">
                  {f.isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}
                </p>
              </div>
            ) : (
              <form onSubmit={submitRsvp} className="space-y-3 max-w-[290px] mx-auto">
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={f.isBn ? 'আপনার নাম *' : 'Your Name *'}
                  className="w-full rounded-xl border border-[#DFBE74]/45 bg-white/10 px-3.5 py-2.5 font-bengali text-xs text-[#FFF6E0] placeholder:text-[#E5D3B3]/60 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes, Coming' },
                    { id: 'not_attending' as AttendanceStatus, bn: 'পারছি না', en: "Can't Make It" },
                  ] as const).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setChoice(o.id)}
                      className={`rounded-xl border py-2 font-bengali text-xs font-semibold transition-all ${
                        choice === o.id
                          ? 'bg-[#DFB864] border-[#DFB864] text-[#2A1708]'
                          : 'bg-white/5 border-[#DFBE74]/40 text-[#F6E2AD]'
                      }`}
                    >
                      {f.isBn ? o.bn : o.en}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-gradient-to-r from-[#E4BF66] to-[#B8882C] py-2.5 font-bengali text-xs font-bold text-[#261606] shadow-lg flex items-center justify-center gap-1.5"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {f.isBn ? 'জানিয়ে দিন' : 'Send RSVP'}
                </button>
              </form>
            )}
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pt-2 inline-flex items-center gap-1 font-bengali text-[10.5px] text-[#F0CF7F] underline underline-offset-4"
            >
              <ArrowUp className="h-3 w-3" />
              {f.isBn ? 'শুরুতে ফিরে যান' : 'Back to top'}
            </button>
          </section>
        </div>
      </div>

      {/* Dramatic Parting Crimson Velvet Curtains Gate */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="velvet-curtains"
            className="absolute inset-0 z-40 flex overflow-hidden cursor-pointer"
            onClick={() => {
              props.onAudioUnlock?.();
              setOpened(true);
            }}
            exit={{ opacity: 0, transition: { delay: 0.72, duration: 0.3 } }}
          >
            {/* Left Velvet Curtain */}
            <motion.div
              className="relative h-full w-1/2 border-r-2 border-[#E5C06A]/75 shadow-[12px_0_32px_rgba(0,0,0,0.6)]"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #5B101C 0px, #7A1828 16px, #470B15 32px, #681321 48px)',
              }}
              initial={{ x: 0 }}
              exit={{ x: '-102%' }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                animate={{ rotate: [-5, 5, -5] }}
                transition={{ duration: 3.4, repeat: Infinity }}
                className="absolute right-2 top-[48%] h-14 w-3 rounded-b-full bg-gradient-to-b from-[#F5D686] to-[#A67822] origin-top shadow-md"
              />
            </motion.div>

            {/* Right Velvet Curtain */}
            <motion.div
              className="relative h-full w-1/2 border-l-2 border-[#E5C06A]/75 shadow-[-12px_0_32px_rgba(0,0,0,0.6)]"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #681321 0px, #470B15 16px, #7A1828 32px, #5B101C 48px)',
              }}
              initial={{ x: 0 }}
              exit={{ x: '102%' }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                animate={{ rotate: [5, -5, 5] }}
                transition={{ duration: 3.4, repeat: Infinity }}
                className="absolute left-2 top-[48%] h-14 w-3 rounded-b-full bg-gradient-to-b from-[#F5D686] to-[#A67822] origin-top shadow-md"
              />
            </motion.div>

            {/* Center Illuminated Gold Seal Medallion */}
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none"
              exit={{ scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="h-24 w-24 rounded-full border-2 border-[#F5D686] bg-gradient-to-br from-[#8F1F2D] to-[#460B15] shadow-[0_0_48px_rgba(245,214,134,0.6)] flex items-center justify-center">
                <span className="font-bn-serif text-xl font-bold text-[#FFF3D6]">{f.sealText}</span>
              </div>
              <p className="mt-4 font-bn-serif text-2xl font-bold text-[#FFF3D8] drop-shadow-lg">
                {f.coupleNames}
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#F5D686]/80 bg-[#2C080F]/80 px-5 py-2 font-bengali text-xs font-bold text-[#FCE2A2] shadow-lg backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {f.isBn ? 'মখমল পর্দা খুলতে স্পর্শ করুন' : 'Tap to part velvet curtains'}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========================================================================== */
/*  THEME B: দুষ্টু মিষ্টি (Playful Dhaka Love Comic + Rickshaw + Scratch)      */
/* ========================================================================== */
export function DushtuMishtiComicEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(
    props.languageMode === 'en' ? 'en' : 'bn'
  );
  const f = useThemeFields(props, lang);
  const toast = useToast();

  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  useIsolateScrollContainer(frameRef, scrollRef, true, 'dushtu');

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });
  const rickshawX = useTransform(smooth, [0.15, 0.65], [-36, 36]);
  const planeX = useTransform(smooth, [0, 0.5], [-30, 320]);
  const planeY = useTransform(smooth, [0, 0.5], [0, -34]);

  const [choice, setChoice] = React.useState<AttendanceStatus>('attending');
  const [guestName, setGuestName] = React.useState('');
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

  const bubbles = f.isBn
    ? [
        { side: 'left', who: f.partnerA, text: 'এই, আজ বিকেলে টিএসসি-তে এক কাপ লাল চা খাবে?' },
        { side: 'right', who: f.partnerB, text: 'শুধু চা? ধানমন্ডির ফুচকা ছাড়া কিন্তু যাবো না!' },
        { side: 'left', who: f.partnerA, text: 'আচ্ছা... সারাজীবন একসাথে চা-ফুচকা খেলে কেমন হয়?' },
        { side: 'right', who: f.partnerB, text: 'কবুল! কিন্তু কাচ্চিও খাওয়াতে হবে!' },
      ]
    : [
        { side: 'left', who: f.partnerA, text: 'Hey, fancy a cup of red tea at TSC this evening?' },
        { side: 'right', who: f.partnerB, text: 'Only tea? Not without Dhanmondi fuchka!' },
        { side: 'left', who: f.partnerA, text: 'Okay… what about tea & fuchka for life?' },
        { side: 'right', who: f.partnerB, text: 'Yes! (Plus Shahi Kacchi at the wedding!)' },
      ];

  return (
    <div
      ref={frameRef}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#E2BFA6] bg-[#FFF8EE] ${frameClass(props)}`}
      style={{
        backgroundImage: 'radial-gradient(#E3C7AC 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      <div className="pointer-events-none absolute right-3 top-3 z-40">
        <div className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFDF8]/95 border border-[#DFC0A0] p-0.5 shadow-sm">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-2.5 py-0.5 font-bengali text-[10px] font-semibold ${f.isBn ? 'bg-[#B33939] text-[#FFFDF8]' : 'text-[#5A342B]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${!f.isBn ? 'bg-[#B33939] text-[#FFFDF8]' : 'text-[#5A342B]'}`}>EN</button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="relative h-full w-full overflow-y-auto overscroll-contain scrollbar-none"
      >
        <div className="relative pb-12 px-5 pt-12 space-y-8">
          {/* Gliding Paper Airplane */}
          <motion.div
            style={{ x: planeX, y: planeY }}
            className="pointer-events-none absolute top-14 left-2 z-20 text-[#C0392B]"
          >
            <Send className="h-5 w-5 rotate-12" />
          </motion.div>

          {/* Header */}
          <section className="text-center space-y-2 pt-2">
            <span className="inline-block rounded-full bg-[#FDE4B8] border border-[#E5B65D] px-3.5 py-1 font-bengali text-[10.5px] font-bold text-[#7A3F0D]">
              {f.isBn ? 'দুষ্টু মিষ্টি · আমাদের খুনসুটির গল্প' : 'Dushtu Mishti · Our Playful Story'}
            </span>
            <h2 className="font-bn-serif text-3xl font-bold text-[#8E1F2A]">
              {f.coupleNames}
            </h2>
            <p className="font-bengali text-xs text-[#6B4A38]">
              {f.isBn ? 'স্ক্রল করে পড়ুন আমাদের চ্যাট!' : 'Scroll down to read our chat!'}
            </p>
          </section>

          {/* Animated Dhaka Comic Speech Bubbles */}
          <section className="space-y-3.5">
            {bubbles.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.85, x: b.side === 'left' ? -24 : 24 }}
                whileInView={{ opacity: 1, scale: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: 'spring', stiffness: 210, damping: 18 }}
                className={`flex flex-col ${b.side === 'left' ? 'items-start' : 'items-end'}`}
              >
                <span className="mb-1 px-2 font-bengali text-[10px] font-bold text-[#7A543E]">
                  {b.who}
                </span>
                <div
                  className={`max-w-[84%] rounded-2xl border-2 px-4 py-3 font-bengali text-xs font-semibold shadow-[3px_4px_0_#3A241A] ${
                    b.side === 'left'
                      ? 'bg-[#FFFDF8] border-[#3A241A] text-[#3A241A] rounded-tl-none'
                      : 'bg-[#FDE2E0] border-[#7E1F2A] text-[#5E1620] rounded-tr-none'
                  }`}
                >
                  {b.text}
                </div>
              </motion.div>
            ))}
          </section>

          {/* Gliding Hand-Painted Dhaka Floral Rickshaw Cutout */}
          <section className="py-4 text-center overflow-hidden">
            <motion.div style={{ x: rickshawX }} className="inline-block">
              <img
                src="/images/premium/dhaka-floral-rickshaw-couple.png"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
                alt="Dhaka Floral Rickshaw Couple"
                className="mx-auto h-48 w-auto object-contain drop-shadow-xl"
              />
            </motion.div>
            <p className="mt-2 font-bengali text-[11px] font-bold text-[#8E1F2A]">
              {f.isBn ? 'রিকশায় চড়েই শুরু আমাদের নতুন যাত্রা!' : 'Riding into forever on a floral Dhaka rickshaw!'}
            </p>
          </section>

          {/* Gold-Foil Scratch-to-Reveal Wedding Date */}
          <section className="space-y-2 text-center">
            <h3 className="font-bn-serif text-2xl font-bold text-[#8E1F2A]">
              {f.isBn ? 'বিয়ে কবে?' : 'When Is the Big Day?'}
            </h3>
            <ScratchRevealDateCard
              dateText={f.dateText}
              subtitle={f.eventTitle}
              coupleNames={f.coupleNames}
              isBn={f.isBn}
              compact
            />
          </section>

          {/* Playful Schedule Cards */}
          <section className="space-y-2.5">
            <h3 className="text-center font-bn-serif text-2xl font-bold text-[#3A241A]">
              {f.isBn ? 'কবে কোথায় খাওয়া-দাওয়া' : 'Feast & Events'}
            </h3>
            {f.schedule.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border-2 border-[#3A241A] bg-[#FFFDF8] p-3.5 shadow-[3px_3px_0_#C59D3E] flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bengali text-xs font-bold text-[#3A241A]">{item.title}</p>
                  <p className="font-bengali text-[10.5px] text-[#6E513E]">{item.description}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#FCE2B0] border border-[#3A241A] px-2.5 py-0.5 font-bengali text-[10px] font-bold text-[#5A2D0C]">
                  {item.time}
                </span>
              </div>
            ))}
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <a
                href={f.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#3A241A] bg-[#FDE2E0] px-4 py-1.5 font-bengali text-[11px] font-bold text-[#5E1620] shadow-[2px_2px_0_#3A241A]"
              >
                <MapPin className="h-3 w-3" /> {f.isBn ? 'ম্যাপ দেখুন' : 'Map'}
              </a>
              <button
                type="button"
                onClick={() => {
                  downloadEventIcs({
                    title: `${f.coupleNames} — ${f.eventTitle}`,
                    location: f.venueText,
                    eventDate: props.eventDate,
                    eventTime: props.eventTime,
                  });
                  toast.success(f.isBn ? 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে!' : 'Calendar (.ics) downloaded!');
                }}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#3A241A] bg-[#FDE4B8] px-4 py-1.5 font-bengali text-[11px] font-bold text-[#5A2D0C] shadow-[2px_2px_0_#3A241A]"
              >
                <CalendarPlus className="h-3 w-3" /> {f.isBn ? 'ক্যালেন্ডার' : 'Calendar'}
              </button>
            </div>
          </section>

          {/* Comic RSVP */}
          <section className="rounded-2xl border-2 border-[#3A241A] bg-[#FFFDF8] p-4 shadow-[4px_4px_0_#8E1F2A] space-y-3 text-center">
            <h3 className="font-bn-serif text-2xl font-bold text-[#8E1F2A]">
              {f.isBn ? 'দাওয়াত কিন্তু মিস করা যাবে না!' : "Don't Miss the Party!"}
            </h3>
            {done ? (
              <div className="py-4 space-y-1">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#3E6F49]" />
                <p className="font-bn-serif text-lg font-bold text-[#2F4E35]">
                  {f.isBn ? 'হুররে! দেখা হবে!' : 'Yay! See you there!'}
                </p>
              </div>
            ) : (
              <form onSubmit={submitRsvp} className="space-y-2.5">
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={f.isBn ? 'আপনার নাম লিখুন *' : 'Your name *'}
                  className="w-full rounded-xl border-2 border-[#3A241A] bg-[#FFF8EE] px-3 py-2 font-bengali text-xs focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি!', en: 'Count me in!' },
                    { id: 'not_attending' as AttendanceStatus, bn: 'পারছি না', en: 'Sorry, no' },
                  ] as const).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setChoice(o.id)}
                      className={`rounded-xl border-2 border-[#3A241A] py-2 font-bengali text-xs font-bold ${choice === o.id ? 'bg-[#8E1F2A] text-[#FFFDF8]' : 'bg-[#FFFDF8] text-[#3A241A]'}`}
                    >
                      {f.isBn ? o.bn : o.en}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl border-2 border-[#3A241A] bg-[#F5C553] py-2 font-bengali text-xs font-bold text-[#2A1708] shadow-[2px_3px_0_#3A241A] flex items-center justify-center gap-1.5"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {f.isBn ? 'কনফার্ম করুন' : 'Confirm RSVP'}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
