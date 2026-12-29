'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Music2,
  Languages,
  Sparkles,
  Image as ImageIcon,
  CalendarHeart,
  Share2,
  Users,
  ShieldCheck,
  ChevronDown,
  MailOpen,
  CheckCircle2,
  Wand2,
  Heart,
  Crown,
  Gift,
  Flower2,
  PartyPopper,
  Baby,
  GlassWater,
  Gem,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/apiClient';
import { AnimatedInvitationExperience } from '@/components/diorama/AnimatedInvitationExperience';
import { ScratchRevealDateCard } from '@/components/diorama/ScratchRevealDateCard';
import { FallingRosePetals } from '@/components/diorama/LivingPapercutLayers';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { CULTURE_OPTIONS, type CultureTheme } from '@/components/diorama/cultureAssets';
import { CustomBuildBanner } from '@/components/marketing/CustomBuildBanner';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { CARD_PRICE_BDT, buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import { FALLBACK_TEMPLATES } from '@/features/templates/fallbackTemplates';
import { FloatingMusicPlayer } from '@/features/music/FloatingMusicPlayer';
import { getTemplateDefaultYoutubeTrack } from '@/lib/youtubeMusic';
import type { TemplateItem } from '@/types';

const MARQUEE_ITEMS = [
  'কাগজের ঘর · ১০ দৃশ্য',
  'আমাদের খাতা · স্ক্র্যাপবুক ও কলাপাতা মেনু',
  'পুরান ঢাকার গলি · দেয়াল পোস্টার ও ডাকবাক্স',
  'আঁচলের সুতো · লাল সুতার হৃদস্পন্দন',
  'ফুলের খাম · প্যারিসিয়ান গ্যাজেবো',
  'গাঁদা ফুলের ছোঁয়া · হলুদের দোলনা',
  'মুসলিম · হিন্দু · খ্রিস্টান · সাধারণ',
  'মাত্র ৳৬০০ / কার্ড',
];

const CATEGORIES = [
  { name: 'Wedding', bn: 'বিবাহ ও নিকাহ', sub: 'অ্যানিমেটেড গল্প ও খাম', tone: 'bg-[#F8EBE4] text-[#6E3622]', icon: Crown },
  { name: 'Holud', bn: 'গায়ে হলুদ', sub: 'গাঁদা ফুল ও দোলনা', tone: 'bg-[#FDF0CC] text-[#8A5A0A]', icon: Flower2 },
  { name: 'Reception', bn: 'ওয়ালিমা ও বৌভাত', sub: 'ভোজ ও রিসেপশন টিকিট', tone: 'bg-[#F6E4E4] text-[#7A3236]', icon: GlassWater },
  { name: 'Engagement', bn: 'বাগদান ও আংটি বদল', sub: 'দুই হৃদয়ের সূচনা', tone: 'bg-[#E9EFE8] text-[#3F5940]', icon: Gem },
  { name: 'Anniversary', bn: 'বিবাহবার্ষিকী', sub: 'ভালোবাসার স্মৃতিচারণ', tone: 'bg-[#EFECE5] text-[#4C4234]', icon: Heart },
  { name: 'Birthday', bn: 'জন্মদিন উৎসব', sub: 'রঙিন ও আনন্দময় আমন্ত্রণ', tone: 'bg-[#F3E8F4] text-[#613E66]', icon: Gift },
  { name: 'Baby Shower', bn: 'নবাগত স্বাগত', sub: 'আকিকা ও সাধভক্ষণ', tone: 'bg-[#E6F1F1] text-[#2F5B5E]', icon: Baby },
  { name: 'General Events', bn: 'পারিবারিক মিলনমেলা', sub: 'সব ঘরোয়া আয়োজন', tone: 'bg-[#F6ECD5] text-[#74541C]', icon: PartyPopper },
];

const DISTINCT_SHOWCASE = [
  {
    slug: 'royal-gold-wedding',
    prop: '/images/premium/dhaka-floral-rickshaw-couple.png',
    scenes: 'প্যানোরামা',
    storyTag: 'পুরান থেকে আধুনিক ঢাকা — রিকশায় চড়ে ৮টি দেয়াল!',
  },
  {
    slug: 'dark-elegant-wedding',
    prop: '/images/premium/watercolor-velvet-ringbox.png',
    scenes: '✨ স্ক্র্যাচ',
    storyTag: 'মখমল পর্দা খুলে ঘষে দেখুন শুভ তারিখ ও হাতিরঝিল রাত',
  },
  {
    slug: 'minimalist-wedding',
    prop: '/images/premium/watercolor-banana-leaf-feast.png',
    scenes: 'স্ক্র্যাপবুক',
    storyTag: 'ক্রাফট ডায়েরি, কলাপাতা কাচ্চি মেনু ও ভিআইপি টিকিট',
  },
  {
    slug: 'romantic-modern-wedding',
    prop: '/images/premium/dhaka-floral-rickshaw-couple.png',
    scenes: 'কমিক গল্প',
    storyTag: 'টিএসসি চা ও ফুচকার দুষ্টু-মিষ্টি চ্যাট ও স্ক্র্যাচ কার্ড',
  },
  {
    slug: 'traditional-bengali-wedding',
    prop: '/images/props/palki-palanquin.png',
    scenes: 'লাল সুতা',
    storyTag: 'থ্রি.জেএস লাল সুতার হৃদস্পন্দন, কার্জন হল ও কাচ্চি ভোজ',
  },
  {
    slug: 'luxury-floral-wedding',
    prop: '/images/props/palace-gate-arch.png',
    scenes: '১০ দৃশ্য',
    storyTag: 'মোম-সিল ভাঙা ৩ডি কাগজের ঘর ও জীবন্ত গোলাপ বাগান',
  },
];

const WEDDING_STEPS = [
  { step: '১', title: 'গল্পের টেমপ্লেট বাছুন', desc: 'স্ক্র্যাপবুক, পুরান ঢাকার গলি, লাল সুতা বা কাগজের ঘর।' },
  { step: '২', title: 'নাম, সংস্কৃতি ও তারিখ লিখুন', desc: 'মুসলিম, হিন্দু, খ্রিস্টান বা সাধারণ — মাত্র ২ মিনিটে।' },
  { step: '৩', title: 'ছবি ও গান (ঐচ্ছিক)', desc: 'চাইলে নিজের ছবি বা প্রিয় MP3 সুর যোগ করুন।' },
  { step: '৪', title: '৳৬০০-এ পাবলিশ ও শেয়ার', desc: 'WhatsApp-এ লিংক পাঠান, অতিথিদের RSVP ট্র্যাক করুন।' },
];

const FEATURES = [
  {
    icon: Wand2,
    title: '8–10 Animated Diorama Scenes',
    desc: 'Every template features unique moving props — palanquins, marigold swings, gramophones, floral gazebos, moonlit boats, butterflies & chandeliers.',
  },
  {
    icon: Languages,
    title: 'Muslim, Hindu, Christian & General',
    desc: '1-click cultural switcher with modest, authentic handcrafted 3D paper-cut artwork and accurate Bengali + English wording.',
  },
  {
    icon: Music2,
    title: 'Built-in Music Studio',
    desc: 'Upload your personal MP3 soundtrack or pick curated royalty-cleared melodies unlocked smoothly when guests tap the wax seal.',
  },
  {
    icon: MailOpen,
    title: 'Cracking Wax-Seal Envelope',
    desc: 'Hand-crafted 3D envelope with satin ribbon, clean Bengali monogram, and swinging twine tag opening into your story.',
  },
  {
    icon: Users,
    title: 'Full Phone Links & Live RSVP',
    desc: 'Edge-to-edge mobile experience with instant WhatsApp sharing, hanging-tag RSVP, postbox wishes, and real-time analytics.',
  },
  {
    icon: ShieldCheck,
    title: 'Simple 4-Step Studio',
    desc: 'No confusing editors. Edit names, pick culture, add photos/music, preview live, and publish when ready — only ৳600 per card.',
  },
];

const PRICING_PERKS = [
  '৮–১০ দৃশ্যের জীবন্ত ৩ডি অ্যানিমেটেড নিমন্ত্রণপত্র',
  'মুসলিম, হিন্দু, খ্রিস্টান ও সাধারণ — সব অপশন',
  'সম্পূর্ণ মোবাইল ফ্রেন্ডলি পাবলিক লিংক (/i/...)',
  'নিজের ছবি ও পছন্দের গান যুক্ত করার সুবিধা',
  'লাইভ RSVP, ডাকবাক্স উইশ ও ভিউ অ্যানালিটিক্স',
  'পাবলিশ করার আগে একদম ফ্রি তৈরি ও প্রিভিউ',
];

const FAQS = [
  {
    q: 'অ্যাকাউন্ট খুলে কি আমি ফ্রি প্রিভিউ করতে পারবো?',
    a: 'হ্যাঁ! যে কেউ ফ্রি অ্যাকাউন্ট খুলে নিজের নাম, ছবি, গান ও পছন্দমতো সংস্কৃতি দিয়ে পুরো অ্যানিমেটেড কার্ড তৈরি ও প্রিভিউ করতে পারবেন। শুধুমাত্র পাবলিশ করে লিংক নেওয়ার সময় ৳৬০০ টাকা পেমেন্ট করতে হবে।',
  },
  {
    q: 'পেমেন্ট কীভাবে করবো?',
    a: 'পেমেন্টের জন্য সাইটের যেকোনো WhatsApp আইকনে ক্লিক করে আমাদের সাথে সরাসরি কথা বলুন। bKash, Nagad, Rocket বা Bank — সব মাধ্যমেই পেমেন্ট করা যায়।',
  },
  {
    q: 'অতিথিদের কি কোনো অ্যাকাউন্ট লাগবে?',
    a: 'একেবারেই না। আপনার দেওয়া পাবলিক লিংক (/i/...) ফোনে ক্লিক করলেই ফুল-স্ক্রিন অ্যানিমেশন, গান ও RSVP ওপেন হবে।',
  },
  {
    q: 'আমি কি সম্পূর্ণ আলাদা কাস্টম ডিজাইন বানাতে পারবো?',
    a: 'অবশ্যই! নিচের কাস্টম বিল্ড ব্যানারে থাকা WhatsApp আইকনে ক্লিক করে আপনার আইডিয়া জানালেই আমরা আপনার জন্য এক্সক্লুসিভ ডিজাইন বানিয়ে দেবো।',
  },
];

const HERO_STORIES = [
  { slug: 'royal-gold-wedding', labelBn: 'পুরান ঢাকার গলি', category: 'Wedding' },
  { slug: 'dark-elegant-wedding', labelBn: 'রাজকীয় মখমল', category: 'Wedding' },
  { slug: 'minimalist-wedding', labelBn: 'আমাদের খাতা', category: 'Wedding' },
  { slug: 'romantic-modern-wedding', labelBn: 'দুষ্টু মিষ্টি', category: 'Wedding' },
  { slug: 'traditional-bengali-wedding', labelBn: 'আঁচলের সুতো', category: 'Wedding' },
  { slug: 'luxury-floral-wedding', labelBn: 'কাগজের ঘর', category: 'Wedding' },
];

export function HomeClient() {
  const [liveTemplates, setLiveTemplates] = React.useState<TemplateItem[]>([]);
  const [heroCulture, setHeroCulture] = React.useState<CultureTheme>('muslim');
  const [heroSlug, setHeroSlug] = React.useState<string>('royal-gold-wedding');
  const [heroAudioTrigger, setHeroAudioTrigger] = React.useState(0);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  React.useEffect(() => {
    let active = true;
    apiRequest<TemplateItem[]>('/templates', { skipAuthCsrf: true })
      .then((items) => {
        if (active && Array.isArray(items) && items.length > 0) setLiveTemplates(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const heroStoryMeta = HERO_STORIES.find((s) => s.slug === heroSlug) || HERO_STORIES[0];
  const heroTemplate =
    liveTemplates.find((t) => t.slug === heroStoryMeta.slug) ||
    FALLBACK_TEMPLATES.find((t) => t.slug === heroStoryMeta.slug) ||
    FALLBACK_TEMPLATES[0];

  return (
    <div className="overflow-x-hidden">
      {/* 1. FESTIVE WEDDING & CELEBRATION HERO */}
      <section className="relative bg-wedding-hero border-b border-[#DFC795]/55 overflow-hidden">
        {/* Swaying Golden Fairy-Light & Marigold Toran Canopy */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 1440 84" className="w-full h-14 sm:h-20" preserveAspectRatio="none" fill="none">
            <path d="M0 10 Q180 68 360 10 T720 10 T1080 10 T1440 10" stroke="#C7993C" strokeWidth="2" opacity="0.65" />
            <path d="M0 18 Q180 54 360 18 T720 18 T1080 18 T1440 18" stroke="#D9A35B" strokeWidth="1.2" opacity="0.45" />
            {[90, 270, 450, 630, 810, 990, 1170, 1350].map((x) => (
              <g key={x}>
                <circle cx={x} cy="40" r="8" fill="#F2B84B" opacity="0.72" />
                <circle cx={x} cy="40" r="4" fill="#FFF3C4" />
                <circle cx={x - 36} cy="29" r="5" fill="#E88B5A" opacity="0.6" />
                <circle cx={x + 36} cy="29" r="5" fill="#E88B5A" opacity="0.6" />
              </g>
            ))}
          </svg>
        </div>

        {/* Giant Rotating Golden Alpona Mandala Watermarks */}
        <motion.svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-16 h-80 w-80 sm:h-96 sm:w-96 opacity-[0.14] z-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="200" cy="200" r="165" stroke="#B6882C" strokeWidth="2" fill="none" strokeDasharray="10 8" />
          <circle cx="200" cy="200" r="120" stroke="#8C3B3E" strokeWidth="1.4" fill="none" />
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <ellipse key={deg} cx="200" cy="200" rx="145" ry="38" transform={`rotate(${deg} 200 200)`} stroke="#B6882C" strokeWidth="1.5" fill="none" />
          ))}
        </motion.svg>
        <motion.svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -bottom-24 h-80 w-80 sm:h-[26rem] sm:w-[26rem] opacity-[0.14] z-0"
          animate={{ rotate: -360 }}
          transition={{ duration: 84, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="200" cy="200" r="165" stroke="#B6882C" strokeWidth="2" fill="none" strokeDasharray="8 8" />
          {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((deg) => (
            <ellipse key={deg} cx="200" cy="200" rx="150" ry="30" transform={`rotate(${deg} 200 200)`} stroke="#9A5344" strokeWidth="1.3" fill="none" />
          ))}
        </motion.svg>

        <FallingRosePetals tone="gold" className="z-0 opacity-65" />
        <ThreeAtmosphere mode="fireflies" className="opacity-50 z-0" />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AE52]/65 bg-[#FFFDF8]/92 px-4 py-1.5 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#C5A059] animate-pulse" />
                <span className="font-bn text-[11px] font-semibold text-[#5A3A1A] tracking-wide">
                  বিবাহ · গায়ে হলুদ · বৌভাত · সব উৎসবের প্রিমিয়াম ডিজিটাল নিমন্ত্রণপত্র · ৳{CARD_PRICE_BDT} / কার্ড
                </span>
              </div>

              <h1 className="font-bn-serif text-4xl sm:text-5xl lg:text-[4.1rem] font-bold tracking-tight text-[#2A1412] leading-[1.15]">
                আপনার বিয়ের গল্প বলুক{' '}
                <span className="italic gold-shimmer-text">জীবন্ত নিমন্ত্রণপত্র</span>
              </h1>

              <p className="font-display text-xl sm:text-2xl italic text-[#5B2622] leading-snug">
                Interactive storytelling wedding &amp; celebration invitations — crafted with love in Bangladesh.
              </p>

              <p className="font-bn text-sm sm:text-base text-[#5E4D3F] max-w-xl leading-relaxed">
                মোম-সিল ভাঙা ৩ডি খাম, স্ক্র্যাপবুক, কলাপাতা মেনু, পুরান ঢাকার গলি ও লাল সুতার হৃদস্পন্দন —
                আপনার ছবি (ঐচ্ছিক), পছন্দের গান ও সংস্কৃতি দিয়ে সাজান জীবন্ত আমন্ত্রণ।
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link href="/login?mode=register">
                  <Button
                    variant="gold"
                    size="lg"
                    className="h-13 rounded-full bg-gradient-to-r from-[#D8B454] via-[#C99B3B] to-[#B6882C] px-8 text-[#24160A] font-bold shadow-[0_14px_32px_-10px_rgba(182,136,44,0.65)] hover:brightness-105"
                  >
                    <span>এখনই তৈরি করুন</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/templates">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-13 rounded-full border-[#4E1B16]/35 bg-[#FFFDF8]/85 px-7 text-[#4E1B16] hover:bg-[#4E1B16] hover:text-[#FFF8EA] transition-all"
                  >
                    সব অ্যানিমেটেড টেমপ্লেট
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-3 text-xs font-medium text-[#6B533E]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarHeart className="h-4 w-4 text-[#B6882C]" /> ১০টি আয়োজন
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#B6882C]" /> ৮–১০টি জীবন্ত দৃশ্য
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Share2 className="h-4 w-4 text-[#B6882C]" /> ফুল ফোন রেসপনসিভ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-[#B6882C]" /> ৪টি সংস্কৃতি অপশন
                </span>
              </div>
            </motion.div>

            {/* Interactive 4-Story Live Hero Preview (strictly scroll-isolated) */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="lg:col-span-5 flex flex-col items-center gap-2.5"
            >
              {/* 4-Story Live Switcher */}
              <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#DFC795]/80 bg-[#FFFDF8]/95 p-1 shadow-sm">
                {HERO_STORIES.map((story) => (
                  <button
                    key={story.slug}
                    type="button"
                    onClick={() => {
                      setHeroSlug(story.slug);
                      setHeroAudioTrigger(0);
                    }}
                    className={`rounded-full px-3 py-1 font-bn text-[11px] font-semibold transition-all ${
                      heroSlug === story.slug
                        ? 'bg-[#7A1E24] text-[#FFF8EA] shadow-sm'
                        : 'text-[#5A3F2E] hover:bg-[#F5EBD8]'
                    }`}
                  >
                    {story.labelBn}
                  </button>
                ))}
              </div>

              {/* 1-click Live Culture Preview Toggle */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#DFC795]/70 bg-[#FFFDF8]/90 px-1.5 py-0.5 shadow-sm">
                {CULTURE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHeroCulture(opt.id)}
                    className={`rounded-full px-2.5 py-0.5 font-bn text-[10px] font-semibold transition-all ${
                      heroCulture === opt.id
                        ? 'bg-[#4E1B16] text-[#FFF8EA] shadow-sm'
                        : 'text-[#5A3F2E] hover:bg-[#F5EBD8]'
                    }`}
                  >
                    {opt.labelEn}
                  </button>
                ))}
              </div>

              <div className="relative w-full max-w-[400px] overscroll-contain">
                <div className="pointer-events-none absolute -inset-6 rounded-[2.6rem] bg-gradient-to-br from-[#E7BC9B]/50 via-[#D4AE52]/25 to-[#8A3B40]/15 blur-3xl" />
                <div className="relative z-10 overscroll-contain">
                  <AnimatedInvitationExperience
                    key={`${heroStoryMeta.slug}-${heroCulture}`}
                    title={heroTemplate.name}
                    content={heroTemplate.defaultContent}
                    design={{ ...heroTemplate.defaultDesign, cultureTheme: heroCulture }}
                    languageMode="bilingual"
                    eventDate="2026-12-18"
                    eventTime="18:30"
                    theme={getStorybookTheme(heroStoryMeta.slug, heroStoryMeta.category)}
                    isPreviewMode
                    embedded
                    onAudioUnlock={() => setHeroAudioTrigger((n) => n + 1)}
                  />
                </div>
                <div className="relative z-10 mt-3 flex justify-center">
                  <FloatingMusicPlayer
                    variant="inline"
                    track={getTemplateDefaultYoutubeTrack(heroStoryMeta.slug, heroStoryMeta.category)}
                    settings={{
                      enabled: true,
                      autoplay: true,
                      showPlayer: true,
                      volume: 0.65,
                    }}
                    autoStartTrigger={heroAudioTrigger}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. ROYAL BURGUNDY & GOLD ANIMATED MARQUEE */}
      <div className="overflow-hidden border-y border-[#DFBA73]/45 bg-[#2A0E12] py-3.5 text-[#F6E2AD]">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 px-6 font-bn text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap">
              <span>{item}</span>
              <Sparkles className="h-3.5 w-3.5 text-[#D8B454]" />
            </span>
          ))}
        </div>
      </div>

      {/* 2.5. LIVE INTERACTIVE GOLD-FOIL SCRATCH CARD DEMO */}
      <section className="relative mx-auto max-w-5xl px-5 sm:px-8 pt-16 pb-6">
        <div className="rounded-[2rem] border border-[#DFC795]/75 bg-gradient-to-br from-[#FFFDF8] via-[#FAF0DC] to-[#F3E2C0] p-7 sm:p-10 shadow-[0_22px_60px_-24px_rgba(88,52,20,0.28)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-3 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1E24]/10 px-3.5 py-1 font-bn text-[11px] font-bold text-[#7A1E24]">
              <Sparkles className="h-3.5 w-3.5 text-[#B6882C]" /> লাইভ ইন্টারেক্টিভ ডেমো
            </span>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#2E1813] leading-snug">
              নিজের হাতে ঘষে দেখুন সোনালি ম্যাজিক
            </h2>
            <p className="font-bn text-sm text-[#614835] leading-relaxed">
              ডানপাশের সোনালি ফয়েলটি মাউস বা আঙুল দিয়ে ঘষে দেখুন! আপনার প্রতিটি অতিথির জন্য থাকছে এমনই প্রিমিয়াম স্ক্র্যাচ-টু-রিভিল সারপ্রাইজ।
            </p>
          </div>
          <div className="md:col-span-6 flex justify-center">
            <ScratchRevealDateCard
              dateText="১৮ ডিসেম্বর ২০২৬"
              subtitle="নিকাহ ও ওয়ালিমা"
              coupleNames="আরবিন ও সুমাইয়া"
              isBn
              compact
            />
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE STORYTELLING EXPERIENCES SHOWCASE */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#9E7628] font-semibold mb-2">
              Hand-Painted Watercolor Worlds
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-5xl font-bold text-[#231411]">
              কীভাবে গল্প বলে আপনার নিমন্ত্রণপত্র?
            </h2>
          </div>
          <Link href="/templates" className="inline-flex items-center gap-1.5 font-bn text-sm font-semibold text-[#7E292E] hover:underline">
            সব অ্যানিমেটেড টেমপ্লেট দেখুন <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DISTINCT_SHOWCASE.map((item, idx) => {
            const tpl =
              liveTemplates.find((t) => t.slug === item.slug) ||
              FALLBACK_TEMPLATES.find((t) => t.slug === item.slug) ||
              FALLBACK_TEMPLATES[0];
            const theme = getStorybookTheme(tpl.slug, tpl.category);
            return (
              <motion.div
                key={item.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  href={`/templates?preview=${encodeURIComponent(tpl.slug)}`}
                  className="group block h-full rounded-[1.6rem] border border-[#E2D0B1] p-4 shadow-[0_14px_38px_-18px_rgba(48,26,18,0.22)] hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(78,27,22,0.3)] transition-all"
                  style={{ backgroundColor: theme.cardTint }}
                >
                  <div className="relative h-56 rounded-2xl overflow-hidden border border-white/70 bg-gradient-to-b from-white/30 to-black/10 flex items-center justify-center p-3 mb-4">
                    <img src={theme.coverBackdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700" />
                    <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#4E1B16]/90 px-2.5 py-0.5 font-bn text-[10px] font-semibold text-[#FFF4DC]">
                      {item.scenes}
                    </span>
                    <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-[#E3C678] px-2.5 py-0.5 font-bn text-[10px] font-bold text-[#321E0A]">
                      ৳{CARD_PRICE_BDT}
                    </span>
                    <img
                      src={item.prop}
                      alt={theme.headerTitleBn}
                      className="relative z-10 max-h-[80%] w-auto object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-bn-serif text-xl font-bold text-[#2D1B14]">{theme.headerTitleBn}</h3>
                      <p className="font-bn text-[11.5px] font-medium text-[#6B4A35] leading-snug">{item.storyTag}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4E1B16] text-[#F4D689] group-hover:translate-x-1 transition-transform mt-0.5">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. CURATED WEDDING & FUNCTION OCCASIONS (BALANCED 8-CARD STATIONERY GRID) */}
      <section className="border-y border-[#E6D7BE] bg-[#F5EDE0]/80 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E7628] font-semibold">
              Every Celebration Covered
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#231411]">
              প্রতিটি বিশেষ মুহূর্তের জন্য আলাদা আমন্ত্রণ
            </h2>
            <p className="font-bn text-sm text-[#6B5441]">
              বিবাহ থেকে শুরু করে পারিবারিক মিলনমেলা — প্রতিটি আয়োজনের জন্য আলাদা আবহ ও গল্প।
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  href={`/templates?category=${encodeURIComponent(cat.name)}`}
                  className="group relative rounded-2xl border border-[#E2CFAF] bg-[#FFFDF8] p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(78,27,22,0.28)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-lg transition-all"
                >
                  {/* Delicate inner stationery gold border frame */}
                  <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#DFC795]/45 group-hover:border-[#C5A059]/70 transition-colors" />
                  <div className="relative z-10 flex items-start justify-between gap-3 mb-3.5">
                    <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${cat.tone}`}>
                      {cat.name}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8EFE0] text-[#9E7628] border border-[#E5D3AE] group-hover:bg-[#4E1B16] group-hover:text-[#F6E2AD] transition-colors">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="relative z-10 space-y-1">
                    <p className="font-bn-serif text-xl font-bold text-[#2C1A13] group-hover:text-[#7E292E] transition-colors">
                      {cat.bn}
                    </p>
                    <p className="font-bn text-xs text-[#735B47]">
                      {cat.sub}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4.5. 4-STEP BRIDAL JOURNEY */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9E7628] font-semibold">Simple 4-Step Studio</p>
          <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#231411]">
            মাত্র ৪ ধাপে আপনার বিয়ের নিমন্ত্রণপত্র
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WEDDING_STEPS.map((item) => (
            <div key={item.step} className="rounded-2xl border border-[#E4D5BC] bg-[#FFFDF8] p-5 sm:p-6 shadow-sm flex flex-col gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#D8B454] to-[#B6882C] font-bn-serif text-base font-bold text-[#24160A] shadow-sm">
                {item.step}
              </span>
              <h3 className="font-bn-serif text-lg font-bold text-[#2D1B14]">{item.title}</h3>
              <p className="font-bn text-xs text-[#6B5441] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. VELVET ATELIER FEATURES */}
      <section id="features" className="velvet-atelier text-[#FFF7E8] py-24 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[#E6C577] font-semibold">
                Luxury Atelier Craft
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-tight">
                Engineered for beauty, movement &amp; effortless elegance
              </h2>
            </div>
            <Link href="/templates">
              <Button variant="gold" size="lg" className="rounded-full">
                Explore Live Previews
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="group rounded-[1.5rem] border border-[#E2BE74]/25 bg-white/[0.045] p-7 backdrop-blur-sm hover:border-[#E2BE74]/60 hover:bg-white/[0.08] transition-all space-y-3"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2BE74]/45 bg-[#E2BE74]/12 text-[#F3D892]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#FFF7E8]">{feat.title}</h3>
                  <p className="text-sm text-[#E9DAC2]/80 leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. POSH SPLIT PRICING CARD (৳600 · ICON-ONLY WHATSAPP) */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-20">
        <div className="overflow-hidden rounded-[2rem] border border-[#DFC795]/70 bg-[#FFFDF8] shadow-[0_24px_70px_-24px_rgba(62,32,20,0.22)] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-8 sm:p-12 space-y-6">
            <span className="inline-block rounded-full bg-[#F6EBD3] px-4 py-1 font-bn text-xs font-semibold text-[#7A5219]">
              সহজ ও স্বচ্ছ প্যাকেজ
            </span>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#2B1914] leading-snug">
              প্রতিটি প্রিমিয়াম অ্যানিমেটেড কার্ডে যা যা থাকছে
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {PRICING_PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 font-bn text-sm text-[#4A3628]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#B5892E] mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="lg:col-span-5 p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-5 text-[#FFF7E8]"
            style={{
              background: 'linear-gradient(155deg, #561A1E 0%, #340F13 100%)',
            }}
          >
            <p className="font-bn text-xs uppercase tracking-[0.2em] text-[#E6C577]">
              এককালীন পেমেন্ট · প্রতি কার্ড
            </p>
            <div className="space-y-1">
              <p className="font-display text-6xl font-semibold text-[#F8E2A8]">৳{CARD_PRICE_BDT}</p>
              <p className="font-bn text-xs text-[#E8D5B8]">
                ফ্রি অ্যাকাউন্ট খুলে সাজান — পাবলিশ করার সময় পেমেন্ট
              </p>
            </div>
            <div className="w-full space-y-2.5 pt-1">
              <Link href="/login?mode=register" className="block">
                <Button variant="gold" size="lg" className="w-full rounded-full">
                  ফ্রি তৈরি শুরু করুন <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href={buildCustomBuildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pay or ask on WhatsApp"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] font-bn text-sm font-bold text-white shadow-lg hover:brightness-95 transition-all"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>WhatsApp-এ কথা বলুন</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOM BUILD BANNER */}
      <div className="pb-12">
        <CustomBuildBanner />
      </div>

      {/* 8. FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-5 sm:px-8 py-20">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9E7628] font-semibold mb-2">Questions</p>
          <h2 className="font-bn-serif text-4xl font-bold text-[#231411]">সাধারণ জিজ্ঞাসা</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="rounded-2xl border border-[#E4D5BC] bg-[#FFFDF8] overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-bn-serif text-lg font-semibold text-[#2A1914]">{item.q}</span>
                  <ChevronDown className={`h-5 w-5 text-[#B5892E] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-5 font-bn text-sm text-[#614D3D] leading-relaxed border-t border-[#EFE3CC] pt-4">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
