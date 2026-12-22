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
  RotateCcw,
} from 'lucide-react';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { getCultureAssets } from './cultureAssets';
import {
  SwayingMarigoldGarlands,
  SwayingBuntingFlags,
  GlidingSongbirds,
  FlutteringButterflies,
  SwingingBrassLanterns,
  FlowingPaperRiver,
  FallingRosePetals,
  SwayingWaxSealTag,
} from './LivingPapercutLayers';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { toBengaliDigits } from '@/lib/utils';
import type { DioramaInvitationProps } from './KagojerGhorDiorama';
import type { AttendanceStatus } from '@/types';

const EIGHT = 8;

function frameClass(props: DioramaInvitationProps) {
  if (props.fullScreenMobile) {
    return 'w-full max-w-none h-[100dvh] rounded-none border-0 shadow-none sm:max-w-[430px] sm:h-[88dvh] sm:min-h-[640px] sm:max-h-[820px] sm:rounded-[1.8rem] sm:border sm:shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  if (props.embedded) {
    return 'w-full max-w-[420px] h-[78vh] min-h-[600px] max-h-[760px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
  }
  return 'w-full max-w-[420px] h-[86vh] min-h-[640px] max-h-[820px] rounded-[1.8rem] border shadow-[0_28px_80px_-20px_rgba(45,28,16,0.45)]';
}

function usePager(initial = 0, onUnlock?: () => void) {
  const [scene, setScene] = React.useState(initial);
  const wheelLock = React.useRef(0);
  const startY = React.useRef<number | null>(null);
  const goTo = (n: number) => {
    const c = Math.max(0, Math.min(EIGHT - 1, n));
    setScene(c);
    if (c > 0) onUnlock?.();
  };
  return {
    scene,
    goTo,
    onWheel: (e: React.WheelEvent<HTMLDivElement>) => {
      const now = Date.now();
      if (now - wheelLock.current < 650 || Math.abs(e.deltaY) < 24) return;
      wheelLock.current = now;
      if (e.deltaY > 0 && scene < EIGHT - 1) goTo(scene + 1);
      else if (e.deltaY < 0 && scene > 0) goTo(scene - 1);
    },
    onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => {
      startY.current = e.touches[0]?.clientY ?? null;
    },
    onTouchEnd: (e: React.TouchEvent<HTMLDivElement>) => {
      if (startY.current === null) return;
      const d = startY.current - (e.changedTouches[0]?.clientY ?? startY.current);
      startY.current = null;
      if (Math.abs(d) < 42) return;
      if (d > 0 && scene < EIGHT - 1) goTo(scene + 1);
      else if (d < 0 && scene > 0) goTo(scene - 1);
    },
  };
}

function useFields(props: DioramaInvitationProps, lang: 'bn' | 'en') {
  const isBn = lang === 'bn';
  const culture = getCultureAssets(props.design.cultureTheme);
  const loc = isBn ? props.content.bn : props.content.en;
  const coupleNames = loc.coupleNames?.trim() || (isBn ? 'আরবিন ও সুমাইয়া' : 'Arbin & Sumaiya');
  const eventTitle = loc.eventTitle?.trim() || (isBn ? culture.ceremonyTitleBn : culture.ceremonyTitleEn);
  const dateText = loc.dateLabel?.trim() || props.eventDate || (isBn ? '১৮ ডিসেম্বর ২০২৬' : '18 December 2026');
  const timeText = loc.timeLabel?.trim() || props.eventTime || (isBn ? 'সন্ধ্যা ৬:৩০' : '6:30 PM');
  const venueText = loc.venueName?.trim() || (isBn ? 'দ্য আইভরি প্যাভিলিয়ন, গুলশান' : 'The Ivory Pavilion, Gulshan');
  const addressText = loc.venueAddress?.trim() || (isBn ? 'রোড ৪২, গুলশান-২, ঢাকা ১২১২' : 'Road 42, Gulshan-2, Dhaka 1212');
  const messageText =
    loc.message?.trim() ||
    (isBn ? 'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।' : 'We warmly invite you to share in our joy and blessings.');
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
            { title: 'গায়ে হলুদ', time: 'সন্ধ্যা ৬:০০', description: 'গাঁদা ফুল ও গানের উৎসব' },
            { title: culture.ceremonyTitleBn, time: 'রাত ৭:৩০', description: 'দোয়া ও শুভক্ষণের শুরু' },
            { title: 'প্রীতিভোজ', time: 'রাত ৮:৩০', description: 'সাদর আপ্যায়ন' },
          ]
        : [
            { title: 'Gaye Holud', time: '6:00 PM', description: 'Marigolds & songs' },
            { title: culture.ceremonyTitleEn, time: '7:30 PM', description: 'Vows & blessings' },
            { title: 'Banquet Dinner', time: '8:30 PM', description: 'Festive feast' },
          ];
  return { isBn, culture, coupleNames, eventTitle, dateText, timeText, venueText, addressText, messageText, mapUrl, schedule };
}

