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
  Palette,
  MailOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiRequest } from '@/lib/apiClient';
import {
  Envelope3DCard,
  ENVELOPE_THEMES,
} from '@/components/invitation-3d/Envelope3DCard';
import type { InvitationDesign, TemplateItem } from '@/types';

const CATEGORIES = [
  { name: 'Wedding', bn: 'বিবাহ', tone: 'bg-[#F6ECE5] text-[#6B4A34]' },
  { name: 'Holud', bn: 'গায়ে হলুদ', tone: 'bg-[#FBF0D6] text-[#8A6112]' },
  { name: 'Reception', bn: 'বৌভাত ও রিসেপশন', tone: 'bg-[#F5E7E6] text-[#7D4540]' },
  { name: 'Engagement', bn: 'বাগদান', tone: 'bg-[#EAECE7] text-[#4B5D4A]' },
  { name: 'Birthday', bn: 'জন্মদিন', tone: 'bg-[#F2E9F2] text-[#614563]' },
  { name: 'Anniversary', bn: 'বিবাহবার্ষিকী', tone: 'bg-[#ECEAE5] text-[#4E473E]' },
  { name: 'Baby Shower', bn: 'বেবি শাওয়ার', tone: 'bg-[#E9F0F0] text-[#3F5E60]' },
  { name: 'Graduation', bn: 'সমাবর্তন', tone: 'bg-[#E8E9F2] text-[#3F4568]' },
  { name: 'Corporate', bn: 'কর্পোরেট', tone: 'bg-[#E5E3DF] text-[#2C2824]' },
  { name: 'General Events', bn: 'অনুষ্ঠানসমূহ', tone: 'bg-[#F4ECDC] text-[#7A5E28]' },
];

const SHOWCASE_CARDS = [
  {
    name: 'Luxury Floral Wedding',
    bn: 'পুষ্পশোভিত বিবাহপত্র',
    category: 'Wedding',
    bg: '#FAF5EE',
    accent: '#C5A059',
    text: '#2B241E',
  },
  {
    name: 'Traditional Bengali Wedding',
    bn: 'ঐতিহ্যবাহী বাঙালি বিয়ে',
    category: 'Wedding',
    bg: '#4A181B',
    accent: '#DFBA73',
    text: '#FCF5E8',
  },
  {
    name: 'Holud Invitation',
    bn: 'শুভ গায়ে হলুদ',
    category: 'Holud',
    bg: '#FFF6DC',
    accent: '#C47D12',
    text: '#472B08',
  },
  {
    name: 'Dark Elegant Wedding',
    bn: 'রাতের রাজকীয় আমন্ত্রণ',
    category: 'Wedding',
    bg: '#161513',
    accent: '#D4B06A',
    text: '#F7F1E5',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Choose an Atelier Template',
    bn: 'পছন্দের ডিজাইন নির্বাচন',
    desc: 'Select from 15 original designs crafted for Bengali weddings, holud evenings, anniversaries, and modern celebrations.',
  },
  {
    step: '02',
    title: 'Compose in Bengali, English, or Both',
    bn: 'দ্বিভাষিক সম্পাদনা ও ছবি',
    desc: 'Tailor every heading, verse, event schedule, photo focal point, typography pairing, and color palette with live preview and autosave.',
  },
  {
    step: '03',
    title: 'Pair Music & Reveal with an Envelope',
    bn: 'সঙ্গীত ও খাম খোলার আবহ',
    desc: 'Upload your personal MP3 soundtrack or pick a royalty-cleared melody from the built-in studio library.',
  },
  {
    step: '04',
    title: 'Publish, Share & Welcome RSVPs',
    bn: 'লিংক শেয়ার ও অতিথি তালিকা',
    desc: 'Share one memorable link via WhatsApp or social media and track views, guest responses, and headcounts in real time.',
  },
];

