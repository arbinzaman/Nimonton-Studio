import { FALLBACK_TEMPLATES } from '@/features/templates/fallbackTemplates';
import {
  CURATED_YOUTUBE_WEDDING_TRACKS,
  getTemplateDefaultYoutubeTrack,
} from '@/lib/youtubeMusic';
import type {
  AppSettings,
  Invitation,
  MediaItem,
  MusicTrack,
  OwnerProfile,
  RsvpResponse,
  TemplateItem,
} from '@/types';

/**
 * Demo Mode flag — defaults to `true` on the `demo` branch so visitors on
 * Vercel can explore every feature with zero backend or login friction.
 */
export const IS_DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';

/**
 * Link back to the original live production Nimonton Studio site.
 */
export const ORIGINAL_SITE_URL =
  process.env.NEXT_PUBLIC_ORIGINAL_SITE_URL || 'https://nimonton-studio.vercel.app';

const NOW = '2026-12-20T12:00:00.000Z';

export const DEMO_OWNER: OwnerProfile = {
  id: 'demo-owner-1',
  name: 'Arbin Zaman (Demo)',
  email: 'demo@nimonton.studio',
  phone: '+8801700000000',
  role: 'admin',
  lastLoginAt: NOW,
};

export const DEMO_TEMPLATES: TemplateItem[] = FALLBACK_TEMPLATES.map((tpl, idx) => ({
  ...tpl,
  id: `tpl-${tpl.slug}`,
  sortOrder: idx,
  createdAt: NOW,
  updatedAt: NOW,
}));

function getTemplateBySlug(slug: string): TemplateItem {
  return DEMO_TEMPLATES.find((t) => t.slug === slug) || DEMO_TEMPLATES[0];
}

export const DEMO_MEDIA: MediaItem[] = [
  {
    id: 'demo-media-1',
    invitationId: 'demo-inv-1',
    role: 'cover',
    url: '/images/premium/old-dhaka-alley-cover.jpg',
    storageKey: 'premium/old-dhaka-alley-cover.jpg',
    storageProvider: 'demo',
    originalFilename: 'old-dhaka-alley.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 317101,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: 'Sunlit Old Dhaka Lane',
    captionBn: 'পুরান ঢাকার রোদেলা গলি',
    sortOrder: 0,
    createdAt: NOW,
  },
  {
    id: 'demo-media-2',
    invitationId: 'demo-inv-2',
    role: 'gallery',
    url: '/images/premium/watercolor-ahsan-manzil.jpg',
    storageKey: 'premium/watercolor-ahsan-manzil.jpg',
    storageProvider: 'demo',
    originalFilename: 'ahsan-manzil-watercolor.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 235822,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: 'Ahsan Manzil by the Buriganga',
    captionBn: 'বুড়িগঙ্গার তীরে আহসান মঞ্জিল',
    sortOrder: 1,
    createdAt: NOW,
  },
  {
    id: 'demo-media-3',
    invitationId: 'demo-inv-3',
    role: 'cover',
    url: '/images/premium/modern-dhaka-hatirjheel-night.jpg',
    storageKey: 'premium/modern-dhaka-hatirjheel-night.jpg',
    storageProvider: 'demo',
    originalFilename: 'hatirjheel-twilight.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 319993,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: 'Hatirjheel & Metro Twilight',
    captionBn: 'হাতিরঝিল ও মেট্রোরেল সন্ধ্যা',
    sortOrder: 2,
    createdAt: NOW,
  },
  {
    id: 'demo-media-4',
    invitationId: 'demo-inv-4',
    role: 'cover',
    url: '/images/premium/kraft-diary-cover.jpg',
    storageKey: 'premium/kraft-diary-cover.jpg',
    storageProvider: 'demo',
    originalFilename: 'kraft-diary-cover.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 223550,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: 'Handcrafted Wedding Scrapbook',
    captionBn: 'আমাদের খাতা ডায়েরি',
    sortOrder: 3,
    createdAt: NOW,
  },
  {
    id: 'demo-media-5',
    invitationId: 'demo-inv-5',
    role: 'gallery',
    url: '/images/premium/old-dhaka-kacchi-shop.jpg',
    storageKey: 'premium/old-dhaka-kacchi-shop.jpg',
    storageProvider: 'demo',
    originalFilename: 'shahi-kacchi-shop.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 339701,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: 'Old Dhaka Shahi Feast',
    captionBn: 'পুরান ঢাকার শাহী বউভাত',
    sortOrder: 4,
    createdAt: NOW,
  },
  {
    id: 'demo-media-6',
    invitationId: 'demo-inv-6',
    role: 'cover',
    url: '/images/papercut-garden-backdrop.jpg',
    storageKey: 'papercut-garden-backdrop.jpg',
    storageProvider: 'demo',
    originalFilename: 'papercut-garden.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 248000,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    captionEn: '3D Papercut Garden',
    captionBn: 'কাগজের ঘর বাগান',
    sortOrder: 5,
    createdAt: NOW,
  },
];