function SharedRsvpCard({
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
        body: { guestName: name.trim(), attendanceStatus: choice, guestCount: choice === 'not_attending' ? 0 : 1, website: '' },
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
        <button type="button" onClick={onReplay} className="inline-flex items-center gap-1 rounded-full border border-current/30 px-3.5 py-1 font-bengali text-[11px]">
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
        ] as const).map((t) => {
          const active = choice === t.id;
          return (
            <motion.button
              key={t.id}
              type="button"
              onClick={() => setChoice(t.id)}
              className="flex flex-col items-center origin-top focus:outline-none"
              animate={{ rotate: active ? 0 : [...t.sway] }}
              transition={{ duration: 4.1, repeat: active ? 0 : Infinity, ease: 'easeInOut' }}
            >
              <div className={`h-6 w-[2px] ${dark ? 'bg-[#D9B462]' : 'bg-[#8E704B]'}`} />
              <div
                className={`min-w-[114px] px-3 pt-4 pb-3 text-center font-bengali text-xs font-bold shadow-lg ${
                  active
                    ? 'bg-gradient-to-b from-[#7E292E] to-[#53191D] text-[#FFF7E8] ring-2 ring-[#DFB864]'
                    : dark
                      ? 'bg-white/15 text-[#FFF4DC] border border-white/25'
                      : 'bg-gradient-to-b from-[#FCF7EC] to-[#EFE2C8] text-[#4A2D1B] border border-[#D4B98A]'
                }`}
                style={{ clipPath: 'polygon(16% 0%, 84% 0%, 100% 20%, 100% 100%, 0% 100%, 0% 20%)' }}
              >
                {isBn ? t.bn : t.en}
              </div>
            </motion.button>
          );
        })}
      </div>
      <form onSubmit={submit} className={`rounded-2xl border p-4 space-y-2 shadow-lg ${dark ? 'bg-[#0F2426]/85 border-[#D8B465]/40' : 'bg-[#FFFDF8]/95 border-[#DFC9A4]'}`}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={isBn ? 'আপনার পুরো নাম *' : 'Your full name *'} className={`w-full rounded-xl border px-3 py-2 font-bengali text-xs focus:outline-none ${dark ? 'bg-white/10 border-white/25 text-[#FFF8EA] placeholder:text-white/55' : 'bg-[#FAF6EC] border-[#DDD0B6] text-[#3C2418]'}`} />
        <button type="submit" disabled={busy} className="w-full h-10 rounded-full bg-gradient-to-r from-[#D4AE52] to-[#B88D31] font-bengali text-xs font-bold text-[#2C1C0E] shadow flex items-center justify-center gap-1.5">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isBn ? 'জানিয়ে দিন' : 'Confirm RSVP'}
        </button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 6: পুরান ঢাকার গলি (Old Dhaka Lane — wedding_13, 8 scenes)            */