const FEATURES = [
  {
    icon: Languages,
    title: 'True Bilingual Craft',
    desc: 'Edit Bengali (Noto Serif Bengali & Hind Siliguri) and English (Cormorant Garamond) independently inside every invitation.',
  },
  {
    icon: Music2,
    title: 'Built-in Music Studio',
    desc: 'Upload personal MP3 tracks with progress indicators or browse 8 royalty-cleared instrumental categories with mobile-safe Tap to Play.',
  },
  {
    icon: MailOpen,
    title: 'Wax-Seal Envelope Opening',
    desc: 'Every published link greets guests with a choreographed envelope reveal that naturally unlocks audio playback.',
  },
  {
    icon: ImageIcon,
    title: 'Editorial Photo Curation',
    desc: 'Upload cover & gallery photos, adjust focal crop points, and present memories in a responsive fullscreen lightbox.',
  },
  {
    icon: Users,
    title: 'Private RSVP & Analytics',
    desc: 'Spam-protected guest forms feed directly into real PostgreSQL analytics, headcount totals, and one-click CSV exports.',
  },
  {
    icon: ShieldCheck,
    title: 'Single-Owner Privacy',
    desc: 'No public signups or SaaS clutter. HttpOnly cookie sessions, CSRF protection, and strict draft privacy protect your work.',
  },
];

const FAQS = [
  {
    q: 'Do my guests need an account to view an invitation or RSVP?',
    a: 'No. Guests simply open your unique invitation link (such as /i/arbin-and-sumaiya), experience the animated reveal, listen to the music, and submit their RSVP in seconds.',
  },
  {
    q: 'Can I create invitations purely in Bengali or mix Bengali and English?',
    a: 'Yes. Every invitation supports Bengali-only, English-only, or full Bilingual mode with dedicated fields and authentic Bengali serif and sans-serif typography.',
  },
  {
    q: 'Does background music work on mobile browsers?',
    a: 'Mobile browsers block silent autoplay until a visitor interacts. Nimonton Studio solves this gracefully: tapping to open the invitation envelope immediately unlocks audio playback, backed by a floating Play/Pause control.',
  },
  {
    q: 'Are drafts visible to the public?',
    a: 'Never. Only invitations explicitly marked Published are accessible via /i/[slug]. Unpublishing or archiving immediately revokes public access.',
  },
  {
    q: 'Can I use my own MP3 song?',
    a: 'Yes. Upload personal MP3 files directly inside the Music Studio or the Invitation Editor. Audio files are stored externally via Cloudinary or Cloudflare R2, while Neon PostgreSQL stores only metadata.',
  },
];

const HERO_SWATCHES: InvitationDesign['envelopeStyle'][] = [
  'ivory',
  'crimson',
  'emerald',
  'obsidian',
  'blush',
  'marigold',
];

