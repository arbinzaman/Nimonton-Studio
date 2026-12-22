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
  Sparkles,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { getCultureAssets } from './cultureAssets';
import {
  DriftingPaperClouds,
  SwayingBotanicalFrame,
  SwayingMarigoldGarlands,
  SwingingPaperLanterns,
  FloatingSkyLanterns,
  SceneWipeTransition,
  SwayingWaxSealTag,
} from './LivingPapercutLayers';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { toBengaliDigits } from '@/lib/utils';
import type { DioramaInvitationProps } from './KagojerGhorDiorama';
import type { AttendanceStatus } from '@/types';

const FIVE_SCENES = 5;

function getFrameClass(props: DioramaInvitationProps) {
  if (props.fullScreenMobile) {
    return 'w-full max-w-none h-[100dvh] rounded-none border-0 shadow-none sm:max-w-[430px] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px] sm:rounded-[1.8rem] sm:border sm:shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  if (props.compact) {
    return 'w-full max-w-[420px] h-[560px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  if (props.embedded) {
    return 'w-full max-w-[420px] h-[78vh] min-h-[600px] max-h-[760px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  return 'w-full max-w-[420px] h-[86vh] min-h-[640px] max-h-[820px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
}

function useLocalizedFields(props: DioramaInvitationProps, lang: 'bn' | 'en') {
  const isBn = lang === 'bn';
  const culture = getCultureAssets(props.design.cultureTheme);
  const loc = isBn ? props.content.bn : props.content.en;
  const coupleNames = loc.coupleNames?.trim() || (isBn ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya');
  const eventTitle = loc.eventTitle?.trim() || (isBn ? culture.ceremonyTitleBn : culture.ceremonyTitleEn);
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
            { title: culture.ceremonyTitleBn, time: 'রাত ৭:৩০', description: 'দোয়া ও শুভক্ষণের শুরু' },
            { title: 'প্রীতিভোজ', time: 'রাত ৮:৩০', description: 'সাদর আপ্যায়ন' },
          ]
        : [
            { title: 'Welcome', time: '6:00 PM', description: 'Reception & live melody' },
            { title: culture.ceremonyTitleEn, time: '7:30 PM', description: 'Vows & blessings' },
            { title: 'Dinner Banquet', time: '8:30 PM', description: 'Evening feast' },
          ];
  return { isBn, culture, coupleNames, eventTitle, dateText, timeText, venueText, addressText, messageText, mapUrl, schedule };
}

function useScenePager(initial = 0, total = FIVE_SCENES, compact = false, onUnlock?: () => void) {
  const [scene, setScene] = React.useState(initial);
  const wheelLock = React.useRef(0);
  const touchStartY = React.useRef<number | null>(null);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    setScene(clamped);
    if (clamped > 0) onUnlock?.();
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (compact) return;
    const now = Date.now();
    if (now - wheelLock.current < 650 || Math.abs(e.deltaY) < 24) return;
    wheelLock.current = now;
    if (e.deltaY > 0 && scene < total - 1) goTo(scene + 1);
    else if (e.deltaY < 0 && scene > 0) goTo(scene - 1);
  };

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (compact || touchStartY.current === null) return;
    const delta = touchStartY.current - (e.changedTouches[0]?.clientY ?? touchStartY.current);
    touchStartY.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0 && scene < total - 1) goTo(scene + 1);
    else if (delta < 0 && scene > 0) goTo(scene - 1);
  };

  return { scene, goTo, onWheel, onTouchStart, onTouchEnd };
}

function StageChrome({
  scene,
  total,
  lang,
  setLang,
  goTo,
  compact,
  fullScreenMobile,
}: {
  scene: number;
  total: number;
  lang: 'bn' | 'en';
  setLang: (l: 'bn' | 'en') => void;
  goTo: (n: number) => void;
  compact?: boolean;
  fullScreenMobile?: boolean;
}) {
  const isBn = lang === 'bn';
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-3 z-50 flex items-center justify-between px-3.5">
        <span className="pointer-events-auto rounded-full bg-[#3D2218]/65 px-2.5 py-1 text-[10px] font-medium text-[#FFF7E8] backdrop-blur-md">
          {isBn ? `${toBengaliDigits(scene + 1)} / ${toBengaliDigits(total)}` : `${scene + 1} / ${total}`}
        </span>
        <div className="pointer-events-auto flex items-center rounded-full bg-[#FFFDF8]/95 p-0.5 shadow-md border border-[#E5D7C0]">
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold ${
              isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'
            }`}
          >
            বাং
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              !isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {!compact && (
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Scene ${i + 1}`}
              className={`rounded-full transition-all border ${
                scene === i
                  ? 'h-4 w-2 bg-[#C5A059] border-[#FFF8EA] shadow'
                  : 'h-2 w-2 bg-[#FFFDF8]/70 border-[#8A6D49]/50 hover:bg-[#C5A059]'
              }`}
            />
          ))}
        </div>
      )}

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
          {scene < total - 1 && (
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
    </>
  );
}