export const DEMO_MUSIC: MusicTrack[] = CURATED_YOUTUBE_WEDDING_TRACKS;

function buildSeedInvitation(config: {
  id: string;
  slug: string;
  templateSlug: string;
  title: string;
  eventCategory: string;
  status: Invitation['status'];
  paymentStatus: NonNullable<Invitation['paymentStatus']>;
  coverImageUrl: string;
  viewCount: number;
  rsvpCount: number;
  eventDate: string;
  eventTime: string;
  paymentRef?: string | null;
  paymentNote?: string | null;
}): Invitation {
  const tpl = getTemplateBySlug(config.templateSlug);
  const track = getTemplateDefaultYoutubeTrack(config.templateSlug, config.eventCategory);
  return {
    id: config.id,
    ownerId: DEMO_OWNER.id,
    templateId: tpl.id,
    slug: config.slug,
    title: config.title,
    status: config.status,
    paymentStatus: config.paymentStatus,
    paymentAmountBdt: 600,
    paymentRef: config.paymentRef ?? (config.paymentStatus === 'paid' ? `DEMO-${config.id.toUpperCase()}` : null),
    paymentNote: config.paymentNote ?? null,
    paidAt: config.paymentStatus === 'paid' ? NOW : null,
    languageMode: 'bilingual',
    eventCategory: config.eventCategory,
    eventDate: config.eventDate,
    eventTime: config.eventTime,
    coverImageUrl: config.coverImageUrl,
    content: JSON.parse(JSON.stringify(tpl.defaultContent)),
    design: {
      ...JSON.parse(JSON.stringify(tpl.defaultDesign)),
      layoutVariant: config.templateSlug,
      cultureTheme: 'muslim',
    },
    musicTrackId: track.id,
    musicSettings: {
      enabled: true,
      volume: 0.7,
      autoplay: true,
      showPlayer: true,
    },
    version: 3,
    publishedAt: config.status === 'published' ? NOW : null,
    archivedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    viewCount: config.viewCount,
    rsvpCount: config.rsvpCount,
    media: [],
    musicTrack: track,
  };
}

export const DEMO_INVITATIONS: Invitation[] = [
  buildSeedInvitation({
    id: 'demo-inv-1',
    slug: 'puran-dhakar-goli',
    templateSlug: 'royal-gold-wedding',
    title: 'পুরান ঢাকার গলি — Arbin & Sumaiya',
    eventCategory: 'Wedding',
    status: 'published',
    paymentStatus: 'paid',
    coverImageUrl: '/images/premium/old-dhaka-alley-cover.jpg',
    viewCount: 512,
    rsvpCount: 4,
    eventDate: '2026-12-18',
    eventTime: '18:30',
  }),
  buildSeedInvitation({
    id: 'demo-inv-2',
    slug: 'arbin-and-sumaiya',
    templateSlug: 'traditional-bengali-wedding',
    title: 'আঁচলের সুতো — Arbin & Sumaiya',
    eventCategory: 'Wedding',
    status: 'published',
    paymentStatus: 'paid',
    coverImageUrl: '/images/premium/watercolor-ahsan-manzil.jpg',
    viewCount: 384,
    rsvpCount: 3,
    eventDate: '2026-12-19',
    eventTime: '19:00',
  }),
  buildSeedInvitation({
    id: 'demo-inv-3',
    slug: 'rajokiyo-mokhmol',
    templateSlug: 'dark-elegant-wedding',
    title: 'রাজকীয় মখমল — Walima Night',
    eventCategory: 'Reception',
    status: 'published',
    paymentStatus: 'paid',
    coverImageUrl: '/images/premium/modern-dhaka-hatirjheel-night.jpg',
    viewCount: 296,
    rsvpCount: 2,
    eventDate: '2026-12-20',
    eventTime: '19:30',
  }),
  buildSeedInvitation({
    id: 'demo-inv-4',
    slug: 'amader-khata',
    templateSlug: 'minimalist-wedding',
    title: 'আমাদের খাতা — Wedding Scrapbook',
    eventCategory: 'Wedding',
    status: 'published',
    paymentStatus: 'paid',
    coverImageUrl: '/images/premium/kraft-diary-cover.jpg',
    viewCount: 218,
    rsvpCount: 2,
    eventDate: '2026-12-18',
    eventTime: '18:00',
  }),
  buildSeedInvitation({
    id: 'demo-inv-5',
    slug: 'dushtu-mishti',
    templateSlug: 'romantic-modern-wedding',
    title: 'দুষ্টু মিষ্টি — Engagement Story',
    eventCategory: 'Engagement',
    status: 'published',
    paymentStatus: 'paid',
    coverImageUrl: '/images/premium/old-dhaka-kacchi-shop.jpg',
    viewCount: 247,
    rsvpCount: 1,
    eventDate: '2026-11-28',
    eventTime: '17:30',
  }),
  buildSeedInvitation({
    id: 'demo-inv-6',
    slug: 'kagojer-ghor',
    templateSlug: 'luxury-floral-wedding',
    title: 'কাগজের ঘর — 3D Papercut Draft',
    eventCategory: 'Wedding',
    status: 'draft',
    paymentStatus: 'pending_verification',
    paymentRef: 'BKASH-DEMO-9042',
    paymentNote: 'Demo WhatsApp verification request',
    coverImageUrl: '/images/papercut-garden-backdrop.jpg',
    viewCount: 0,
    rsvpCount: 0,
    eventDate: '2027-01-09',
    eventTime: '18:30',
  }),
];