export function HomeClient() {
  const [liveTemplates, setLiveTemplates] = React.useState<TemplateItem[]>([]);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const [previewLang, setPreviewLang] = React.useState<'bilingual' | 'bn' | 'en'>('bilingual');
  const [heroEnvelopeStyle, setHeroEnvelopeStyle] =
    React.useState<InvitationDesign['envelopeStyle']>('crimson');

  React.useEffect(() => {
    let active = true;
    apiRequest<TemplateItem[]>('/templates', { skipAuthCsrf: true })
      .then((items) => {
        if (active && Array.isArray(items) && items.length > 0) {
          setLiveTemplates(items.slice(0, 6));
        }
      })
      .catch(() => {
        // Silently show editorial curated showcase cards when API/DB isn't seeded yet
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="bg-ivory-paper border-b border-sand/70">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-7"
            >
              <Badge variant="gold" className="py-1.5 px-4">
                <Sparkles className="h-3 w-3" />
                Personal Digital Invitation Atelier
              </Badge>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-charcoal leading-[1.03]">
                Heirloom invitations, crafted for{' '}
                <span className="italic text-gold-deep">unforgettable</span> moments.
              </h1>

              <p className="font-bn-serif text-xl sm:text-2xl text-charcoal/85">
                আপনার বিশেষ মুহূর্তের জন্য মার্জিত বাংলা ও ইংরেজি ডিজিটাল আমন্ত্রণপত্র
              </p>

              <p className="text-base sm:text-lg text-stone-muted max-w-xl leading-relaxed">
                A serene, single-owner studio where every wedding, holud, birthday, and reception
                begins with animated wax-seal envelopes, curated music, bilingual typography, and
                real-time guest RSVPs.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/dashboard">
                  <Button variant="gold" size="lg">
                    Create Invitation
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/templates">
                  <Button variant="outline" size="lg">
                    Browse 15 Templates
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs uppercase tracking-[0.16em] text-stone-muted">
                <span className="inline-flex items-center gap-2">
                  <CalendarHeart className="h-3.5 w-3.5 text-gold-deep" /> 10 Occasions
                </span>
                <span className="inline-flex items-center gap-2">
                  <Languages className="h-3.5 w-3.5 text-gold-deep" /> BN · EN · Bilingual
                </span>
                <span className="inline-flex items-center gap-2">
                  <Share2 className="h-3.5 w-3.5 text-gold-deep" /> Instant Public Links
                </span>
              </div>
            </motion.div>

            {/* Interactive 3D Wax-Seal Envelope & Sliding Invitation Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-5 flex flex-col items-center"
            >
              <div className="relative w-full max-w-[440px]">
                <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-gold/20 via-rose-muted/15 to-transparent blur-3xl" />

                <div className="relative z-10 flex flex-col items-center">
                  {/* Top Switcher Bar: Language + Envelope Paper Swatches */}
                  <div className="mb-1 flex flex-wrap items-center justify-center gap-3 rounded-full border border-sand bg-cream/90 backdrop-blur px-3.5 py-2 shadow-subtle">
                    <div className="flex items-center gap-1">
                      {(['bilingual', 'bn', 'en'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setPreviewLang(mode)}
                          className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-medium transition-colors ${
                            previewLang === mode
                              ? 'bg-charcoal text-cream'
                              : 'text-stone-muted hover:text-charcoal'
                          }`}
                        >
                          {mode === 'bilingual' ? 'Both' : mode === 'bn' ? 'বাংলা' : 'EN'}
                        </button>
                      ))}
                    </div>

                    <span className="h-4 w-px bg-sand" />

                    <div className="flex items-center gap-1.5" aria-label="Envelope color themes">
                      {HERO_SWATCHES.map((styleId) => {
                        const swatch = ENVELOPE_THEMES[styleId];
                        const active = heroEnvelopeStyle === styleId;
                        return (
                          <button
                            key={styleId}
                            type="button"
                            onClick={() => setHeroEnvelopeStyle(styleId)}
                            title={swatch.label}
                            aria-label={swatch.label}
                            className={`h-5 w-5 rounded-full border transition-transform ${
                              active ? 'scale-125 ring-2 ring-gold ring-offset-2 ring-offset-cream' : 'hover:scale-110'
                            }`}
                            style={{
                              backgroundColor: swatch.outer,
                              borderColor: swatch.foil,
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Tactile 3D Envelope */}
                  <Envelope3DCard
                    coupleNamesEn="Arbin & Sumaiya"
                    coupleNamesBn="আরবিন ও সুমাইয়া"
                    eyebrowEn="Together with their families"
                    eyebrowBn="শুভ বিবাহের সাদর আমন্ত্রণ"
                    eventTitleEn="Shubho Bibaho · Wedding"
                    eventTitleBn="শুভ বিবাহ অনুষ্ঠান"
                    dateLabelEn="18 DECEMBER 2026"
                    dateLabelBn="১৮ ডিসেম্বর ২০২৬"
                    venueEn="The Ivory Pavilion, Gulshan, Dhaka"
                    venueBn="দ্য আইভরি প্যাভিলিয়ন, গুলশান, ঢাকা"
                    messageEn="Request the honour of your gracious presence to celebrate an evening of warmth, music, and blessings."
                    messageBn="আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।"
                    monogram="A&S"
                    languageMode={previewLang}
                    envelopeStyle={heroEnvelopeStyle}
                    interactiveMode="showcase"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-deep mb-2">
              Curated Occasions
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-charcoal">
              Every chapter, beautifully announced.
            </h2>
          </div>
          <Link href="/templates" className="text-sm text-gold-deep hover:underline inline-flex items-center gap-1.5">
            View all templates <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/templates?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-sand bg-cream p-5 transition-all hover:border-gold hover:shadow-card"
            >
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider mb-3 ${cat.tone}`}
              >
                {cat.name}
              </span>
              <p className="font-bn-serif text-lg text-charcoal group-hover:text-gold-deep transition-colors">
                {cat.bn}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* TEMPLATE GALLERY PREVIEW */}
      <section className="bg-beige/55 border-y border-sand py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-gold-deep mb-2">
              Signature Collection
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-charcoal mb-3">
              Editorial stationery reimagined for the web
            </h2>
            <p className="text-sm text-stone-muted">
              Original layouts featuring authentic Bengali calligraphy pairings, botanical motifs,
              and bespoke envelope styles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {liveTemplates.length > 0
              ? liveTemplates.slice(0, 4).map((tpl) => (
                  <Link
                    key={tpl.id}
                    href={`/templates?preview=${encodeURIComponent(tpl.slug)}`}
                    className="group block rounded-editorial border border-sand bg-cream p-3 shadow-card transition-all hover:-translate-y-1 hover:border-gold"
                  >
                    <div
                      className="relative flex aspect-[3/4] flex-col items-center justify-center rounded-xl p-6 text-center border"
                      style={{
                        backgroundColor: tpl.thumbnailStyle.background,
                        borderColor: `${tpl.thumbnailStyle.accent}55`,
                        color: tpl.thumbnailStyle.text,
                      }}
                    >
                      <span
                        className="text-[10px] uppercase tracking-[0.24em] mb-4"
                        style={{ color: tpl.thumbnailStyle.accent }}
                      >
                        {tpl.category}
                      </span>
                      <div
                        className="w-10 h-px mb-4"
                        style={{ backgroundColor: tpl.thumbnailStyle.accent }}
                      />
                      <h3 className="font-display text-2xl font-medium leading-tight">
                        {tpl.name}
                      </h3>
                      <p className="font-bn-serif text-sm mt-2 opacity-85">{tpl.nameBn}</p>
                      <div
                        className="w-10 h-px mt-5"
                        style={{ backgroundColor: tpl.thumbnailStyle.accent }}
                      />
                    </div>
                    <div className="px-2 pt-3 pb-1 flex items-center justify-between">
                      <span className="text-xs font-medium text-charcoal truncate">{tpl.name}</span>
                      <Palette className="h-3.5 w-3.5 text-gold shrink-0" />
                    </div>
                  </Link>
                ))
              : SHOWCASE_CARDS.map((card) => (
                  <Link
                    key={card.name}
                    href="/templates"
                    className="group block rounded-editorial border border-sand bg-cream p-3 shadow-card transition-all hover:-translate-y-1 hover:border-gold"
                  >
                    <div
                      className="relative flex aspect-[3/4] flex-col items-center justify-center rounded-xl p-6 text-center border"
                      style={{
                        backgroundColor: card.bg,
                        borderColor: `${card.accent}55`,
                        color: card.text,
                      }}
                    >
                      <span
                        className="text-[10px] uppercase tracking-[0.24em] mb-4"
                        style={{ color: card.accent }}
                      >
                        {card.category}
                      </span>
                      <div className="w-10 h-px mb-4" style={{ backgroundColor: card.accent }} />
                      <h3 className="font-display text-2xl font-medium leading-tight">
                        {card.name}
                      </h3>
                      <p className="font-bn-serif text-sm mt-2 opacity-85">{card.bn}</p>
                      <div className="w-10 h-px mt-5" style={{ backgroundColor: card.accent }} />
                    </div>
                    <div className="px-2 pt-3 pb-1 flex items-center justify-between">
                      <span className="text-xs font-medium text-charcoal truncate">{card.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-gold shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/templates">
              <Button variant="primary" size="lg">
                Explore All Templates
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-5 sm:px-8 py-24">
        <div className="max-w-xl mb-14">
          <p className="text-xs uppercase tracking-[0.22em] text-gold-deep mb-2">
            Effortless Ritual
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-medium text-charcoal">
            From blank canvas to cherished link in minutes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-editorial border border-sand bg-cream p-7 space-y-3 shadow-card"
            >
              <span className="font-display text-4xl text-gold/80">{item.step}</span>
              <h3 className="font-display text-2xl font-medium text-charcoal leading-snug">
                {item.title}
              </h3>
              <p className="font-bn text-xs text-gold-deep">{item.bn}</p>
              <p className="text-sm text-stone-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-charcoal text-cream py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.22em] text-gold mb-2">
                Atelier Capabilities
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium">
                Thoughtfully engineered for personal celebrations
              </h2>
            </div>
            <Link href="/login">
              <Button variant="gold" size="lg">
                Enter Owner Studio
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-editorial border border-white/10 bg-white/[0.04] p-7 space-y-3"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-cream">{feat.title}</h3>
                  <p className="text-sm text-cream/70 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-5 sm:px-8 py-24">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-gold-deep mb-2">Questions</p>
          <h2 className="font-display text-4xl sm:text-5xl font-medium text-charcoal">
            Frequently Asked
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-sand bg-cream overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-xl text-charcoal">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-gold shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-5 text-sm text-stone-muted leading-relaxed border-t border-sand/60 pt-4">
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