function HangingRsvpPanel({
  slug,
  isPreviewMode,
  isBn,
  dark = false,
  onReplay,
}: {
  slug?: string;
  isPreviewMode?: boolean;
  isBn: boolean;
  dark?: boolean;
  onReplay: () => void;
}) {
  const toast = useToast();
  const [choice, setChoice] = React.useState<AttendanceStatus>('attending');
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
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
        body: {
          guestName: name.trim(),
          phone: phone.trim() || undefined,
          attendanceStatus: choice,
          guestCount: choice === 'not_attending' ? 0 : 1,
          website: '',
        },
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
      <div className={`w-full rounded-2xl border p-5 text-center space-y-2 ${dark ? 'bg-white/10 border-[#D8B465]/40 text-[#FFF5DD]' : 'bg-[#F3F8F1] border-[#C5D6BE] text-[#2F4E35]'}`}>
        <CheckCircle2 className="mx-auto h-9 w-9" />
        <p className="font-bn-serif text-lg font-bold">{isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}</p>
        <p className="font-bengali text-xs opacity-90">{isBn ? 'আপনার উপস্থিতির বার্তা সংরক্ষিত হয়েছে।' : 'Your RSVP response is saved.'}</p>
        <button
          type="button"
          onClick={onReplay}
          className="mt-2 inline-flex items-center gap-1 rounded-full border border-current/30 px-3.5 py-1 font-bengali text-[11px]"
        >
          <RotateCcw className="h-3 w-3" /> {isBn ? 'আবার দেখুন' : 'Replay'}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex items-start justify-center gap-4">
        {([
          { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes, Attending', sway: [-3, 3, -3] },
          { id: 'not_attending' as AttendanceStatus, bn: 'দুঃখিত, পারছি না', en: 'Sorry, Declining', sway: [3, -3, 3] },
        ] as const).map((tag) => {
          const active = choice === tag.id;
          return (
            <motion.button
              key={tag.id}
              type="button"
              onClick={() => setChoice(tag.id)}
              className="flex flex-col items-center origin-top focus:outline-none"
              animate={{ rotate: active ? 0 : [...tag.sway] }}
              transition={{ duration: 4.1, repeat: active ? 0 : Infinity, ease: 'easeInOut' }}
            >
              <div className={`h-7 w-[2px] ${dark ? 'bg-[#D9B462]' : 'bg-[#8E704B]'}`} />
              <div
                className={`min-w-[118px] px-3 pt-4 pb-3 text-center font-bengali text-xs font-bold shadow-lg transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#7E292E] to-[#53191D] text-[#FFF7E8] ring-2 ring-[#DFB864]'
                    : dark
                      ? 'bg-white/15 text-[#FFF4DC] border border-white/25'
                      : 'bg-gradient-to-b from-[#FCF7EC] to-[#EFE2C8] text-[#4A2D1B] border border-[#D4B98A]'
                }`}
                style={{ clipPath: 'polygon(16% 0%, 84% 0%, 100% 20%, 100% 100%, 0% 100%, 0% 20%)' }}
              >
                {isBn ? tag.bn : tag.en}
              </div>
            </motion.button>
          );
        })}
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-4 space-y-2 shadow-lg ${dark ? 'bg-[#121D33]/85 border-[#D8B465]/40' : 'bg-[#FFFDF8]/95 border-[#DFC9A4]'}`}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isBn ? 'আপনার পুরো নাম *' : 'Your full name *'}
          className={`w-full rounded-xl border px-3 py-2 font-bengali text-xs focus:outline-none ${
            dark ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55' : 'bg-[#FAF6EC] border-[#DDD0B6] text-[#3C2418]'
          }`}
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone (optional)'}
          className={`w-full rounded-xl border px-3 py-2 font-bengali text-xs focus:outline-none ${
            dark ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55' : 'bg-[#FAF6EC] border-[#DDD0B6] text-[#3C2418]'
          }`}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full h-10 rounded-full bg-gradient-to-r from-[#D4AE52] to-[#B88D31] font-bengali text-xs font-bold text-[#2C1C0E] shadow flex items-center justify-center gap-1.5"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
        </button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 2: Vintage Diary 5-Scene Animated Hardcover Scrapbook               */
/* -------------------------------------------------------------------------- */
export function VintageDiaryEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, FIVE_SCENES, props.compact, props.onAudioUnlock);

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#D4C3A7] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(155deg, #4B3527 0%, #2F2017 100%)', perspective: 1400 }}
      onWheel={pager.onWheel}
      onTouchStart={pager.onTouchStart}
      onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={FIVE_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <ThreeAtmosphere mode="fireflies" className="z-10 opacity-70" />

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div
            key="diary-0"
            initial={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -90, opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center p-7 origin-left"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-full max-w-[300px] aspect-[3/4.1] rounded-r-2xl rounded-l-sm border-2 border-[#C7A15A]/65 bg-gradient-to-br from-[#6D4732] via-[#593826] to-[#3E261A] shadow-[16px_22px_38px_rgba(0,0,0,0.55)] p-6 flex flex-col items-center justify-between text-center"
            >
              <motion.div
                className="absolute -top-2 right-8 w-5 h-16 bg-gradient-to-b from-[#D4AE52] to-[#9E7422] shadow-md origin-top"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                animate={{ rotate: [-3.5, 3.5, -3.5] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <p className="mt-4 font-bengali text-[11px] text-[#E9CA82]">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <div className="space-y-3">
                <BookOpen className="mx-auto h-7 w-7 text-[#E9CA82]" />
                <h2 className="font-bn-serif text-3xl font-bold text-[#FFF3D8] leading-tight">{f.coupleNames}</h2>
                <div className="mx-auto h-px w-16 bg-[#D9B462]" />
                <p className="font-bengali text-xs text-[#F2DFB6]">{f.eventTitle}</p>
                <p className="font-bengali text-[11px] text-[#E3C78F]">{f.dateText}</p>
              </div>
              <button
                type="button"
                onClick={() => pager.goTo(1)}
                className="rounded-full border border-[#E9CA82] bg-[#E9CA82]/15 px-5 py-2 font-bengali text-xs font-semibold text-[#FFF4DC] hover:bg-[#E9CA82] hover:text-[#2F1F12] transition-all"
              >
                {f.isBn ? 'খাতাটি খুলুন →' : 'Open Diary →'}
              </button>
            </motion.div>
          </motion.div>
        )}

        {pager.scene === 1 && (
          <motion.div
            key="diary-1"
            initial={{ rotateY: 55, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -55, opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-4 z-20 rounded-xl border border-[#DFCCA8] bg-[#FCF7EC] p-6 pt-12 pb-14 shadow-2xl flex flex-col items-center justify-center text-center origin-left"
            style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(185,156,112,0.22) 28px)' }}
          >
            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="h-56 w-auto object-contain drop-shadow-lg"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <h3 className="mt-3 font-bn-serif text-3xl font-bold text-[#46291A]">{f.coupleNames}</h3>
            <p className="mt-2 font-bengali text-xs text-[#5F4230] leading-relaxed max-w-[280px]">{f.messageText}</p>
          </motion.div>
        )}

        {pager.scene === 2 && (
          <motion.div
            key="diary-2"
            initial={{ rotateY: 55, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -55, opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-4 z-20 rounded-xl border border-[#DFCCA8] bg-[#FCF7EC] p-6 pt-14 pb-14 shadow-2xl flex flex-col justify-center origin-left"
            style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(185,156,112,0.22) 28px)' }}
          >
            <SceneWipeTransition triggerKey="diary-sch" variant="curl" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#46291A] text-center mb-4">
              {f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}
            </h3>
            <div className="space-y-3">
              {f.schedule.map((item, i) => (
                <motion.div key={i} initial={{ x: 16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.14 }} className="rounded-xl border border-[#DEC8A0] bg-[#FFFDF8]/92 p-3.5 shadow-sm">
                  <p className="font-bengali text-sm font-bold text-[#4E1B16]">{item.title}</p>
                  <p className="font-bengali text-xs font-semibold text-[#946A28]">{item.time}</p>
                  {item.description && <p className="font-bengali text-[11px] text-[#6B503B] mt-0.5">{item.description}</p>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {pager.scene === 3 && (
          <motion.div
            key="diary-3"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-4 z-20 rounded-xl border border-[#DFCCA8] bg-[#FCF7EC] p-6 pt-14 pb-14 shadow-2xl flex flex-col items-center justify-center text-center gap-3"
          >
            <MapPin className="h-7 w-7 text-[#7E292E]" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#46291A]">{f.venueText}</h3>
            <p className="font-bengali text-xs text-[#6A503B]">{f.addressText}</p>
            <p className="font-bengali text-sm font-semibold text-[#8E6222]">{f.dateText} · {f.timeText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1B16] px-4 py-2 font-bengali text-xs text-[#FFF7E8] shadow">
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপে দেখুন' : 'Open Google Maps'}
            </a>
          </motion.div>
        )}

        {pager.scene === 4 && (
          <motion.div
            key="diary-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute inset-4 z-20 rounded-xl border border-[#DFCCA8] bg-[#FCF7EC] p-5 pt-14 pb-14 shadow-2xl flex flex-col items-center justify-center overflow-y-auto"
          >
            <p className="font-bn-serif text-2xl font-bold text-[#46291A] mb-3">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 3: Bengali Watercolor & Red Silk Thread (5 Animated Scenes)         */
/* -------------------------------------------------------------------------- */
export function BengaliWatercolorEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, FIVE_SCENES, props.compact, props.onAudioUnlock);

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#E0C8AC] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(180deg, #FDF4E7 0%, #F5DFC9 60%, #ECD0BA 100%)' }}
      onWheel={pager.onWheel}
      onTouchStart={pager.onTouchStart}
      onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={FIVE_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <ThreeAtmosphere mode="petals" className="z-10" />

      {/* Rotating Alpona Mandalas */}
      <motion.svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 opacity-25 z-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="180" cy="180" r="140" stroke="#9B2D30" strokeWidth="2" fill="none" strokeDasharray="8 6" />
        {[0, 30, 60, 90, 120, 150].map((d) => (
          <ellipse key={d} cx="180" cy="180" rx="120" ry="34" transform={`rotate(${d} 180 180)`} stroke="#9B2D30" strokeWidth="1.2" fill="none" />
        ))}
      </motion.svg>

      {/* Flowing Crimson & Gold Silk Threads */}
      <svg viewBox="0 0 420 720" className="pointer-events-none absolute inset-0 h-full w-full z-10" fill="none">
        <motion.path d="M-20 120 C120 80 100 280 240 240 C360 210 310 420 440 390" stroke="#A12429" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2 }} />
        <motion.path d="M-20 132 C128 92 108 292 248 252 C368 222 318 432 440 402" stroke="#D4A64A" strokeWidth="1.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.6, delay: 0.2 }} />
      </svg>

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="wc-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
            <span className="rounded-full bg-[#8B1E24]/10 px-4 py-1 font-bengali text-xs font-semibold text-[#8B1E24]">
              {f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}
            </span>
            <motion.img src={f.culture.standing} alt={f.coupleNames} className="h-56 w-auto object-contain drop-shadow-xl" animate={{ y: [0, -5, 0] }} transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }} />
            <h2 className="font-bn-serif text-3xl font-bold text-[#6B1A1F]">{f.coupleNames}</h2>
            <p className="font-bengali text-xs text-[#6E493A]">{f.dateText} · {f.timeText}</p>
            <SwayingWaxSealTag label={f.isBn ? 'আমন্ত্রণ\nদেখুন' : 'View\nInvitation'} onClick={() => pager.goTo(1)} />
          </motion.div>
        )}
        {pager.scene === 1 && (
          <motion.div key="wc-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
            <SceneWipeTransition triggerKey="wc-1" variant="splash" />
            <motion.img src={f.culture.seated} alt={f.coupleNames} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} className="max-h-[42%] w-auto max-w-[92%] object-contain drop-shadow-xl" animate={{ y: [0, -4, 0] }} transition={{ duration: 4.6, repeat: Infinity }} />
            <div className="rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/92 p-5 shadow-lg space-y-2">
              <p className="font-bengali text-xs font-semibold text-[#9A282D]">{f.eventTitle}</p>
              <p className="font-bengali text-xs text-[#6E4B39] leading-relaxed">{f.messageText}</p>
            </div>
          </motion.div>
        )}
        {pager.scene === 2 && (
          <motion.div key="wc-2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
            <div className="w-full rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/94 p-5 shadow-xl space-y-3">
              <h3 className="font-bn-serif text-2xl font-bold text-[#61171B] text-center">{f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}</h3>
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
          </motion.div>
        )}
        {pager.scene === 3 && (
          <motion.div key="wc-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className="h-8 w-8 text-[#8B1E24]" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#61171B]">{f.venueText}</h3>
            <p className="font-bengali text-xs text-[#6E503D]">{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#61171B] px-5 py-2 font-bengali text-xs text-[#FFF8EA] shadow">
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}
        {pager.scene === 4 && (
          <motion.div key="wc-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
            <p className="font-bn-serif text-2xl font-bold text-[#61171B] mb-3">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 4: Blush Floral Silk Garden (5 Animated Scenes)                     */
/* -------------------------------------------------------------------------- */
export function BlushFloralEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, FIVE_SCENES, props.compact, props.onAudioUnlock);

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#E5C9C8] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(180deg, #F8ECEA 0%, #EFE0DF 55%, #E7D2D1 100%)' }}
      onWheel={pager.onWheel}
      onTouchStart={pager.onTouchStart}
      onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={FIVE_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <DriftingPaperClouds tint="#FFF8F7" />
      <ThreeAtmosphere mode="petals" className="z-10" />
      <SwayingBotanicalFrame parted={pager.scene > 0} tone="blush" className="z-10" />

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="bf-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
            <motion.img src={f.culture.akd} alt={f.coupleNames} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} className="max-h-[42%] w-auto max-w-[88%] object-contain drop-shadow-xl" animate={{ y: [0, -4, 0] }} transition={{ duration: 4.6, repeat: Infinity }} />
            <div className="rounded-2xl border border-[#E5C5C3] bg-[#FFFDFB]/92 px-6 py-3.5 shadow-md">
              <p className="font-bengali text-[10.5px] text-[#9A6062]">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <h2 className="font-bn-serif text-2xl font-bold text-[#612C30]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#7E5252] mt-0.5">{f.dateText}</p>
            </div>
            <motion.button type="button" onClick={() => pager.goTo(1)} whileHover={{ scale: 1.05 }} className="rounded-full bg-gradient-to-r from-[#B87174] to-[#8C454A] px-6 py-2.5 font-bengali text-xs font-semibold text-[#FFF8F6] shadow-lg">
              {f.isBn ? 'ফুলের খাম খুলুন ✨' : 'Open Floral Envelope ✨'}
            </motion.button>
          </motion.div>
        )}
        {pager.scene === 1 && (
          <motion.div key="bf-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
            <SceneWipeTransition triggerKey="bf-1" variant="splash" />
            <div className="rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-6 shadow-xl space-y-2.5">
              <Sparkles className="mx-auto h-5 w-5 text-[#B87174]" />
              <p className="font-bengali text-xs font-semibold text-[#9C575B]">{f.eventTitle}</p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#5E282C]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#7C5052] leading-relaxed">{f.messageText}</p>
              <p className="font-bengali text-xs font-semibold text-[#9C575B]">{f.dateText} · {f.timeText}</p>
            </div>
          </motion.div>
        )}
        {pager.scene === 2 && (
          <motion.div key="bf-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
            <div className="w-full rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-5 shadow-xl space-y-3">
              <h3 className="font-bn-serif text-2xl font-bold text-[#5E282C] text-center">{f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}</h3>
              {f.schedule.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-[#F2DFDD] pb-2 last:border-0">
                  <span className="font-bengali text-xs font-bold text-[#5E282C]">{item.title}</span>
                  <span className="font-bengali text-[11px] text-[#9C575B]">{item.time}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        {pager.scene === 3 && (
          <motion.div key="bf-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className="h-7 w-7 text-[#9C575B]" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#5E282C]">{f.venueText}</h3>
            <p className="font-bengali text-xs text-[#7C5052]">{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#8C454A] px-5 py-2 font-bengali text-xs text-[#FFF8F6]">
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}
        {pager.scene === 4 && (
          <motion.div key="bf-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
            <p className="font-bn-serif text-2xl font-bold text-[#5E282C] mb-3">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 5: Festive Celebration (Holud Marigolds / Starlit Lanterns)         */
/* -------------------------------------------------------------------------- */
export function FestiveCelebrationEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const isHolud = props.theme.slug === 'holud-invitation';
  const pager = useScenePager(props.defaultOpen ? 1 : 0, FIVE_SCENES, props.compact, props.onAudioUnlock);

  return (
    <div
      className={`relative mx-auto overflow-hidden ${getFrameClass(props)}`}
      style={{
        borderColor: isHolud ? '#E6C275' : '#3C4662',
        background: isHolud
          ? 'linear-gradient(180deg, #FFF3CC 0%, #FCE2A2 55%, #F2CA6C 100%)'
          : 'linear-gradient(180deg, #0D1628 0%, #1B2945 58%, #2B2235 100%)',
      }}
      onWheel={pager.onWheel}
      onTouchStart={pager.onTouchStart}
      onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={FIVE_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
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

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="fc-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-end pb-14 px-6 text-center space-y-4">
            <motion.img
              src={isHolud ? f.culture.mehendi : f.culture.seated}
              alt={f.coupleNames}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              className="max-h-[48%] w-auto max-w-[85%] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.34)]"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="space-y-1">
              <p className={`font-bengali text-xs font-semibold ${isHolud ? 'text-[#8C520C]' : 'text-[#F0CF7F]'}`}>{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <h2 className={`font-bn-serif text-3xl font-bold ${isHolud ? 'text-[#5A2F06]' : 'text-[#FFF5DE]'}`}>{f.coupleNames}</h2>
              <p className={`font-bengali text-xs ${isHolud ? 'text-[#6D410E]' : 'text-[#E5D7B8]'}`}>{f.dateText} · {f.timeText}</p>
            </div>
            <button
              type="button"
              onClick={() => pager.goTo(1)}
              className={`rounded-full px-6 py-2.5 font-bengali text-xs font-bold shadow-lg ${
                isHolud ? 'bg-[#9E3D0B] text-[#FFF8E6]' : 'bg-gradient-to-r from-[#D8B454] to-[#B68D34] text-[#281B0B]'
              }`}
            >
              {f.isBn ? 'উৎসবে যোগ দিন ✨' : 'Enter Celebration ✨'}
            </button>
          </motion.div>
        )}
        {pager.scene === 1 && (
          <motion.div key="fc-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center">
            <div className={`rounded-2xl p-6 border shadow-xl space-y-2.5 backdrop-blur-sm ${isHolud ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]' : 'bg-[#141F36]/82 border-[#D8B465]/40 text-[#FFF5DD]'}`}>
              <p className="font-bengali text-xs font-semibold opacity-85">{f.eventTitle}</p>
              <h2 className="font-bn-serif text-3xl font-bold">{f.coupleNames}</h2>
              <p className="font-bengali text-xs leading-relaxed opacity-95">{f.messageText}</p>
            </div>
          </motion.div>
        )}
        {pager.scene === 2 && (
          <motion.div key="fc-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <div className={`w-full rounded-2xl p-5 border shadow-xl space-y-3 backdrop-blur-sm ${isHolud ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]' : 'bg-[#141F36]/82 border-[#D8B465]/40 text-[#FFF5DD]'}`}>
              <h3 className="font-bn-serif text-2xl font-bold text-center">{f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}</h3>
              {f.schedule.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-current/15 pb-2 last:border-0">
                  <span className="font-bengali text-xs font-bold">{item.title}</span>
                  <span className="font-bengali text-[11px] opacity-85">{item.time}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        {pager.scene === 3 && (
          <motion.div key="fc-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className={`h-8 w-8 ${isHolud ? 'text-[#9E3D0B]' : 'text-[#F0CF7F]'}`} />
            <h3 className={`font-bn-serif text-2xl font-bold ${isHolud ? 'text-[#4E2A06]' : 'text-[#FFF5DD]'}`}>{f.venueText}</h3>
            <p className={`font-bengali text-xs ${isHolud ? 'text-[#6D410E]' : 'text-[#E5D7B8]'}`}>{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-bengali text-xs shadow ${isHolud ? 'bg-[#9E3D0B] text-[#FFF8E6]' : 'bg-[#D8B454] text-[#281B0B]'}`}>
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}
        {pager.scene === 4 && (
          <motion.div key="fc-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <p className={`font-bn-serif text-2xl font-bold mb-3 ${isHolud ? 'text-[#4E2A06]' : 'text-[#FFF5DD]'}`}>{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} dark={!isHolud} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