/* -------------------------------------------------------------------------- */
export function OldDhakaLaneEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useFields(props, lang);
  const pager = usePager(props.defaultOpen ? 1 : 0, props.onAudioUnlock);
  const showPhotos = props.design.showGallery !== false && (props.media?.length || 0) > 0;

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#D5B58A] bg-[#EDD7B8] ${frameClass(props)}`}
      onWheel={pager.onWheel} onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      {/* Textured Heritage Backdrop drifting with scene parallax */}
      <motion.img
        src="/images/storybook/scene-bengal-village.jpg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        style={{ filter: 'sepia(0.28) saturate(1.18)' }}
        animate={{ scale: 1.08 + pager.scene * 0.02, x: -pager.scene * 6 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FCE6C4]/75 via-[#EBC899]/40 to-[#7A4424]/45" />

      <SwayingMarigoldGarlands className="z-20" />
      <SwayingBuntingFlags palette="holud" className="z-20" />
      <GlidingSongbirds className="z-10" />
      <ThreeAtmosphere mode="marigold" className="z-10 opacity-75" />

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-50 flex items-center justify-between px-3.5">
        <span className="pointer-events-auto rounded-full bg-[#4E2414]/75 px-2.5 py-1 text-[10px] font-medium text-[#FFF6E4] backdrop-blur-md">
          {f.isBn ? `${toBengaliDigits(pager.scene + 1)} / ৮` : `${pager.scene + 1} / 8`}
        </span>
        <div className="pointer-events-auto flex items-center rounded-full bg-[#FFFDF8]/95 p-0.5 shadow-md border border-[#E5D7C0]">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold ${f.isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${!f.isBn ? 'bg-[#4E1B16] text-[#FFFDF8]' : 'text-[#4E382A]'}`}>EN</button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="od-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-4">
            <img src="/images/props/palace-gate-arch.png" alt="Old Dhaka Gate" className="max-h-[44%] w-auto object-contain drop-shadow-2xl" />
            <div className="rounded-2xl border-2 border-[#C8933A] bg-[#FCF4E3]/95 px-6 py-4 shadow-xl paper-grain">
              <p className="font-bengali text-xs font-bold text-[#9A3A1E]">{f.isBn ? 'পুরান ঢাকার গলি' : 'An Old Dhaka Lane'}</p>
              <h2 className="mt-1 font-bn-serif text-3xl font-bold text-[#4E1B16]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#6E4427] mt-0.5">{f.dateText}</p>
            </div>
            <SwayingWaxSealTag label={f.isBn ? 'গলিতে প্রবেশ\nকরুন' : 'Enter the\nLane'} onClick={() => pager.goTo(1)} />
          </motion.div>
        )}

        {pager.scene === 1 && (
          <motion.div key="od-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-end pb-20 px-6 text-center">
            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="max-h-[50%] w-auto object-contain drop-shadow-2xl"
              initial={{ x: -120, opacity: 0 }}
              animate={{ x: [0, 12, 0], y: [0, -5, 0], opacity: 1 }}
              transition={{ x: { duration: 1.2 }, y: { duration: 3.4, repeat: Infinity } }}
            />
            <div className="mt-3 rounded-xl border-2 border-[#9B3B1E]/60 bg-[#FFF8EA]/95 px-5 py-3 shadow-xl">
              <p className="font-bn-serif text-xl font-bold text-[#531E14]">{f.eventTitle}</p>
              <p className="font-bengali text-xs text-[#6E4528] mt-0.5">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
            </div>
          </motion.div>
        )}

        {pager.scene === 2 && (
          <motion.div key="od-2" initial={{ opacity: 0, rotate: -3 }} animate={{ opacity: 1, rotate: -1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6">
            {/* Painted Street Wall Poster for Holud / Mehendi */}
            <div className="w-full rounded-md border-4 border-[#B84A24] bg-[#FDEAB2] p-6 shadow-[0_20px_40px_rgba(68,28,12,0.4)] text-center space-y-2 paper-grain">
              <span className="inline-block bg-[#9A2A1A] px-3 py-0.5 font-bengali text-[10px] font-bold text-[#FFF6DC] tracking-wider">
                {f.isBn ? 'দেয়াল পোস্টার' : 'WALL POSTER'}
              </span>
              <h3 className="font-bn-serif text-3xl font-bold text-[#6E1F14]">{f.schedule[0]?.title}</h3>
              <p className="font-bengali text-sm font-bold text-[#9C4E0E]">{f.schedule[0]?.time}</p>
              <p className="font-bengali text-xs text-[#5E3A18]">{f.schedule[0]?.description}</p>
            </div>
          </motion.div>
        )}

        {pager.scene === 3 && (
          <motion.div key="od-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            {/* Silk Sari Draped Reception Banner */}
            <motion.img src="/images/props/palki-palanquin.png" alt="Palanquin" className="w-[85%] max-w-[320px] object-contain drop-shadow-2xl mb-3" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity }} />
            <div className="w-full rounded-2xl border-2 border-[#E3B962] bg-[#6B1A20]/95 p-5 text-center text-[#FFF3D8] shadow-2xl space-y-1.5">
              <p className="font-bn-serif text-2xl font-bold">{f.isBn ? f.culture.receptionTitleBn : f.culture.receptionTitleEn}</p>
              <p className="font-bengali text-xs text-[#F2DCAB]">{f.messageText}</p>
            </div>
          </motion.div>
        )}

        {pager.scene === 4 && (
          <motion.div key="od-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            {/* Clothesline Photos (Optional) or Vintage Rickshaw-Art Schedule Wall */}
            {showPhotos ? (
              <div className="w-full space-y-4">
                <p className="text-center font-bn-serif text-xl font-bold text-[#4E1B16]">{f.isBn ? 'দড়িতে ঝোলানো স্মৃতি' : 'Memories on a Line'}</p>
                <div className="h-[2px] w-full bg-[#6E4728]" />
                <div className="grid grid-cols-2 gap-3">
                  {(props.media || []).slice(0, 4).map((m, i) => (
                    <motion.div key={m.id} animate={{ rotate: i % 2 === 0 ? [-3, 2, -3] : [2, -3, 2] }} transition={{ duration: 4.5, repeat: Infinity }} className="origin-top bg-white p-2 pb-4 shadow-xl border border-[#E5D5B6]">
                      <img src={m.url} alt="" className="h-28 w-full object-cover" />
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full rounded-2xl border-2 border-[#C88E38] bg-[#FCF4E3]/95 p-5 shadow-2xl space-y-3 paper-grain">
                <h3 className="font-bn-serif text-2xl font-bold text-[#5A1C16] text-center">{f.isBn ? 'অনুষ্ঠানসূচি' : 'Event Schedule'}</h3>
                {f.schedule.map((item, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-[#E3CFA8] pb-2 last:border-0">
                    <div>
                      <p className="font-bengali text-xs font-bold text-[#4E1B16]">{item.title}</p>
                      <p className="font-bengali text-[10px] text-[#7A5438]">{item.description}</p>
                    </div>
                    <span className="font-bengali text-[11px] font-bold text-[#A65A12]">{item.time}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {pager.scene === 5 && (
          <motion.div key="od-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <SwingingBrassLanterns className="z-10" />
            <div className="rounded-2xl border-2 border-[#C59442] bg-[#FFF8EA]/95 p-6 shadow-2xl space-y-2.5">
              <MapPin className="mx-auto h-7 w-7 text-[#9A2A1A]" />
              <h3 className="font-bn-serif text-2xl font-bold text-[#4E1B16]">{f.venueText}</h3>
              <p className="font-bengali text-xs text-[#6B4A2D]">{f.addressText}</p>
              <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1B16] px-5 py-2 font-bengali text-xs text-[#FFF8EA]">
                <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ দেখুন' : 'Open Map'}
              </a>
            </div>
          </motion.div>
        )}

        {pager.scene === 6 && (
          <motion.div key="od-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6">
            <img src="/images/cutouts/postbox.png" alt="Postbox" className="h-52 w-auto object-contain drop-shadow-2xl mb-3" />
            <p className="font-bn-serif text-2xl font-bold text-[#FFF6E4] drop-shadow text-center">
              {f.isBn ? 'লাল ডাকবাক্সে শুভকামনা জানান' : 'Drop Wishes in the Red Postbox'}
            </p>
            <p className="font-bengali text-xs text-[#FBE9CA] text-center mt-1">{f.dateText} · {f.timeText}</p>
          </motion.div>
        )}

        {pager.scene === 7 && (
          <motion.div key="od-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <p className="font-bn-serif text-2xl font-bold text-[#FFF6E4] drop-shadow mb-3">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <SharedRsvpCard slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Prev/Next */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-50 flex items-center justify-center gap-2 px-4">
        {pager.scene > 0 && (
          <button type="button" onClick={() => pager.goTo(pager.scene - 1)} className="pointer-events-auto h-7 w-7 rounded-full bg-[#3D2218]/70 text-[#FFF8EA] flex items-center justify-center">
            <ChevronUp className="h-4 w-4" />
          </button>
        )}
        {pager.scene < EIGHT - 1 && (
          <button type="button" onClick={() => pager.goTo(pager.scene + 1)} className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#3D2218]/70 px-3 py-1 font-bengali text-[10.5px] font-medium text-[#FFF8EA]">
            <span>{f.isBn ? 'পরবর্তী দৃশ্য' : 'Next'}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ENGINE 7: পদ্মপুকুর (Lotus Pond Story — wedding_10, 8 scenes)                */
/* -------------------------------------------------------------------------- */
export function LotusPondEngine(props: DioramaInvitationProps) {
  const [lang, setLang] = React.useState<'bn' | 'en'>(props.languageMode === 'en' ? 'en' : 'bn');
  const f = useFields(props, lang);
  const pager = usePager(props.defaultOpen ? 1 : 0, props.onAudioUnlock);

  return (
    <div
      className={`relative mx-auto overflow-hidden border-[#2A6F67] ${frameClass(props)}`}
      style={{ background: 'linear-gradient(180deg, #0D2D33 0%, #144A4D 48%, #0E3439 100%)' }}
      onWheel={pager.onWheel} onTouchStart={pager.onTouchStart} onTouchEnd={pager.onTouchEnd}
    >
      {/* Story-Style Progress Bars Across Top */}
      <div className="pointer-events-none absolute inset-x-3 top-2.5 z-50 flex gap-1">
        {Array.from({ length: EIGHT }).map((_, i) => (
          <div key={i} className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden">
            <motion.div
              className="h-full bg-[#F6D789]"
              animate={{ width: i <= pager.scene ? '100%' : '0%' }}
              transition={{ duration: 0.45 }}
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-6 z-50 flex items-center justify-between px-3.5">
        <span className="pointer-events-auto rounded-full bg-[#0A2528]/65 px-2.5 py-1 text-[10px] font-medium text-[#EBF7F4] backdrop-blur-md">
          {f.isBn ? `${toBengaliDigits(pager.scene + 1)} / ৮` : `${pager.scene + 1} / 8`}
        </span>
        <div className="pointer-events-auto flex items-center rounded-full bg-[#FFFDF8]/95 p-0.5 shadow-md">
          <button type="button" onClick={() => setLang('bn')} className={`rounded-full px-3 py-1 font-bengali text-[11px] font-semibold ${f.isBn ? 'bg-[#124B47] text-[#FFFDF8]' : 'text-[#214B47]'}`}>বাং</button>
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${!f.isBn ? 'bg-[#124B47] text-[#FFFDF8]' : 'text-[#214B47]'}`}>EN</button>
        </div>
      </div>

      <FlowingPaperRiver className="z-10 opacity-45" />
      <FlutteringButterflies tone="ivory" className="z-20" />
      <ThreeAtmosphere mode="lanterns" className="z-10 opacity-80" />

      <AnimatePresence mode="wait">
        {pager.scene === 0 && (
          <motion.div key="lp-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-5">
            <motion.button
              type="button"
              onClick={() => pager.goTo(1)}
              className="relative cursor-pointer focus:outline-none"
              animate={{ scale: [1, 1.05, 1], y: [0, -6, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.94 }}
            >
              <div className="pointer-events-none absolute inset-0 rounded-full bg-[#F7B8BE]/25 blur-2xl" />
              <img src="/images/textures/pink-lotus-bloom.png" alt="Lotus Bloom" className="relative z-10 w-60 h-auto object-contain drop-shadow-2xl" />
            </motion.button>
            <div className="space-y-1">
              <p className="font-bengali text-xs font-semibold text-[#F6D789]">{f.isBn ? 'পদ্মপুকুর' : 'Lotus Pond'}</p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#FFF6E8]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#C7E7E2]">{f.isBn ? 'পদ্মফুলে স্পর্শ করুন' : 'Tap the lotus to begin'}</p>
            </div>
          </motion.div>
        )}

        {pager.scene === 1 && (
          <motion.div key="lp-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5 text-center">
            <FallingRosePetals tone="rose" className="z-10" />
            <motion.img
              src={f.culture.standing}
              alt={f.coupleNames}
              className="h-44 w-auto object-contain -mb-8 z-10 drop-shadow-xl"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.4, repeat: Infinity }}
            />
            <motion.img
              src="/images/props/moonlit-boat-lantern.png"
              alt="Lotus Boat"
              className="relative z-20 w-[94%] max-w-[380px] object-contain drop-shadow-2xl"
              initial={{ x: -90, opacity: 0 }}
              animate={{ x: [0, 8, 0], y: [0, -6, 0], opacity: 1 }}
              transition={{ x: { duration: 1.4 }, y: { duration: 4.4, repeat: Infinity } }}
            />
            <p className="mt-4 font-bn-serif text-2xl font-bold text-[#F6D789]">{f.eventTitle}</p>
          </motion.div>
        )}

        {pager.scene === 2 && (
          <motion.div key="lp-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="rounded-2xl border border-[#F6D789]/45 bg-[#0D2E32]/82 p-6 shadow-2xl space-y-3 backdrop-blur-md">
              <img src="/images/textures/pink-lotus-bloom.png" alt="" className="mx-auto w-20 h-auto" />
              <p className="font-bengali text-xs font-semibold text-[#F6D789]">{f.isBn ? f.culture.eyebrowBn : f.culture.eyebrowEn}</p>
              <h2 className="font-bn-serif text-3xl font-bold text-[#FFF6E8]">{f.coupleNames}</h2>
              <p className="font-bengali text-xs text-[#D6EEEA] leading-relaxed">{f.messageText}</p>
            </div>
          </motion.div>
        )}

        {pager.scene === 3 && (
          <motion.div key="lp-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <div className="w-full rounded-2xl border border-[#F6D789]/45 bg-[#0D2E32]/85 p-5 shadow-2xl space-y-3 backdrop-blur-md">
              <h3 className="font-bn-serif text-2xl font-bold text-[#F6D789] text-center">{f.isBn ? 'অনুষ্ঠানসূচি' : 'Schedule'}</h3>
              {f.schedule.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/15 pb-2 last:border-0 text-[#F2FBF9]">
                  <span className="font-bengali text-xs font-bold">{item.title}</span>
                  <span className="font-bengali text-[11px] text-[#F6D789]">{item.time}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {pager.scene === 4 && (
          <motion.div key="lp-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-end pb-16">
            <SwingingBrassLanterns className="z-20" />
            <img src="/images/props/palace-gate-arch.png" alt="Arch" className="absolute inset-x-0 bottom-[14%] mx-auto max-h-[74%] w-auto object-contain opacity-90 z-10" />
            <img src={f.culture.seated} alt={f.coupleNames} onError={(e) => { (e.currentTarget as HTMLImageElement).src = f.culture.standing; }} className="relative z-20 max-h-[48%] w-auto max-w-[88%] object-contain drop-shadow-2xl" />
          </motion.div>
        )}

        {pager.scene === 5 && (
          <motion.div key="lp-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <MapPin className="h-8 w-8 text-[#F6D789]" />
            <h3 className="font-bn-serif text-2xl font-bold text-[#FFF6E8]">{f.venueText}</h3>
            <p className="font-bengali text-xs text-[#C7E7E2]">{f.addressText}</p>
            <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#F6D789] px-5 py-2 font-bengali text-xs font-bold text-[#143736]">
              <ExternalLink className="h-3.5 w-3.5" /> {f.isBn ? 'গুগল ম্যাপ' : 'View Map'}
            </a>
          </motion.div>
        )}

        {pager.scene === 6 && (
          <motion.div key="lp-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center space-y-3">
            <img src="/images/textures/pink-lotus-bloom.png" alt="" className="w-36 h-auto drop-shadow-2xl" />
            <p className="font-bn-serif text-2xl font-bold text-[#F6D789]">{f.dateText}</p>
            <p className="font-bengali text-xs text-[#D7F0EC]">{f.timeText} · {f.venueText}</p>
          </motion.div>
        )}

        {pager.scene === 7 && (
          <motion.div key="lp-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-30 flex h-full flex-col items-center justify-center px-5">
            <p className="font-bn-serif text-2xl font-bold text-[#F6D789] mb-3">{f.isBn ? 'আপনি কি আসছেন?' : 'Will You Join Us?'}</p>
            <SharedRsvpCard slug={props.slug} isPreviewMode={props.isPreviewMode} isBn={f.isBn} dark onReplay={() => pager.goTo(0)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Prev/Next */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-50 flex items-center justify-center gap-2 px-4">
        {pager.scene > 0 && (
          <button type="button" onClick={() => pager.goTo(pager.scene - 1)} className="pointer-events-auto h-7 w-7 rounded-full bg-[#0A2528]/70 text-[#FFF8EA] flex items-center justify-center">
            <ChevronUp className="h-4 w-4" />
          </button>
        )}
        {pager.scene < EIGHT - 1 && (
          <button type="button" onClick={() => pager.goTo(pager.scene + 1)} className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#0A2528]/70 px-3 py-1 font-bengali text-[10.5px] font-medium text-[#FFF8EA]">
            <span>{f.isBn ? 'পরবর্তী দৃশ্য' : 'Next'}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
