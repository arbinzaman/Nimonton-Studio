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
  RotateCcw,
  Coffee,
  Headphones,
  Camera,
  Heart,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { getCultureAssets } from './cultureAssets';
import {
  LiveCountdownBoxes,
  CalendarAndMapActions,
  splitCoupleNames,
  useDiscreteWheelTrap,
} from './StorytellingHelpers';
import {
  DriftingPaperClouds,
  SwayingBotanicalFrame,
  FlowingPaperRiver,
  PartingVelvetCurtains,
  SwingingBrassLanterns,
  SwingingPaperLanterns,
  FloatingSkyLanterns,
  SwayingMarigoldGarlands,
  SceneWipeTransition,
  SwayingWaxSealTag,
  FlutteringButterflies,
  GlidingSongbirds,
  FallingRosePetals,
  SwayingChandelier,
  SwayingBuntingFlags,
  SwayingPalmAndBamboo,
  RisingSparkleComets,
} from './LivingPapercutLayers';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { toBengaliDigits } from '@/lib/utils';
import type { DioramaInvitationProps } from './KagojerGhorDiorama';
import type { AttendanceStatus } from '@/types';

const EIGHT_SCENES = 8;
const TEN_SCENES = 10;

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

function useDaysLeft(eventDate?: string | null, eventTime?: string | null) {
  const [days, setDays] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!eventDate) { setDays(null); return; }
    const t = new Date(eventTime ? `${eventDate}T${eventTime}:00` : `${eventDate}T18:00:00`).getTime();
    if (Number.isNaN(t)) { setDays(null); return; }
    setDays(Math.max(0, Math.ceil((t - Date.now()) / (1000 * 60 * 60 * 24))));
  }, [eventDate, eventTime]);
  return days;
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
          description: isBn ? item.descriptionBn || item.descriptionEn || '' : item.descriptionEn || item.descriptionBn || '',
        }))
      : isBn
        ? [
            { title: 'মেহেদি সন্ধ্যা', time: 'সন্ধ্যা ৬:০০', description: 'আলপনা, সুর ও মেহেদির আসর' },
            { title: culture.ceremonyTitleBn, time: 'রাত ৭:৩০', description: 'দোয়া ও শুভক্ষণের শুরু' },
            { title: 'প্রীতিভোজ', time: 'রাত ৮:৩০', description: 'সাদর আপ্যায়ন ও সঙ্গীত' },
          ]
        : [
            { title: 'Mehendi Evening', time: '6:00 PM', description: 'Henna, melody & lanterns' },
            { title: culture.ceremonyTitleEn, time: '7:30 PM', description: 'Vows & blessings' },
            { title: 'Grand Banquet', time: '8:30 PM', description: 'Evening feast & music' },
          ];
  const daysLeft = useDaysLeft(props.eventDate, props.eventTime);
  return { isBn, culture, coupleNames, eventTitle, dateText, timeText, venueText, addressText, messageText, mapUrl, schedule, daysLeft };
}