export const DEMO_RSVPS: RsvpResponse[] = [
  {
    id: 'demo-rsvp-1',
    invitationId: 'demo-inv-1',
    invitationTitle: 'পুরান ঢাকার গলি — Arbin & Sumaiya',
    invitationSlug: 'puran-dhakar-goli',
    guestName: 'তানভীর আহমেদ',
    phone: '01711-000101',
    attendance: 'attending',
    guestCount: 3,
    message: 'মাশাআল্লাহ! পুরান ঢাকার গলি থিমটা অসাধারণ হয়েছে, ইনশাআল্লাহ আসছি!',
    createdAt: '2026-12-19T14:20:00.000Z',
  },
  {
    id: 'demo-rsvp-2',
    invitationId: 'demo-inv-1',
    invitationTitle: 'পুরান ঢাকার গলি — Arbin & Sumaiya',
    invitationSlug: 'puran-dhakar-goli',
    guestName: 'Farhana Rahman',
    phone: '01812-000202',
    attendance: 'attending',
    guestCount: 2,
    message: 'So excited for the Walima & Shahi Kacchi!',
    createdAt: '2026-12-19T11:05:00.000Z',
  },
  {
    id: 'demo-rsvp-3',
    invitationId: 'demo-inv-1',
    invitationTitle: 'পুরান ঢাকার গলি — Arbin & Sumaiya',
    invitationSlug: 'puran-dhakar-goli',
    guestName: 'রাশেদ করিম',
    phone: '01913-000303',
    attendance: 'maybe',
    guestCount: 1,
    message: 'চেষ্টা করবো অফিস শেষ করে সরাসরি চলে আসার।',
    createdAt: '2026-12-18T19:45:00.000Z',
  },
  {
    id: 'demo-rsvp-4',
    invitationId: 'demo-inv-1',
    invitationTitle: 'পুরান ঢাকার গলি — Arbin & Sumaiya',
    invitationSlug: 'puran-dhakar-goli',
    guestName: 'Nusrat Jahan',
    attendance: 'attending',
    guestCount: 4,
    message: 'Best wishes to both families!',
    createdAt: '2026-12-18T10:30:00.000Z',
  },
  {
    id: 'demo-rsvp-5',
    invitationId: 'demo-inv-2',
    invitationTitle: 'আঁচলের সুতো — Arbin & Sumaiya',
    invitationSlug: 'arbin-and-sumaiya',
    guestName: 'মাহমুদুল হাসান',
    phone: '01714-000404',
    attendance: 'attending',
    guestCount: 2,
    message: 'অনেক অনেক দোয়া রইলো নতুন জীবনের জন্য।',
    createdAt: '2026-12-17T16:12:00.000Z',
  },
  {
    id: 'demo-rsvp-6',
    invitationId: 'demo-inv-2',
    invitationTitle: 'আঁচলের সুতো — Arbin & Sumaiya',
    invitationSlug: 'arbin-and-sumaiya',
    guestName: 'Sadia Chowdhury',
    attendance: 'not_attending',
    guestCount: 0,
    message: 'Will be traveling that week — sending heartfelt prayers!',
    createdAt: '2026-12-17T08:40:00.000Z',
  },
  {
    id: 'demo-rsvp-7',
    invitationId: 'demo-inv-2',
    invitationTitle: 'আঁচলের সুতো — Arbin & Sumaiya',
    invitationSlug: 'arbin-and-sumaiya',
    guestName: 'আরিফুল ইসলাম',
    attendance: 'attending',
    guestCount: 3,
    message: 'ইনশাআল্লাহ পরিবারসহ থাকবো।',
    createdAt: '2026-12-16T18:22:00.000Z',
  },
  {
    id: 'demo-rsvp-8',
    invitationId: 'demo-inv-3',
    invitationTitle: 'রাজকীয় মখমল — Walima Night',
    invitationSlug: 'rajokiyo-mokhmol',
    guestName: 'Mehedi Hasan',
    phone: '01615-000505',
    attendance: 'attending',
    guestCount: 2,
    message: 'Loved the gold scratch card reveal!',
    createdAt: '2026-12-15T20:10:00.000Z',
  },
  {
    id: 'demo-rsvp-9',
    invitationId: 'demo-inv-3',
    invitationTitle: 'রাজকীয় মখমল — Walima Night',
    invitationSlug: 'rajokiyo-mokhmol',
    guestName: 'তাসনিম তাবাসসুম',
    attendance: 'attending',
    guestCount: 2,
    message: 'হাতিরঝিল রাতের আবহটা দারুণ সুন্দর!',
    createdAt: '2026-12-15T12:05:00.000Z',
  },
  {
    id: 'demo-rsvp-10',
    invitationId: 'demo-inv-4',
    invitationTitle: 'আমাদের খাতা — Wedding Scrapbook',
    invitationSlug: 'amader-khata',
    guestName: 'কামরুল ইসলাম',
    attendance: 'attending',
    guestCount: 2,
    message: 'কলাপাতার মেনু দেখেই খিদে পেয়ে গেছে!',
    createdAt: '2026-12-14T15:35:00.000Z',
  },
  {
    id: 'demo-rsvp-11',
    invitationId: 'demo-inv-4',
    invitationTitle: 'আমাদের খাতা — Wedding Scrapbook',
    invitationSlug: 'amader-khata',
    guestName: 'Anika Tabassum',
    attendance: 'maybe',
    guestCount: 1,
    message: 'Will confirm by Friday!',
    createdAt: '2026-12-14T09:18:00.000Z',
  },
  {
    id: 'demo-rsvp-12',
    invitationId: 'demo-inv-5',
    invitationTitle: 'দুষ্টু মিষ্টি — Engagement Story',
    invitationSlug: 'dushtu-mishti',
    guestName: 'সাব্বির হোসেন',
    attendance: 'attending',
    guestCount: 2,
    message: 'টিএসসি চা আর ফুচকার গল্পটা জমেছে দারুণ!',
    createdAt: '2026-12-13T17:55:00.000Z',
  },
];

export const DEMO_SETTINGS: AppSettings = {
  id: 'demo-settings-1',
  studioName: 'Nimonton Studio (Portfolio Demo)',
  ownerDisplayName: 'Arbin Zaman',
  contactEmail: 'demo@nimonton.studio',
  defaultLanguage: 'bilingual',
  defaultMusicVolume: 0.65,
  seoDefaultDescription:
    'Interactive bilingual digital invitation platform featuring hand-painted Dhaka watercolor themes, Three.js animations, and live RSVP tracking.',
  rsvpNotificationsEnabled: true,
  updatedAt: NOW,
};

export function getDemoSeedInvitationBySlug(slug: string): Invitation | null {
  const clean = decodeURIComponent(slug).trim().toLowerCase();
  const inv = DEMO_INVITATIONS.find(
    (item) => item.slug.toLowerCase() === clean && item.status === 'published'
  );
  if (!inv) return null;
  return {
    ...inv,
    media: DEMO_MEDIA.filter((m) => m.invitationId === inv.id),
    musicTrack: DEMO_MUSIC.find((t) => t.id === inv.musicTrackId) || DEMO_MUSIC[0],
  };
}
