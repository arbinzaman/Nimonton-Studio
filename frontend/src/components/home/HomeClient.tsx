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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/apiClient';
import { KagojerGhorDiorama } from '@/components/diorama/KagojerGhorDiorama';
import { ThreeAtmosphere } from '@/components/invitation-3d/ThreeAtmosphere';
import { CULTURE_OPTIONS, type CultureTheme } from '@/components/diorama/cultureAssets';
import { CustomBuildBanner } from '@/components/marketing/CustomBuildBanner';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { CARD_PRICE_BDT, buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';
import { getStorybookTheme } from '@/features/templates/storybookThemes';
import { FALLBACK_TEMPLATES } from '@/features/templates/fallbackTemplates';
import type { TemplateItem } from '@/types';

const MARQUEE_ITEMS = [
  'কাগজের ঘর · ১০ দৃশ্য',
  'আঁচলের সুতো · পালকি ও আলপনা',
  'আমাদের খাতা · ভিন্টেজ গ্রামোফোন',
  'ফুলের খাম · প্যারিসিয়ান গ্যাজেবো',
  'গাঁদা ফুলের ছোঁয়া · হলুদের দোলনা',
  'জ্যোৎস্নার রাত · জ্যোৎস্নার ভেলা',
  'মুসলিম · হিন্দু · খ্রিস্টান · সাধারণ',
  'মাত্র ৳৬০০ / কার্ড',
];

const CATEGORIES = [
  { name: 'Wedding', bn: 'বিবাহ ও নিকাহ', tone: 'bg-[#F8EBE4] text-[#6E3622]' },
  { name: 'Holud', bn: 'গায়ে হলুদ', tone: 'bg-[#FDF0CC] text-[#8A5A0A]' },
  { name: 'Reception', bn: 'ওয়ালিমা ও বৌভাত', tone: 'bg-[#F6E4E4] text-[#7A3236]' },
  { name: 'Engagement', bn: 'বাগদান', tone: 'bg-[#E9EFE8] text-[#3F5940]' },
  { name: 'Birthday', bn: 'জন্মদিন', tone: 'bg-[#F3E8F4] text-[#613E66]' },
  { name: 'Anniversary', bn: 'বিবাহবার্ষিকী', tone: 'bg-[#EFECE5] text-[#4C4234]' },
  { name: 'Baby Shower', bn: 'নবাগত স্বাগত', tone: 'bg-[#E6F1F1] text-[#2F5B5E]' },
  { name: 'Graduation', bn: 'সমাবর্তন', tone: 'bg-[#E7EBF5] text-[#34406A]' },
  { name: 'Corporate', bn: 'কর্পোরেট গালা', tone: 'bg-[#E8E5DF] text-[#2A251F]' },
  { name: 'General Events', bn: 'মিলনমেলা', tone: 'bg-[#F6ECD5] text-[#74541C]' },
];

const DISTINCT_SHOWCASE = [
  { slug: 'luxury-floral-wedding', prop: '/images/props/palace-gate-arch.png', scenes: '১০ দৃশ্য' },
  { slug: 'traditional-bengali-wedding', prop: '/images/props/palki-palanquin.png', scenes: '৮ দৃশ্য' },
  { slug: 'minimalist-wedding', prop: '/images/props/vintage-gramophone-books.png', scenes: '৮ দৃশ্য' },
  { slug: 'holud-invitation', prop: '/images/props/holud-stage-marigold.png', scenes: '৮ দৃশ্য' },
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

export function HomeClient() {
  const [liveTemplates, setLiveTemplates] = React.useState<TemplateItem[]>([]);
  const [heroCulture, setHeroCulture] = React.useState<CultureTheme>('muslim');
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

  const heroTemplate = FALLBACK_TEMPLATES[0];

  return (
    <div className="overflow-x-hidden">
      {/* 1. POSH LUMINOUS HERO */}
      <section className="relative bg-atelier-hero border-b border-[#DFC795]/45 overflow-hidden">
        <ThreeAtmosphere mode="fireflies" className="opacity-55 z-0" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AE52]/55 bg-[#FFFDF8]/90 px-4 py-1.5 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#C5A059] animate-pulse" />
                <span className="font-bn text-[11px] font-semibold text-[#5A3A1A] tracking-wide">
                  বাংলাদেশের প্রিমিয়াম ৩ডি ডিজিটাল নিমন্ত্রণ স্টুডিও · ৳{CARD_PRICE_BDT} / কার্ড
                </span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-medium tracking-tight text-[#231411] leading-[1.03]">
                Invitations that feel like{' '}
                <span className="italic gold-shimmer-text font-semibold">living cinema</span>
              </h1>

              <p className="font-bn-serif text-xl sm:text-2xl font-semibold text-[#4E1B16] leading-snug">
                উড়ন্ত প্রজাপতি, দুলন্ত ঝাড়বাতি, পালকি ও মোম-সিল ভাঙা খাম — প্রতিটি নিমন্ত্রণপত্র একটি জীবন্ত গল্প।
              </p>

              <p className="text-sm sm:text-base text-[#5E4D3F] max-w-xl leading-relaxed">
                Craft bespoke digital invitations in Bengali &amp; English with 8–10 animated scenes,
                cultural choices (Muslim, Hindu, Christian &amp; General), personal photos, music,
                and full phone-responsive guest links.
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

            {/* Interactive 10-Scene Live Hero Diorama + Live Culture Switcher */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="lg:col-span-5 flex flex-col items-center gap-3"
            >
              {/* 1-click Live Culture Preview Toggle */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#DFC795]/70 bg-[#FFFDF8]/92 p-1 shadow-sm">
                {CULTURE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHeroCulture(opt.id)}
                    className={`rounded-full px-3 py-1 font-bn text-[11px] font-semibold transition-all ${
                      heroCulture === opt.id
                        ? 'bg-[#4E1B16] text-[#FFF8EA] shadow-sm'
                        : 'text-[#5A3F2E] hover:bg-[#F5EBD8]'
                    }`}
                  >
                    {opt.labelEn}
                  </button>
                ))}
              </div>

              <div className="relative w-full max-w-[400px]">
                <div className="pointer-events-none absolute -inset-6 rounded-[2.6rem] bg-gradient-to-br from-[#E7BC9B]/50 via-[#D4AE52]/25 to-[#8A3B40]/15 blur-3xl" />
                <div className="relative z-10">
                  <KagojerGhorDiorama
                    title={heroTemplate.name}
                    content={heroTemplate.defaultContent}
                    design={{ ...heroTemplate.defaultDesign, cultureTheme: heroCulture }}
                    languageMode="bilingual"
                    eventDate="2026-12-18"
                    eventTime="18:30"
                    theme={getStorybookTheme('luxury-floral-wedding', 'Wedding')}
                    isPreviewMode
                    embedded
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

      {/* 3. SIGNATURE DISTINCT PROP SHOWCASE */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#9E7628] font-semibold mb-2">
              Signature Animated Worlds
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-5xl font-bold text-[#231411]">
              প্রতিটি টেমপ্লেটে আলাদা দৃশ্য ও নিজস্ব অ্যানিমেশন
            </h2>
          </div>
          <Link href="/templates" className="inline-flex items-center gap-1.5 font-bn text-sm font-semibold text-[#7E292E] hover:underline">
            সব ১৫টি ডিজাইন দেখুন <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                  className="group block rounded-[1.6rem] border border-[#E2D0B1] p-4 shadow-[0_14px_38px_-18px_rgba(48,26,18,0.22)] hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(78,27,22,0.3)] transition-all"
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
                      className="relative z-10 max-h-[82%] w-auto object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bn-serif text-xl font-bold text-[#2D1B14]">{theme.headerTitleBn}</h3>
                      <p className="text-[11px] text-[#6B5441]">{theme.headerTitleEn}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4E1B16] text-[#F4D689] group-hover:translate-x-1 transition-transform">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. CURATED OCCASIONS */}
      <section className="border-y border-[#E6D7BE] bg-[#F5EDE0]/75 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9E7628] font-semibold mb-2">
              Every Celebration Covered
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#231411]">
              প্রতিটি বিশেষ মুহূর্তের জন্য আলাদা আমন্ত্রণ
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/templates?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-[#E4D5BC] bg-[#FFFDF8] p-4.5 shadow-sm hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md transition-all"
              >
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider mb-2.5 ${cat.tone}`}>
                  {cat.name}
                </span>
                <p className="font-bn-serif text-lg font-semibold text-[#2C1A13] group-hover:text-[#7E292E] transition-colors">
                  {cat.bn}
                </p>
              </Link>
            ))}
          </div>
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