function useScenePager(initial = 0, total = EIGHT_SCENES, compact = false, onUnlock?: () => void) {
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
            className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold ${isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'}`}
          >
            বাং
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${!isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'}`}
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

function PostboxWishesScene({ slug, isPreviewMode, isBn, bg }: { slug?: string; isPreviewMode?: boolean; isBn: boolean; bg: string }) {
  const toast = useToast();
  const [wName, setWName] = React.useState('');
  const [wText, setWText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wText.trim()) return;
    if (isPreviewMode || !slug) {
      setDone(true);
      toast.success(isBn ? 'চিঠিটি ডাকবাক্সে জমা হয়েছে!' : 'Letter posted!');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: { guestName: wName.trim() || 'Well-Wisher', attendanceStatus: 'maybe', guestCount: 1, message: wText.trim(), website: '' },
        skipAuthCsrf: true,
      });
      setDone(true);
      toast.success(isBn ? 'আপনার শুভকামনা পৌঁছে গেছে!' : 'Your wish has been saved!');
    } catch (err) {
      toast.error(isBn ? 'ব্যর্থ হয়েছে' : 'Error', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0" style={{ background: bg }}>
      <DriftingPaperClouds />
      <FlutteringButterflies tone="blush" className="z-10" />
      <motion.img
        src="/images/cutouts/postbox.png"
        alt="Vintage Postbox"
        className="absolute left-2 bottom-[10%] z-20 h-[56%] w-auto object-contain drop-shadow-xl"
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      />
      <motion.div
        className="absolute right-4 top-20 z-30 w-[64%] rounded-xl border border-[#DFCCA7] bg-[#FCF7EC] p-4 shadow-2xl"
        initial={{ rotate: 4, y: 30, opacity: 0 }}
        animate={{ rotate: 1.5, y: 0, opacity: 1 }}
      >
        <p className="font-bn-serif text-base font-bold text-[#4E1B16]">{isBn ? 'শুভকামনার চিঠি' : 'Send a Blessing'}</p>
        {done ? (
          <div className="py-6 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#4A7853]" />
            <p className="font-bengali text-xs font-semibold text-[#2F4E35]">{isBn ? 'চিঠিটি জমা হয়েছে!' : 'Posted!'}</p>
          </div>
        ) : (
          <form onSubmit={send} className="space-y-2 mt-2">
            <input value={wName} onChange={(e) => setWName(e.target.value)} placeholder={isBn ? 'আপনার নাম' : 'Your name'} className="w-full border-b border-[#CDB68E] bg-transparent py-1.5 font-bengali text-xs text-[#3C2418] focus:outline-none" />
            <textarea rows={3} value={wText} onChange={(e) => setWText(e.target.value)} placeholder={isBn ? 'শুভকামনা লিখুন...' : 'Write your wishes...'} className="w-full rounded border border-[#E5D5B6] bg-[#FFFDF8] p-2 font-bengali text-xs text-[#3C2418] focus:outline-none" />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="flex h-12 w-12 items-center justify-center rounded-full font-bengali text-[11px] font-bold text-[#FFF5E8] shadow-lg"
                style={{ background: 'radial-gradient(circle at 35% 32%, #A63E44 0%, #7C2429 60%, #4E1418 100%)' }}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isBn ? 'পাঠান' : 'Send'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

function HangingRsvpPanel({
  slug,
  isPreviewMode,
  isBn,
  daysLeft,
  dark = false,
  onReplay,
}: {
  slug?: string;
  isPreviewMode?: boolean;
  isBn: boolean;
  daysLeft: number | null;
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
        body: { guestName: name.trim(), phone: phone.trim() || undefined, attendanceStatus: choice, guestCount: choice === 'not_attending' ? 0 : 1, website: '' },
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

  return (
    <div className="w-full space-y-3">
      {daysLeft !== null && (
        <div className="text-center">
          <span className={`inline-block rounded-full px-4 py-1 font-bengali text-xs font-semibold border ${dark ? 'bg-white/10 border-[#D8B465]/50 text-[#F8E2A8]' : 'bg-[#7E292E]/10 border-[#C5A059]/45 text-[#4E1B16]'}`}>
            {isBn ? `আর ${toBengaliDigits(daysLeft)} দিন বাকি` : `${daysLeft} Days to Go`}
          </span>
        </div>
      )}
      {done ? (
        <div className={`w-full rounded-2xl border p-5 text-center space-y-2 ${dark ? 'bg-white/10 border-[#D8B465]/40 text-[#FFF5DD]' : 'bg-[#F3F8F1] border-[#C5D6BE] text-[#2F4E35]'}`}>
          <CheckCircle2 className="mx-auto h-9 w-9" />
          <p className="font-bn-serif text-lg font-bold">{isBn ? 'অসংখ্য ধন্যবাদ!' : 'Thank You!'}</p>
          <p className="font-bengali text-xs opacity-90">{isBn ? 'আপনার উপস্থিতির বার্তা সংরক্ষিত হয়েছে।' : 'Your RSVP response is saved.'}</p>
          <button type="button" onClick={onReplay} className="mt-2 inline-flex items-center gap-1 rounded-full border border-current/30 px-3.5 py-1 font-bengali text-[11px]">
            <RotateCcw className="h-3 w-3" /> {isBn ? 'আবার দেখুন' : 'Replay'}
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-center gap-4">
            {([
              { id: 'attending' as AttendanceStatus, bn: 'হ্যাঁ, আসছি', en: 'Yes, Attending', sway: [-3.2, 3.2, -3.2] },
              { id: 'not_attending' as AttendanceStatus, bn: 'দুঃখিত, পারছি না', en: 'Sorry, Declining', sway: [3.2, -3.2, 3.2] },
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
                    className={`min-w-[116px] px-3 pt-4 pb-3 text-center font-bengali text-xs font-bold shadow-lg transition-all ${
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
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={isBn ? 'আপনার পুরো নাম *' : 'Your full name *'} className={`w-full rounded-xl border px-3 py-2 font-bengali text-xs focus:outline-none ${dark ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55' : 'bg-[#FAF6EC] border-[#DDD0B6] text-[#3C2418]'}`} />
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone (optional)'} className={`w-full rounded-xl border px-3 py-2 font-bengali text-xs focus:outline-none ${dark ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55' : 'bg-[#FAF6EC] border-[#DDD0B6] text-[#3C2418]'}`} />
            <button type="submit" disabled={busy} className="w-full h-10 rounded-full bg-gradient-to-r from-[#D4AE52] to-[#B88D31] font-bengali text-xs font-bold text-[#2C1C0E] shadow flex items-center justify-center gap-1.5">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reusable Scrapbook Craft Primitives (Spiral Rings & Banana Leaf Menu)     */
/* -------------------------------------------------------------------------- */
function SpiralBindingRings() {
  return (
    <div className="pointer-events-none absolute left-1.5 top-8 bottom-8 z-30 flex flex-col justify-between" aria-hidden="true">
      {Array.from({ length: 11 }).map((_, idx) => (
        <div key={idx} className="flex items-center">
          <div className="h-2 w-4 -ml-2 rounded-full border-2 border-[#6B5A49] bg-gradient-to-b from-[#E8E2D7] via-[#9E9489] to-[#5E5246] shadow-sm" />
          <div className="h-2.5 w-2.5 -ml-1 rounded-full bg-[#3A271B]/35 shadow-inner" />
        </div>
      ))}
    </div>
  );
}

function KraftMaskingTape({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none h-4 w-16 bg-[#E5CFA1]/80 border border-[#C9AF7A]/50 shadow-sm backdrop-blur-[1px] ${className}`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 2: Vintage Diary (আমাদের খাতা) — 10-Scene Tactile Scrapbook Story  */
/* -------------------------------------------------------------------------- */
export function VintageDiaryEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, TEN_SCENES, props.compact, props.onAudioUnlock);
  const [partnerA, partnerB] = splitCoupleNames(f.coupleNames, f.isBn);
  const cultureTheme = props.design.cultureTheme || 'muslim';
  const sealMonogram =
    props.design.sealText?.trim() || (f.isBn ? 'আ সু' : 'A S');
  const showPhotos = props.design.showGallery !== false && (props.media?.length || 0) > 0;

  const ceremonyLine = f.isBn
    ? cultureTheme === 'muslim'
      ? 'দুটি পরিবারের মেলবন্ধন — একটি সই, তিনটি কবুল ও আপনাদের দোয়া'
      : cultureTheme === 'hindu'
        ? 'দুটি মনের পবিত্র মিলন ও পরিবারের আশীর্বাদ'
        : cultureTheme === 'christian'
          ? 'ভালোবাসা ও বিশ্বাসের পবিত্র প্রতিজ্ঞা'
          : 'ভালোবাসা ও বন্ধুত্বের নতুন অধ্যায়ের সূচনা'
    : cultureTheme === 'muslim'
      ? 'Two families united — one signature, three Qubools & your prayers'
      : 'Two hearts uniting with family blessings & endless joy';

  const polaroidItems = showPhotos
    ? (props.media || []).slice(0, 3).map((m, idx) => ({
        src: m.url,
        label: f.isBn
          ? ['প্রথম দেখা', 'সুন্দর মুহূর্ত', 'নতুন ঠিকানা'][idx] || 'স্মৃতি'
          : ['First Hello', 'Golden Days', 'Our Forever'][idx] || 'Memory',
        year: f.isBn ? ['২০২২', '২০২৩', '২০২৬'][idx] : ['2022', '2023', '2026'][idx],
        contain: false,
      }))
    : [
        {
          src: '/images/props/vintage-gramophone-books.png',
          label: f.isBn ? 'প্রথম দেখা' : 'First Hello',
          year: f.isBn ? '২০২২' : '2022',
          contain: true,
        },
        {
          src: '/images/cutouts/village-hut.png',
          label: f.isBn ? 'বৃষ্টির দিন' : 'Rainy Coffee',
          year: f.isBn ? '২০২৩' : '2023',
          contain: true,
        },
        {
          src: f.culture.seated,
          label: f.isBn ? 'নতুন ঠিকানা' : 'New Chapter',
          year: f.isBn ? '২০২৬' : '2026',
          contain: true,
        },
      ];

  const menuItems = f.isBn
    ? ['কাচ্চি বিরিয়ানি', 'চিকেন রোস্ট', 'বিফ রেজালা', 'বোরহানি', 'শাহী জর্দা']
    : ['Kacchi Biryani', 'Chicken Roast', 'Beef Rezala', 'Borhani', 'Shahi Zorda'];

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#C7AC82] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(155deg, #6B4D38 0%, #3E2A1C 100%)', perspective: 1400 }}
      onWheel={pager.onWheel} onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={TEN_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <ThreeAtmosphere mode="fireflies" className="z-10 opacity-70" />

      <AnimatePresence mode="wait">
        {/* Scene 0: Kraft Hardcover Diary tied with jute twine, blush rose & wax seal */}
        {pager.scene === 0 && (
          <motion.div key="vd-0" initial={{ opacity: 1 }} exit={{ rotateY: -88, opacity: 0 }} transition={{ duration: 0.7 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 origin-left">
            <img src="/images/storybook/theme-vintage-diary.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-48" />
            <div className="pointer-events-none absolute inset-0 bg-[#2E1C11]/45" />
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity }}
              className="relative z-10 w-full max-w-[300px] aspect-[3/4.2] rounded-r-2xl rounded-l-sm border-2 border-dashed border-[#D8B472]/75 bg-gradient-to-br from-[#7A5138]/95 via-[#5F3C28]/95 to-[#3D2417]/98 shadow-[18px_24px_40px_rgba(0,0,0,0.62)] p-6 flex flex-col items-center justify-between text-center paper-grain overflow-hidden"
            >
              {/* Jute twine cross bands */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#D9BE8C]/85 shadow-sm" />
              <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-[#D9BE8C]/75 shadow-sm" />

              {/* Tucked Blush Rose SVG */}
              <svg viewBox="0 0 64 64" className="pointer-events-none absolute top-14 right-4 h-12 w-12 drop-shadow-md" aria-hidden="true">
                <path d="M18 44 Q32 30 48 16" stroke="#5A7A4C" strokeWidth="3" fill="none" strokeLinecap="round" />
                <ellipse cx="26" cy="36" rx="8" ry="4" transform="rotate(-35 26 36)" fill="#6C8C58" />
                <circle cx="44" cy="20" r="11" fill="#F2C8C6" />
                <path d="M36 18 Q44 10 52 19 Q52 28 43 29 Q35 26 36 18 Z" fill="#E39EA0" />
                <circle cx="44" cy="20" r="4.5" fill="#C46E75" />
              </svg>

              <p className="relative z-10 mt-2 font-bengali text-[11px] font-semibold text-[#F1D592]">
                {f.isBn ? 'আমাদের খাতা · স্ক্র্যাপবুক' : 'Amader Khata · Scrapbook'}
              </p>

              <div className="relative z-10 space-y-3">
                <motion.button
                  type="button"
                  onClick={() => pager.goTo(1)}
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E3B4A4]/75 shadow-xl cursor-pointer"
                  style={{ background: 'radial-gradient(circle at 35% 30%, #A93E44 0%, #7C2228 65%, #4B1216 100%)' }}
                  aria-label={f.isBn ? 'খাতাটি খুলুন' : 'Open Diary'}
                >
                  <span className="font-bn-serif text-sm font-bold text-[#FFF3E0] tracking-tight">{sealMonogram}</span>
                </motion.button>
                <h2 className="font-bn-serif text-2xl sm:text-3xl font-bold text-[#FFF4DC] drop-shadow">{f.coupleNames}</h2>
                <p className="font-bengali text-xs text-[#F2DFB6]">{f.eventTitle}</p>
              </div>

              <button
                type="button"
                onClick={() => pager.goTo(1)}
                className="relative z-10 rounded-full border border-[#E9CA82] bg-[#E9CA82]/20 px-5 py-2 font-bengali text-xs font-semibold text-[#FFF4DC] backdrop-blur-sm hover:bg-[#E9CA82]/35 transition-colors"
              >
                {f.isBn ? 'খুলতে স্পর্শ করুন →' : 'Tap to Open →'}
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Scene 1: "দেখা হোক বর আর কনের সাথে" (Die-cut Sticker Couple) */}
        {pager.scene === 1 && (
          <motion.div key="vd-1" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center paper-grain" style={{ background: 'linear-gradient(180deg, #EEDFC7 0%, #DCC49F 100%)' }}>
            <KraftMaskingTape className="absolute top-12 -rotate-3" />
            <div className="relative z-20 rounded-md bg-[#FFFDF8] border border-[#E2CFAF] px-5 py-2 shadow-md rotate-[-1.5deg] mb-3">
              <p className="font-bn-serif text-lg font-bold text-[#4B2B18]">
                {f.isBn ? 'দেখা হোক বর আর কনের সাথে' : 'Meet the Bride & Groom'}
              </p>
            </div>
            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="relative z-20 max-h-[50%] w-auto object-contain sticker-cutout"
              animate={{ y: [0, -6, 0], rotate: [-0.8, 0.8, -0.8] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative z-20 mt-4 rounded-xl border border-[#CDAF7E] bg-[#FCF7EC]/95 px-5 py-3 shadow-lg max-w-[290px]">
              <p className="font-bn-serif text-xl font-bold text-[#4E1B16]">{f.coupleNames}</p>
              <p className="font-bengali text-xs text-[#6E4C32] mt-0.5">
                {f.isBn ? 'আমাদের ছোট্ট গল্পের পাতায় আপনাকে স্বাগতম!' : 'Welcome to the scrapbook of our story!'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Scene 2: Playful Personality Sticker Cards */}
        {pager.scene === 2 && (
          <motion.div key="vd-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5 gap-4 paper-grain" style={{ background: 'linear-gradient(180deg, #E8D5B8 0%, #D4BC96 100%)' }}>
            {/* Floating playful hobby stickers */}
            <motion.div className="absolute top-14 left-5 h-10 w-10 rounded-full bg-[#FFFDF8] border-2 border-white shadow-md flex items-center justify-center text-[#6E4427]" animate={{ y: [0, -6, 0], rotate: [-8, 8, -8] }} transition={{ duration: 4, repeat: Infinity }}>
              <Coffee className="h-5 w-5" />
            </motion.div>
            <motion.div className="absolute top-16 right-6 h-10 w-10 rounded-full bg-[#FFFDF8] border-2 border-white shadow-md flex items-center justify-center text-[#7E292E]" animate={{ y: [0, 6, 0], rotate: [8, -6, 8] }} transition={{ duration: 4.6, repeat: Infinity }}>
              <Headphones className="h-5 w-5" />
            </motion.div>
            <motion.div className="absolute bottom-16 left-6 h-10 w-10 rounded-full bg-[#FFFDF8] border-2 border-white shadow-md flex items-center justify-center text-[#5A422B]" animate={{ y: [0, -5, 0], rotate: [-5, 6, -5] }} transition={{ duration: 4.2, repeat: Infinity }}>
              <Camera className="h-5 w-5" />
            </motion.div>
            <motion.div className="absolute bottom-16 right-6 h-10 w-10 rounded-full bg-[#FFFDF8] border-2 border-white shadow-md flex items-center justify-center text-[#C48C28]" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 3.4, repeat: Infinity }}>
              <Star className="h-5 w-5 fill-current" />
            </motion.div>

            <p className="font-bn-serif text-xl font-bold text-[#46291A] bg-[#FFFDF8]/90 px-4 py-1.5 rounded-full border border-[#D4BC91] shadow-sm">
              {f.isBn ? 'আমাদের দুজনার টুকিটাকি' : 'A Little About Us'}
            </p>

            {/* Partner A Sticker Card */}
            <motion.div
              initial={{ x: -30, opacity: 0, rotate: -4 }}
              animate={{ x: 0, opacity: 1, rotate: -2 }}
              className="relative w-full max-w-[300px] rounded-xl border border-[#D8C198] bg-[#FCF7EC] p-4 shadow-xl"
            >
              <KraftMaskingTape className="absolute -top-2.5 left-6 -rotate-6" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bn-serif text-2xl font-bold text-[#4E1B16]">{partnerA}</h3>
                <span className="rounded-full bg-[#EFE0C4] px-2.5 py-0.5 font-bengali text-[10px] font-bold text-[#6B4423]">
                  {f.isBn ? 'সবার প্রিয়' : 'The Storyteller'}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(f.isBn ? ['কফি প্রেমী', 'গান পাগল', 'গল্পবাজ', 'রাতজাগা'] : ['Coffee Lover', 'Music Buff', 'Storyteller', 'Night Owl']).map((tag) => (
                  <span key={tag} className="rounded-full bg-white border border-[#E2CFAF] px-2.5 py-0.5 font-bengali text-[10.5px] font-medium text-[#5C3D24]">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            <Heart className="h-5 w-5 text-[#9B2D30] fill-[#9B2D30]/80" />

            {/* Partner B Sticker Card */}
            <motion.div
              initial={{ x: 30, opacity: 0, rotate: 4 }}
              animate={{ x: 0, opacity: 1, rotate: 2 }}
              className="relative w-full max-w-[300px] rounded-xl border border-[#D8C198] bg-[#FCF7EC] p-4 shadow-xl"
            >
              <KraftMaskingTape className="absolute -top-2.5 right-6 rotate-6" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bn-serif text-2xl font-bold text-[#7E292E]">{partnerB}</h3>
                <span className="rounded-full bg-[#F6E1DC] px-2.5 py-0.5 font-bengali text-[10px] font-bold text-[#7E292E]">
                  {f.isBn ? 'ঘরের প্রাণ' : 'Pure Sunshine'}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(f.isBn ? ['হাসিখুশি', 'বইপোকা', 'স্বপ্নবাজ', 'ফটোগ্রাফি'] : ['Always Smiling', 'Bookworm', 'Dreamer', 'Wanderer']).map((tag) => (
                  <span key={tag} className="rounded-full bg-white border border-[#E5C9C3] px-2.5 py-0.5 font-bengali text-[10.5px] font-medium text-[#6B3738]">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Scene 3: "আমাদের গল্প" — 3 Tilted Taped Polaroid Timeline Cards */}
        {pager.scene === 3 && (
          <motion.div key="vd-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 py-14 gap-3 paper-grain" style={{ background: 'linear-gradient(180deg, #EBDCC3 0%, #D9C29F 100%)' }}>
            <h3 className="font-bn-serif text-2xl font-bold text-[#46291A]">{f.isBn ? 'আমাদের গল্প' : 'Our Story'}</h3>
            <div className="relative w-full max-w-[320px] grid grid-cols-2 gap-3">
              {polaroidItems.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1, rotate: idx === 0 ? -4 : idx === 1 ? 3.5 : -1.5 }}
                  transition={{ delay: 0.1 + idx * 0.14 }}
                  className={`relative bg-[#FFFDF8] p-2 pb-4 border border-[#E5D5B6] shadow-xl ${idx === 2 ? 'col-span-2 mx-auto w-[68%]' : ''}`}
                >
                  <KraftMaskingTape className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5" />
                  <div className="h-24 w-full overflow-hidden bg-[#F5EBDA] flex items-center justify-center">
                    <img
                      src={item.src}
                      alt={item.label}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
                      className={item.contain ? 'h-full w-auto object-contain p-1' : 'h-full w-full object-cover'}
                    />
                  </div>
                  <p className="mt-1.5 text-center font-bengali text-[11px] font-bold text-[#4E2D1A]">{item.label}</p>
                  <p className="text-center font-bengali text-[9.5px] font-semibold text-[#946A28]">{item.year}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Scene 4: Torn-Edge Cream Parchment Hero + Live 4-Unit Countdown */}
        {pager.scene === 4 && (
          <motion.div key="vd-4" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5 paper-grain" style={{ background: 'linear-gradient(180deg, #E2CCB0 0%, #CBB08E 100%)' }}>
            <FallingRosePetals tone="gold" className="z-10" />
            <div className="relative z-20 w-full max-w-[330px] rounded-2xl torn-paper-card px-5 py-7 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#E3B4A4]/75 shadow-md" style={{ background: 'radial-gradient(circle at 35% 30%, #A93E44 0%, #7C2228 70%, #4B1216 100%)' }}>
                <span className="font-bn-serif text-xs font-bold text-[#FFF3E0]">{sealMonogram}</span>
              </div>
              <div className="space-y-1">
                <p className="font-bengali text-[11px] font-semibold text-[#8C6432]">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
                <h2 className="font-bn-serif text-3xl font-bold text-[#4E1B16]">{f.coupleNames}</h2>
                <p className="font-bengali text-xs text-[#6B4A30]">
                  {f.isBn ? 'আমাদের নতুন জীবনের শুরুতে আপনাকে পাশে চাই' : 'We want you by our side as our new chapter begins'}
                </p>
              </div>
              <div className="h-px w-20 mx-auto bg-[#D8B884]" />
              <LiveCountdownBoxes eventDate={props.eventDate} eventTime={props.eventTime} isBn={f.isBn} variant="kraft" />
              <p className="font-bengali text-[11px] font-semibold text-[#7E292E]">{f.dateText} · {f.timeText}</p>
            </div>
          </motion.div>
        )}

        {/* Scene 5: Spiral-Bound Ruled Notebook Page (Ceremony / আকদ) */}
        {pager.scene === 5 && (
          <motion.div key="vd-5" initial={{ rotateY: 55, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 h-full p-5 pt-14 pb-14 flex items-center justify-center">
            <div className="relative w-full h-full rounded-r-2xl rounded-l-md border border-[#D4BA92] notebook-ruled shadow-2xl pl-9 pr-5 py-6 flex flex-col items-center justify-center text-center gap-3">
              <SpiralBindingRings />
              {/* Ring box SVG sticker */}
              <svg viewBox="0 0 64 64" className="h-12 w-12 drop-shadow-md" aria-hidden="true">
                <rect x="12" y="28" width="40" height="24" rx="5" fill="#7E292E" />
                <path d="M12 28 L20 14 H44 L52 28 Z" fill="#A1383E" />
                <circle cx="32" cy="28" r="7" stroke="#F0CF7F" strokeWidth="3" fill="none" />
                <polygon points="32,16 36,21 28,21" fill="#FFFDF8" />
              </svg>
              <span className="rounded-full bg-[#EFE0C4] px-3 py-0.5 font-bengali text-[10px] font-bold text-[#7A5219]">
                {f.isBn ? 'মূল অনুষ্ঠান' : 'Main Ceremony'}
              </span>
              <h3 className="font-bn-serif text-2xl font-bold text-[#4E1B16]">{f.eventTitle}</h3>
              <p className="font-bengali text-xs text-[#6B4A30] leading-relaxed max-w-[250px]">{ceremonyLine}</p>
              <div className="rounded-xl border border-[#DEC8A0] bg-[#FFFDF8]/90 px-4 py-2.5 w-full space-y-0.5">
                <p className="font-bengali text-xs font-bold text-[#4E1B16]">{f.dateText} · {f.timeText}</p>
                <p className="font-bengali text-[11px] font-semibold text-[#7A573B]">{f.venueText}</p>
                <p className="font-bengali text-[10px] text-[#8B6B4F]">{f.addressText}</p>
              </div>
              <CalendarAndMapActions
                mapUrl={f.mapUrl}
                title={`${f.coupleNames} — ${f.eventTitle}`}
                venue={f.venueText}
                address={f.addressText}
                eventDate={props.eventDate}
                eventTime={props.eventTime}
                isBn={f.isBn}
                tone="kraft"
              />
            </div>
          </motion.div>
        )}

        {/* Scene 6: Deep Burgundy Starry Perforated VIP Reception Ticket */}
        {pager.scene === 6 && (
          <motion.div key="vd-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5" style={{ background: 'linear-gradient(180deg, #3A1219 0%, #240B10 60%, #1A060A 100%)' }}>
            {/* Fairy lights strip */}
            <div className="pointer-events-none absolute top-11 inset-x-0 flex justify-around px-6" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="h-2.5 w-2.5 rounded-full bg-[#F8D882] shadow-[0_0_12px_rgba(248,216,130,0.9)]"
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 2 + (i % 3) * 0.6, repeat: Infinity }}
                />
              ))}
            </div>

            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.4, repeat: Infinity }}
              className="relative w-full max-w-[325px] rounded-2xl border-2 border-[#DFBE74] bg-gradient-to-br from-[#5A1C24] to-[#361016] text-[#FFF5E2] shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
            >
              {/* Side ticket perforation notches */}
              <div className="pointer-events-none absolute left-0 bottom-[84px] -translate-x-1/2 h-6 w-6 rounded-full bg-[#240B10] border border-[#DFBE74]" />
              <div className="pointer-events-none absolute right-0 bottom-[84px] translate-x-1/2 h-6 w-6 rounded-full bg-[#240B10] border border-[#DFBE74]" />

              <div className="p-5 pb-4 text-center space-y-2.5">
                <p className="font-bengali text-[10px] tracking-[0.24em] uppercase text-[#F0CF7F] font-semibold">
                  {f.isBn ? 'বিশেষ আমন্ত্রণ টিকিট · VIP PASS' : 'ADMIT ONE · VIP RECEPTION'}
                </p>
                <h3 className="font-bn-serif text-2xl font-bold text-[#FFF6E4]">
                  {f.isBn ? f.culture.receptionTitleBn : f.culture.receptionTitleEn}
                </h3>
                <img
                  src={f.culture.seated}
                  alt={f.coupleNames}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
                  className="mx-auto h-32 w-auto object-contain sticker-cutout my-1"
                />
                <p className="font-bn-serif text-lg font-bold text-[#F5D78C]">{f.coupleNames}</p>
                <p className="font-bengali text-[11px] text-[#EEDEC2]">{f.venueText}</p>
              </div>

              {/* Dashed tear line */}
              <div className="border-t-2 border-dashed border-[#DFBE74]/60 mx-5" />

              <div className="px-5 py-3.5 flex items-center justify-between gap-2 text-left">
                <div>
                  <p className="font-bengali text-[10px] text-[#E8C87A]">{f.isBn ? 'তারিখ ও সময়' : 'DATE & TIME'}</p>
                  <p className="font-bengali text-xs font-bold text-[#FFF5E2]">{f.dateText}</p>
                  <p className="font-bengali text-[10.5px] text-[#F1DFC0]">{f.timeText}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#F0CF7F]">★ {sealMonogram} ★</p>
                  <p className="font-bengali text-[9.5px] text-[#E7D4B4]">{f.isBn ? 'সাদর আসন সংরক্ষিত' : 'Seat Reserved'}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Scene 7: Banana-Leaf (কলাপাতা) Boubhat Feast Menu Card */}
        {pager.scene === 7 && (
          <motion.div key="vd-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5 paper-grain" style={{ background: 'linear-gradient(180deg, #E8E1CF 0%, #D4C8AB 100%)' }}>
            <motion.div
              className="relative w-full max-w-[330px] flex items-center justify-center py-6 px-4"
              animate={{ rotate: [-0.8, 0.8, -0.8] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Sculpted Banana Leaf SVG */}
              <svg viewBox="0 0 360 440" className="absolute inset-0 w-full h-full drop-shadow-2xl" aria-hidden="true">
                <path
                  d="M180 12 C285 28 345 120 340 230 C335 340 270 412 180 426 C90 412 25 340 20 230 C15 120 75 28 180 12 Z"
                  fill="#2F6E42"
                />
                <path d="M180 16 L180 422" stroke="#539463" strokeWidth="4" />
                {[65, 115, 165, 215, 265, 315, 365].map((y) => (
                  <g key={y} stroke="#4C8B5C" strokeWidth="1.8" opacity="0.65">
                    <path d={`M180 ${y} Q110 ${y - 16} 34 ${y - 6}`} fill="none" />
                    <path d={`M180 ${y} Q250 ${y - 16} 326 ${y - 6}`} fill="none" />
                  </g>
                ))}
              </svg>

              {/* Pinned Kraft Menu Note */}
              <div className="relative z-10 w-[86%] rounded-xl border border-[#C9AF82] bg-[#FCF7EC]/96 p-5 shadow-xl text-center space-y-2.5">
                <KraftMaskingTape className="absolute -top-2.5 left-1/2 -translate-x-1/2 rotate-[-2deg]" />
                <UtensilsCrossed className="mx-auto h-6 w-6 text-[#2F6E42]" />
                <h3 className="font-bn-serif text-2xl font-bold text-[#2D4A2E]">
                  {f.isBn ? 'বউভাত · আজকের মেনু' : 'Boubhat · Feast Menu'}
                </h3>
                <div className="h-px w-16 mx-auto bg-[#B7C9B2]" />
                <ul className="space-y-1.5">
                  {menuItems.map((dish) => (
                    <li key={dish} className="font-bengali text-xs font-semibold text-[#4A321F] flex items-center justify-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C5902E]" />
                      <span>{dish}</span>
                    </li>
                  ))}
                </ul>
                <p className="pt-1 font-bengali text-[10.5px] italic text-[#7E292E] font-medium">
                  {f.isBn ? 'পেট ভরে খেয়ে আসবেন, না বললেও প্লেট ভরবে!' : 'Come hungry — your plate will be filled with love!'}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Scene 8: Spiral Notebook RSVP Page */}
        {pager.scene === 8 && (
          <motion.div key="vd-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 h-full p-4 pt-13 pb-14 flex items-center justify-center">
            <div className="relative w-full h-full rounded-r-2xl rounded-l-md border border-[#D4BA92] notebook-ruled shadow-2xl pl-9 pr-4 py-5 flex flex-col items-center justify-center overflow-y-auto">
              <SpiralBindingRings />
              <p className="font-bn-serif text-2xl font-bold text-[#46291A] mb-2">{f.isBn ? 'আসছেন তো?' : 'Are You Coming?'}</p>
              <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} daysLeft={f.daysLeft} onReplay={() => pager.goTo(0)} />
            </div>
          </motion.div>
        )}

        {/* Scene 9: Warm Espresso-Chocolate Farewell */}
        {pager.scene === 9 && (
          <motion.div key="vd-9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center space-y-4" style={{ background: 'linear-gradient(180deg, #2B1A12 0%, #170D09 100%)' }}>
            <motion.img
              src={f.culture.seated}
              alt={f.coupleNames}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              className="h-44 w-auto object-contain sticker-cutout"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity }}
            />
            <div className="space-y-2 max-w-[290px]">
              <h3 className="font-bn-serif text-3xl font-bold text-[#F6D789]">{f.isBn ? 'ধন্যবাদ' : 'Thank You'}</h3>
              <p className="font-bengali text-xs text-[#EEDFC6] leading-relaxed">
                {f.isBn
                  ? 'আপনার দোয়া আর উপস্থিতি আমাদের সবচেয়ে বড় উপহার।'
                  : 'Your blessings and presence are the greatest gift we could ask for.'}
              </p>
              <p className="font-bn-serif text-lg font-semibold text-[#FFF4DC] pt-1">— {f.coupleNames}</p>
            </div>
            <button
              type="button"
              onClick={() => pager.goTo(0)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C577] bg-[#E6C577]/15 px-5 py-2 font-bengali text-xs font-semibold text-[#FFF4DC] hover:bg-[#E6C577]/30 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{f.isBn ? 'আবার দেখুন' : 'Replay Story'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 3: Bengali Watercolor & Red Thread (আঁচলের সুতো) — 10 Scenes       */
/* -------------------------------------------------------------------------- */
export function BengaliWatercolorEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, TEN_SCENES, props.compact, props.onAudioUnlock);
  const cultureTheme = props.design.cultureTheme || 'muslim';
  const sealMonogram = props.design.sealText?.trim() || (f.isBn ? 'আ সু' : 'A S');
  const showPhotos = props.design.showGallery !== false && (props.media?.length || 0) > 0;

  const ceremonyQuote = f.isBn
    ? cultureTheme === 'muslim'
      ? 'একটা সই, তিনটে কবুল আর আপনাদের দোয়া'
      : cultureTheme === 'hindu'
        ? 'সাত পাকের প্রতিজ্ঞা আর গুরুজনদের আশীর্বাদ'
        : cultureTheme === 'christian'
          ? 'দুটি মনের পবিত্র অঙ্গীকার আর পরিবারের ভালোবাসা'
          : 'ভালোবাসার নতুন পথচলার আনন্দঘন সূচনা'
    : cultureTheme === 'muslim'
      ? 'One signature, three Qubools & your heartfelt prayers'
      : 'A sacred promise of forever wrapped in family blessings';

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#E0C8AC] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(180deg, #FDF5E9 0%, #F6E2CE 60%, #EED2BC 100%)' }}
      onWheel={pager.onWheel} onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={TEN_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <ThreeAtmosphere mode="petals" className="z-10" />

      {/* Rotating Crimson Alpona Watermark */}
      <motion.svg viewBox="0 0 360 360" className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 opacity-22 z-0" animate={{ rotate: 360 }} transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}>
        <circle cx="180" cy="180" r="140" stroke="#9B2D30" strokeWidth="2" fill="none" strokeDasharray="8 6" />
        {[0, 30, 60, 90, 120, 150].map((d) => (
          <ellipse key={d} cx="180" cy="180" rx="120" ry="34" transform={`rotate(${d} 180 180)`} stroke="#9B2D30" strokeWidth="1.2" fill="none" />
        ))}
      </motion.svg>

      {/* Continuous Animated Crimson Silk Thread weaving along the story */}
      <svg viewBox="0 0 420 760" className="pointer-events-none absolute inset-0 h-full w-full z-10 opacity-55" fill="none" aria-hidden="true">
        <motion.path
          key={`thread-${pager.scene}`}
          d={
            pager.scene % 2 === 0
              ? 'M18 -10 C60 120 10 260 38 380 C68 500 12 620 42 780'
              : 'M402 -10 C360 140 412 280 382 410 C350 530 406 640 378 780'
          }
          stroke="#A12429"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.35, ease: 'easeInOut' }}
        />
      </svg>

      <AnimatePresence mode="wait">
        {/* Scene 0: Stitched Cream Envelope pulling the red thread */}
        {pager.scene === 0 && (
          <motion.div key="bw-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <img src="/images/storybook/theme-watercolor-bengal.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28" />
            <FallingRosePetals tone="rose" className="z-0" />
            <span className="relative z-10 rounded-full bg-[#8B1E24]/12 px-4 py-1 font-bengali text-xs font-bold text-[#8B1E24]">
              {f.isBn ? 'আমরা বিয়ে করছি!' : "We're Getting Married!"}
            </span>
            <motion.img src={f.culture.standing} alt={f.coupleNames} className="relative z-10 h-44 w-auto object-contain drop-shadow-xl -mb-7" animate={{ y: [0, -5, 0] }} transition={{ duration: 4.4, repeat: Infinity }} />
            <div className="relative z-20 w-[88%] max-w-[295px] rounded-md border-2 border-dashed border-[#A12429]/70 bg-[#FCF5E8]/95 px-5 py-6 shadow-2xl paper-grain">
              <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-[#84272D] border border-[#E2B2A2] shadow flex items-center justify-center">
                <span className="font-bn-serif text-[10px] font-bold text-[#FFF3E2]">{sealMonogram}</span>
              </div>
              <h2 className="font-bn-serif text-2xl font-bold text-[#6B1A1F]">{f.coupleNames}</h2>
              <p className="font-bengali text-[11px] text-[#7A4B38] mt-1">{f.dateText}</p>
            </div>
            <SwayingWaxSealTag label={f.isBn ? 'সুতো টেনে\nখুলুন' : 'Pull the\nThread'} onClick={() => pager.goTo(1)} />
          </motion.div>
        )}

        {/* Scene 1: "দুই পরিবারের পক্ষ থেকে" Family Scroll */}
        {pager.scene === 1 && (
          <motion.div key="bw-1" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="w-full max-w-[325px] rounded-2xl border-2 border-[#C89460]/70 bg-[#FFFDF8]/94 p-6 shadow-2xl space-y-3 paper-grain">
              <p className="font-bengali text-[11px] font-semibold text-[#9B2D30]">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <div className="h-px w-16 mx-auto bg-[#D9A76E]" />
              <p className="font-bn-serif text-xl font-bold text-[#4E1B16]">
                {f.isBn ? 'দুই পরিবারের পক্ষ থেকে' : 'With Love from Both Families'}
              </p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#7E1F25]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#6B4A37] leading-relaxed">{f.messageText}</p>
            </div>
          </motion.div>
        )}

        {/* Scene 2: ECG Heartbeat Red Thread Chapter */}
        {pager.scene === 2 && (
          <motion.div key="bw-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5 text-center space-y-4">
            <motion.img
              src={f.culture.seated}
              alt={f.coupleNames}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              className="h-44 w-auto object-contain drop-shadow-2xl"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            {/* Full-width Animated Crimson ECG Heartbeat Line */}
            <svg viewBox="0 0 380 90" className="w-full max-w-[340px] h-20 overflow-visible" fill="none" aria-hidden="true">
              <motion.path
                d="M0 50 L95 50 L115 24 L132 76 L154 12 L176 74 L196 50 L215 50 C225 32 245 32 245 50 C245 32 265 32 275 50 L380 50"
                stroke="#9B2329"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
              />
              <motion.circle
                r="5"
                fill="#C42B33"
                className="drop-shadow-[0_0_8px_rgba(196,43,51,0.9)]"
                animate={{ cx: [0, 380], cy: [50, 50] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              />
            </svg>
            <div className="rounded-xl bg-[#FFFDF8]/92 border border-[#DFC0A8] px-5 py-3 shadow-lg max-w-[300px]">
              <p className="font-bn-serif text-xl font-bold text-[#6B1A1F]">
                {f.isBn ? 'এদের নতুন জীবনের শুরুতে আপনাকে পাশে চাই' : 'Wanting you beside us as our forever begins'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Scene 3: Live 4-Unit Countdown ("আর তর সইছে না") */}
        {pager.scene === 3 && (
          <motion.div key="bw-3" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5 text-center space-y-4">
            <span className="rounded-full bg-[#7E1F25] px-4 py-1 font-bengali text-xs font-bold text-[#FFF6EA] shadow">
              {f.isBn ? 'আর তর সইছে না!' : 'Counting Every Heartbeat!'}
            </span>
            <h3 className="font-bn-serif text-2xl font-bold text-[#5E1A1E]">{f.isBn ? 'কবে, কোথায়' : 'Save Our Date'}</h3>
            <LiveCountdownBoxes eventDate={props.eventDate} eventTime={props.eventTime} isBn={f.isBn} variant="crimson" />
            <div className="rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/94 px-5 py-3.5 shadow-lg space-y-1 max-w-[300px]">
              <p className="font-bengali text-xs font-bold text-[#5E1A1E]">{f.dateText} · {f.timeText}</p>
              <p className="font-bengali text-[11px] text-[#7A543E]">{f.venueText}</p>
            </div>
            <CalendarAndMapActions
              mapUrl={f.mapUrl}
              title={`${f.coupleNames} — ${f.eventTitle}`}
              venue={f.venueText}
              address={f.addressText}
              eventDate={props.eventDate}
              eventTime={props.eventTime}
              isBn={f.isBn}
              tone="crimson"
            />
          </motion.div>
        )}

        {/* Scene 4: Holud & Mehendi Story Chapter */}
        {pager.scene === 4 && (
          <motion.div key="bw-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center space-y-3" style={{ background: 'linear-gradient(180deg, #FDF0C7 0%, #F5D593 100%)' }}>
            <SwayingMarigoldGarlands className="z-10" />
            <motion.img
              src={f.culture.mehendi}
              alt="Mehendi & Holud"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }}
              className="relative z-20 h-44 w-auto object-contain drop-shadow-2xl mt-8"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.2, repeat: Infinity }}
            />
            <div className="relative z-20 w-full max-w-[310px] rounded-2xl border border-[#E2B862] bg-[#FFFDF5]/94 p-5 shadow-xl space-y-1.5">
              <p className="font-bn-serif text-2xl font-bold text-[#8A3B0E]">{f.schedule[0]?.title || (f.isBn ? 'মেহেদি ও হলুদ' : 'Mehendi & Holud')}</p>
              <p className="font-bengali text-xs font-bold text-[#B36A12]">{f.schedule[0]?.time}</p>
              <p className="font-bengali text-xs text-[#6B4A22] leading-relaxed">
                {f.isBn ? 'এই দুটো হাত আজ শুধু লাল নয়, নতুন স্বপ্নে আঁকা।' : 'Henna, marigold laughter, and melodies under glowing skies.'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Scene 5: Akd / Main Ceremony Chapter */}
        {pager.scene === 5 && (
          <motion.div key="bw-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-14 px-5 text-center">
            <SceneWipeTransition triggerKey="bw-gate" variant="splash" />
            <GlidingSongbirds className="z-10" />
            <img src="/images/props/palace-gate-arch.png" alt="Palace Gate" className="absolute inset-x-0 bottom-[18%] mx-auto max-h-[72%] w-auto max-w-[96%] object-contain drop-shadow-2xl z-10" />
            <motion.img src={f.culture.standing} alt={f.coupleNames} className="relative z-20 h-[36%] w-auto object-contain drop-shadow-xl -mb-3" animate={{ y: [0, -4, 0] }} transition={{ duration: 4.6, repeat: Infinity }} />
            <div className="relative z-30 w-full max-w-[310px] rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/95 p-4 shadow-2xl space-y-1">
              <p className="font-bn-serif text-xl font-bold text-[#61171B]">{f.eventTitle}</p>
              <p className="font-bengali text-xs italic text-[#7A3F32]">{ceremonyQuote}</p>
              <p className="font-bengali text-[11px] font-semibold text-[#5E3F2C]">{f.dateText} · {f.timeText}</p>
            </div>
          </motion.div>
        )}

        {/* Scene 6: Boubhat Feast Story Chapter */}
        {pager.scene === 6 && (
          <motion.div key="bw-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5 text-center space-y-3" style={{ background: 'linear-gradient(180deg, #FCECD8 0%, #F2CFAE 100%)' }}>
            <FallingRosePetals tone="rose" className="z-10" />
            <motion.img
              src="/images/props/palki-palanquin.png"
              alt="Royal Palanquin"
              className="relative z-20 w-[90%] max-w-[340px] object-contain drop-shadow-2xl"
              initial={{ x: -110, opacity: 0 }}
              animate={{ x: [0, 8, 0], y: [0, -5, 0], opacity: 1 }}
              transition={{ x: { duration: 1.2 }, y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } }}
            />
            <div className="relative z-20 w-full max-w-[315px] rounded-2xl border border-[#DFC09C] bg-[#FFFDF8]/95 p-5 shadow-xl space-y-2">
              <p className="font-bn-serif text-2xl font-bold text-[#6B1A1F]">{f.isBn ? f.culture.receptionTitleBn : f.culture.receptionTitleEn}</p>
              <p className="font-bengali text-xs text-[#6E493A]">
                {f.isBn ? 'পেট ভরে খেয়ে আসবেন, না বললেও প্লেট ভরবে!' : 'Feast till you smile — seconds are practically mandatory!'}
              </p>
              <CalendarAndMapActions
                mapUrl={f.mapUrl}
                title={`${f.coupleNames} — Reception`}
                venue={f.venueText}
                address={f.addressText}
                eventDate={props.eventDate}
                eventTime={props.eventTime}
                isBn={f.isBn}
                tone="crimson"
              />
            </div>
          </motion.div>
        )}

        {/* Scene 7: "কিছু মুহূর্ত" (Golden Frame Optional Gallery or Bengal Village) */}
        {pager.scene === 7 && (
          <motion.div key="bw-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5" style={{ background: 'linear-gradient(180deg, #F6E6C6 0%, #DFEBDC 54%, #9CB8B2 100%)' }}>
            <SwayingPalmAndBamboo className="z-10" />
            <FlowingPaperRiver className="z-10" />
            <p className="relative z-20 font-bn-serif text-2xl font-bold text-[#4E1B16] mb-3 drop-shadow-sm">
              {f.isBn ? 'কিছু মুহূর্ত' : 'Cherished Moments'}
            </p>
            {showPhotos ? (
              <div className="relative z-20 w-full max-w-[320px] rounded-xl border-4 border-[#C89C4C] bg-[#FFFDF8] p-2.5 shadow-2xl grid grid-cols-2 gap-2">
                {(props.media || []).slice(0, 4).map((m) => (
                  <img key={m.id} src={m.url} alt="" className="h-28 w-full object-cover rounded" />
                ))}
              </div>
            ) : (
              <div className="relative z-20 w-full h-[260px] flex items-end justify-center">
                <img src="/images/cutouts/village-hut.png" alt="Bengal Cottage" className="absolute right-[-2%] top-0 w-[68%] max-w-[250px] object-contain drop-shadow-xl" />
                <img src={f.culture.standing} alt={f.coupleNames} className="absolute left-6 bottom-0 h-[85%] w-auto object-contain drop-shadow-xl" />
              </div>
            )}
          </motion.div>
        )}

        {/* Scene 8: Red Postbox Wishes + RSVP ("আপনি কি আসছেন?") */}
        {pager.scene === 8 && (
          <motion.div key="bw-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5 overflow-y-auto py-14">
            <p className="font-bn-serif text-2xl font-bold text-[#61171B] mb-2">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} daysLeft={f.daysLeft} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}

        {/* Scene 9: Joyful Lantern Farewell ("দেখা হবে! ভালোবাসা নেবেন") */}
        {pager.scene === 9 && (
          <motion.div key="bw-9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center space-y-4" style={{ background: 'radial-gradient(circle at 50% 35%, #6B2329 0%, #3E1216 100%)' }}>
            <SwingingPaperLanterns className="z-10" />
            <motion.img
              src="/images/props/palki-palanquin.png"
              alt="Farewell Palanquin"
              className="relative z-20 w-[78%] max-w-[290px] object-contain drop-shadow-2xl mt-20"
              animate={{ x: [-6, 6, -6] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative z-20 rounded-2xl border border-[#DFBE74]/50 bg-[#2A0B0E]/70 px-5 py-4 backdrop-blur-sm space-y-1.5">
              <h3 className="font-bn-serif text-2xl font-bold text-[#F6D789]">
                {f.isBn ? 'দেখা হবে! ভালোবাসা নেবেন' : 'See You There! With All Our Love'}
              </h3>
              <p className="font-bengali text-xs text-[#FFF0D2]">— {f.coupleNames}</p>
            </div>
            <button
              type="button"
              onClick={() => pager.goTo(0)}
              className="relative z-20 inline-flex items-center gap-1.5 rounded-full border border-[#E6C577] bg-[#E6C577]/20 px-5 py-2 font-bengali text-xs font-semibold text-[#FFF4DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{f.isBn ? 'আবার দেখুন' : 'Replay'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 4: Blush Floral Gazebo & Chandelier (ফুলের খাম) — 8 Scenes          */
/* -------------------------------------------------------------------------- */
export function BlushFloralEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const pager = useScenePager(props.defaultOpen ? 1 : 0, EIGHT_SCENES, props.compact, props.onAudioUnlock);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  useDiscreteWheelTrap(
    stageRef,
    (dir) => {
      if (dir > 0 && pager.scene < EIGHT_SCENES - 1) pager.goTo(pager.scene + 1);
      else if (dir < 0 && pager.scene > 0) pager.goTo(pager.scene - 1);
    },
    !props.compact
  );

  return (
    <div
      ref={stageRef}
      className={`relative mx-auto overflow-hidden overscroll-contain border-[#E5C9C8] ${getFrameClass(props)}`}
      style={{ background: 'linear-gradient(180deg, #F8ECEA 0%, #EFE0DF 55%, #E7D2D1 100%)' }}
      onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={EIGHT_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      <DriftingPaperClouds tint="#FFF8F7" />
      <ThreeAtmosphere mode="petals" className="z-10" />

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="bf-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center space-y-4">
            <img src="/images/storybook/theme-blush-floral.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35" />
            <SwayingBotanicalFrame tone="blush" className="z-0" />
            <FlutteringButterflies tone="blush" className="z-10" />
            <div className="relative z-20 w-[86%] max-w-[290px] aspect-[1.45/1] rounded-md bg-[#F9EAE9]/95 border-2 border-dashed border-[#D3A0A3] shadow-2xl flex flex-col items-center justify-center p-5 paper-grain">
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-[#C89295]/85" />
              <div className="relative z-10 h-14 w-14 rounded-full bg-[#9E5258] border-2 border-[#F4D5D3] flex items-center justify-center shadow-lg">
                <Sparkles className="h-5 w-5 text-[#FFF5F2]" />
              </div>
              {/* Swinging Silk Pink Tassel */}
              <motion.div
                className="relative z-10 mt-1 flex flex-col items-center origin-top"
                animate={{ rotate: [-5, 5, -5] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="h-6 w-[2px] bg-[#C88D88]" />
                <div className="h-8 w-3 rounded-b-full bg-gradient-to-b from-[#D4979A] to-[#B0696F] shadow" />
              </motion.div>
            </div>
            <h2 className="relative z-20 font-bn-serif text-3xl font-bold text-[#612C30]">{f.coupleNames}</h2>
            <SwayingWaxSealTag label={f.isBn ? 'ফুলের খাম\nখুলুন' : 'Open Floral\nEnvelope'} onClick={() => pager.goTo(1)} />
          </motion.div>
        )}
        {pager.scene === 1 && (
          <motion.div key="bf-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-14">
            <FallingRosePetals tone="rose" className="z-20" />
            <FlutteringButterflies tone="blush" className="z-20" />
            <img src="/images/props/floral-carriage-rose.png" alt="Floral Gazebo" className="absolute inset-x-0 bottom-[14%] mx-auto max-h-[78%] w-auto max-w-[98%] object-contain z-10 drop-shadow-2xl" />
            <motion.img src={f.culture.standing} alt={f.coupleNames} className="relative z-20 h-[44%] w-auto object-contain drop-shadow-xl" animate={{ y: [0, -4, 0] }} transition={{ duration: 4.5, repeat: Infinity }} />
          </motion.div>
        )}
        {pager.scene === 2 && (
          <motion.div key="bf-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center">
            <SceneWipeTransition triggerKey="bf-msg" variant="splash" />
            <FlutteringButterflies tone="blush" className="z-10" />
            <div className="relative z-20 rounded-2xl border border-[#E6C9C7] bg-[#FFFDFB]/94 p-6 shadow-xl space-y-2.5">
              <Sparkles className="mx-auto h-5 w-5 text-[#B87174]" />
              <p className="font-bengali text-xs font-semibold text-[#9C575B]">{f.eventTitle}</p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#5E282C]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#7C5052] leading-relaxed">{f.messageText}</p>
            </div>
          </motion.div>
        )}
        {pager.scene === 3 && (
          <motion.div key="bf-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-14" style={{ background: 'linear-gradient(180deg, #2D1821 0%, #4C2430 60%, #6A3541 100%)' }}>
            <SwayingChandelier className="z-20" />
            <PartingVelvetCurtains open className="z-30" />
            <motion.img src={f.culture.seated} alt={f.coupleNames} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} className="relative z-20 max-h-[50%] w-auto max-w-[90%] object-contain drop-shadow-2xl" />
          </motion.div>
        )}
        {pager.scene === 4 && (
          <motion.div key="bf-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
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
        {pager.scene === 5 && (
          <motion.div key="bf-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className="h-7 w-7 text-[#9C575B]" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#5E282C]">{f.venueText}</h3>
            <p className="font-bengali text-xs text-[#7C5052]">{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#8C454A] px-5 py-2 font-bengali text-xs text-[#FFF8F6]">
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}
        {pager.scene === 6 && <PostboxWishesScene key="bf-6" slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} bg="linear-gradient(180deg, #F6E6E5 0%, #E7D0D0 100%)" />}
        {pager.scene === 7 && (
          <motion.div key="bf-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-20 flex h-full flex-col items-center justify-center px-5">
            <p className="font-bn-serif text-2xl font-bold text-[#5E282C] mb-2">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} daysLeft={f.daysLeft} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 5: Festive Celebration (Holud Swing / Moonlit Boat) — 8 Scenes      */
/* -------------------------------------------------------------------------- */
export function FestiveCelebrationEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useLocalizedFields(props, lang);
  const isHolud = props.theme.slug === 'holud-invitation';
  const pager = useScenePager(props.defaultOpen ? 1 : 0, EIGHT_SCENES, props.compact, props.onAudioUnlock);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  useDiscreteWheelTrap(
    stageRef,
    (dir) => {
      if (dir > 0 && pager.scene < EIGHT_SCENES - 1) pager.goTo(pager.scene + 1);
      else if (dir < 0 && pager.scene > 0) pager.goTo(pager.scene - 1);
    },
    !props.compact
  );

  return (
    <div
      ref={stageRef}
      className={`relative mx-auto overflow-hidden overscroll-contain ${getFrameClass(props)}`}
      style={{
        borderColor: isHolud ? '#E6C275' : '#3C4662',
        background: isHolud
          ? 'linear-gradient(180deg, #FFF3CC 0%, #FCE2A2 55%, #F2CA6C 100%)'
          : 'linear-gradient(180deg, #0D1628 0%, #1B2945 58%, #2B2235 100%)',
      }}
      onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      <StageChrome scene={pager.scene} total={EIGHT_SCENES} lang={lang} setLang={setLang} goTo={pager.goTo} compact={props.compact} fullScreenMobile={props.fullScreenMobile} />
      {isHolud ? (
        <>
          <SwayingMarigoldGarlands className="z-20" />
          <SwayingBuntingFlags palette="holud" className="z-20" />
          <FallingRosePetals tone="marigold" className="z-10" />
          <ThreeAtmosphere mode="marigold" className="z-10" />
        </>
      ) : (
        <>
          <RisingSparkleComets className="z-0" />
          <FloatingSkyLanterns className="z-10" />
          <ThreeAtmosphere mode="lanterns" className="z-10" />
        </>
      )}

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="fc-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-end pb-16 px-6 text-center space-y-4">
            {!isHolud && (
              <motion.div
                className="absolute top-16 left-1/2 -translate-x-1/2 h-24 w-24 rounded-full"
                style={{ background: 'radial-gradient(circle, #FFFBF0 0%, #F5DFB0 60%, rgba(245,223,176,0) 76%)' }}
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.3 }}
              />
            )}
            <motion.img
              src={isHolud ? f.culture.mehendi : f.culture.standing}
              alt={f.coupleNames}
              className="max-h-[46%] w-auto max-w-[85%] object-contain drop-shadow-2xl"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.4, repeat: Infinity }}
            />
            <div className="space-y-1">
              <p className={`font-bengali text-xs font-semibold ${isHolud ? 'text-[#8C520C]' : 'text-[#F0CF7F]'}`}>{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <h2 className={`font-bn-serif text-3xl font-bold ${isHolud ? 'text-[#5A2F06]' : 'text-[#FFF5DE]'}`}>{f.coupleNames}</h2>
            </div>
            <button type="button" onClick={() => pager.goTo(1)} className={`rounded-full px-6 py-2.5 font-bengali text-xs font-bold shadow-lg ${isHolud ? 'bg-[#9E3D0B] text-[#FFF8E6]' : 'bg-gradient-to-r from-[#D8B454] to-[#B68D34] text-[#281B0B]'}`}>
              {f.isBn ? 'উৎসবে যোগ দিন ✨' : 'Enter Celebration ✨'}
            </button>
          </motion.div>
        )}
        {pager.scene === 1 && (
          <motion.div key="fc-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4">
            {isHolud ? (
              <>
                <FlutteringButterflies tone="gold" className="z-20" />
                <motion.img
                  src="/images/props/holud-stage-marigold.png"
                  alt="Holud Swing Stage"
                  className="w-[96%] max-w-[390px] object-contain drop-shadow-2xl origin-top"
                  animate={{ rotate: [-2.2, 2.2, -2.2] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <p className="mt-3 font-bn-serif text-2xl font-bold text-[#6E3608]">{f.isBn ? 'গায়ে হলুদের দোলনা' : 'Marigold Swing Celebration'}</p>
              </>
            ) : (
              <>
                <FlowingPaperRiver className="z-10" />
                <motion.img
                  src="/images/props/moonlit-boat-lantern.png"
                  alt="Moonlit Boat"
                  className="relative z-20 w-[94%] max-w-[380px] object-contain drop-shadow-2xl mt-20"
                  animate={{ y: [0, -8, 0], rotate: [-1.8, 1.8, -1.8] }}
                  transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <p className="relative z-20 mt-4 font-bn-serif text-2xl font-bold text-[#FBE9BD]">{f.isBn ? 'জ্যোৎস্নার ভেলা' : 'Moonlit Night Voyage'}</p>
              </>
            )}
          </motion.div>
        )}
        {pager.scene === 2 && (
          <motion.div key="fc-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-16">
            {isHolud ? <SwingingBrassLanterns className="z-20" /> : <SwayingChandelier className="z-20" />}
            {!isHolud && <img src="/images/props/palace-gate-arch.png" alt="Arch" className="absolute inset-x-0 bottom-[14%] mx-auto max-h-[76%] w-auto object-contain opacity-85 z-10" />}
            <motion.img src={f.culture.seated} alt={f.coupleNames} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} className="relative z-20 max-h-[50%] w-auto max-w-[90%] object-contain drop-shadow-2xl" />
          </motion.div>
        )}
        {pager.scene === 3 && (
          <motion.div key="fc-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center">
            {!isHolud && <SwingingPaperLanterns className="z-10" />}
            <div className={`relative z-20 rounded-2xl p-6 border shadow-xl space-y-2.5 backdrop-blur-sm ${isHolud ? 'bg-[#FFFDF5]/92 border-[#E6C06C] text-[#4E2A06]' : 'bg-[#141F36]/82 border-[#D8B465]/40 text-[#FFF5DD] mt-24'}`}>
              <p className="font-bengali text-xs font-semibold opacity-85">{f.eventTitle}</p>
              <h2 className="font-bn-serif text-3xl font-bold">{f.coupleNames}</h2>
              <p className="font-bengali text-xs leading-relaxed opacity-95">{f.messageText}</p>
            </div>
          </motion.div>
        )}
        {pager.scene === 4 && (
          <motion.div key="fc-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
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
        {pager.scene === 5 && (
          <motion.div key="fc-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className={`h-8 w-8 ${isHolud ? 'text-[#9E3D0B]' : 'text-[#F0CF7F]'}`} />
            <h3 className={`font-bn-serif text-2xl font-bold ${isHolud ? 'text-[#4E2A06]' : 'text-[#FFF5DD]'}`}>{f.venueText}</h3>
            <p className={`font-bengali text-xs ${isHolud ? 'text-[#6D410E]' : 'text-[#E5D7B8]'}`}>{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-bengali text-xs shadow ${isHolud ? 'bg-[#9E3D0B] text-[#FFF8E6]' : 'bg-[#D8B454] text-[#281B0B]'}`}>
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}
        {pager.scene === 6 && <PostboxWishesScene key="fc-6" slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} bg={isHolud ? 'linear-gradient(180deg, #FFF3CC 0%, #F4CE74 100%)' : 'linear-gradient(180deg, #101A30 0%, #24213A 100%)'} />}
        {pager.scene === 7 && (
          <motion.div key="fc-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <p className={`font-bn-serif text-2xl font-bold mb-2 ${isHolud ? 'text-[#4E2A06]' : 'text-[#FFF5DD]'}`}>{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <HangingRsvpPanel slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} daysLeft={f.daysLeft} dark={!isHolud} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
