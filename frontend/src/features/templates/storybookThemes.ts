import type { ParticleMode } from '@/components/invitation-3d/ThreeAtmosphere';

export type DioramaEngineType =
  | 'papercut-garden'
  | 'vintage-diary'
  | 'old-dhaka-lane'
  | 'bengali-watercolor'
  | 'lotus-pond'
  | 'blush-floral'
  | 'festive-celebration';

export interface StorybookThemeConfig {
  slug: string;
  engine: DioramaEngineType;
  headerTitleBn: string;
  headerTitleEn: string;
  cardTint: string;
  ribbonBg: string;
  ribbonText: string;
  badgeLabelBn: string;
  badgeLabelEn: string;
  coverBackdrop: string;
  interiorPreview: string;
  royalCoupleScene: string;
  scheduleScene: string;
  villageScene: string;
  postboxScene: string;
  finaleScene: string;
  particleMode: ParticleMode;
  accentHex: string;
  burgundyHex: string;
  envelopeStyle: 'cream' | 'blush' | 'marigold' | 'crimson' | 'emerald' | 'obsidian';
}

const BASE = {
  papercutGarden: '/images/papercut-garden-backdrop.jpg',
  royalCouple: '/images/storybook/scene-royal-couple.jpg',
  mehendiCourtyard: '/images/storybook/scene-mehendi-courtyard.jpg',
  bengalVillage: '/images/storybook/scene-bengal-village.jpg',
  postboxGarden: '/images/storybook/scene-postbox-garden.jpg',
  lanternsFinale: '/images/storybook/scene-lanterns-finale.jpg',
  vintageDiary: '/images/storybook/theme-vintage-diary.jpg',
  watercolorBengal: '/images/storybook/theme-watercolor-bengal.jpg',
  oldDhakaLane: '/images/storybook/scene-bengal-village.jpg',
  lotusPond: '/images/storybook/scene-lanterns-finale.jpg',
  blushFloral: '/images/storybook/theme-blush-floral.jpg',
  holudMarigold: '/images/storybook/theme-holud-marigold.jpg',
};

const DEFAULT_STORYBOOK: StorybookThemeConfig = {
  slug: 'luxury-floral-wedding',
  engine: 'papercut-garden',
  headerTitleBn: 'কাগজের ঘর',
  headerTitleEn: 'Kagojer Ghor',
  cardTint: '#EAE4DA',
  ribbonBg: '#DDD5C7',
  ribbonText: '#4F3424',
  badgeLabelBn: 'প্রিমিয়াম',
  badgeLabelEn: 'Premium',
  coverBackdrop: BASE.papercutGarden,
  interiorPreview: BASE.royalCouple,
  royalCoupleScene: BASE.royalCouple,
  scheduleScene: BASE.mehendiCourtyard,
  villageScene: BASE.bengalVillage,
  postboxScene: BASE.postboxGarden,
  finaleScene: BASE.lanternsFinale,
  particleMode: 'petals',
  accentHex: '#C5A059',
  burgundyHex: '#6E262A',
  envelopeStyle: 'cream',
};

const THEME_MAP: Record<string, StorybookThemeConfig> = {
  'luxury-floral-wedding': DEFAULT_STORYBOOK,
  'traditional-bengali-wedding': {
    ...DEFAULT_STORYBOOK,
    slug: 'traditional-bengali-wedding',
    engine: 'bengali-watercolor',
    headerTitleBn: 'আঁচলের সুতো',
    headerTitleEn: 'Aacholer Shuto',
    cardTint: '#F2E5D2',
    ribbonBg: '#E6D2B7',
    ribbonText: '#581E1E',
    coverBackdrop: BASE.watercolorBengal,
    interiorPreview: BASE.royalCouple,
    particleMode: 'fireflies',
    envelopeStyle: 'crimson',
  },
  'minimalist-wedding': {
    ...DEFAULT_STORYBOOK,
    slug: 'minimalist-wedding',
    engine: 'vintage-diary',
    headerTitleBn: 'আমাদের খাতা',
    headerTitleEn: 'Amader Khata',
    cardTint: '#EBE3D7',
    ribbonBg: '#DFD2BE',
    ribbonText: '#4A3626',
    coverBackdrop: BASE.vintageDiary,
    interiorPreview: BASE.mehendiCourtyard,
    particleMode: 'petals',
    envelopeStyle: 'cream',
  },
  'royal-gold-wedding': {
    ...DEFAULT_STORYBOOK,
    slug: 'royal-gold-wedding',
    engine: 'old-dhaka-lane',
    headerTitleBn: 'পুরান ঢাকার গলি',
    headerTitleEn: 'Old Dhaka Lane',
    cardTint: '#EFE1CC',
    ribbonBg: '#E2CCA9',
    ribbonText: '#532A14',
    coverBackdrop: BASE.oldDhakaLane,
    interiorPreview: BASE.bengalVillage,
    particleMode: 'marigold',
    envelopeStyle: 'cream',
  },
  'romantic-modern-wedding': {
    ...DEFAULT_STORYBOOK,
    slug: 'romantic-modern-wedding',
    engine: 'blush-floral',
    headerTitleBn: 'ফুলের খাম',
    headerTitleEn: 'Fuler Kham',
    cardTint: '#EFE1E0',
    ribbonBg: '#E5CECC',
    ribbonText: '#623133',
    coverBackdrop: BASE.blushFloral,
    interiorPreview: BASE.postboxGarden,
    particleMode: 'petals',
    envelopeStyle: 'blush',
  },
  'dark-elegant-wedding': {
    ...DEFAULT_STORYBOOK,
    slug: 'dark-elegant-wedding',
    engine: 'festive-celebration',
    headerTitleBn: 'জ্যোৎস্নার রাত',
    headerTitleEn: 'Jotsnar Raat',
    cardTint: '#DDE3EC',
    ribbonBg: '#C8D1DF',
    ribbonText: '#1F2C3F',
    coverBackdrop: BASE.lanternsFinale,
    interiorPreview: BASE.royalCouple,
    particleMode: 'lanterns',
    envelopeStyle: 'obsidian',
  },
  'holud-invitation': {
    ...DEFAULT_STORYBOOK,
    slug: 'holud-invitation',
    engine: 'festive-celebration',
    headerTitleBn: 'গাঁদা ফুলের ছোঁয়া',
    headerTitleEn: 'Ganda Fuler Chhoa',
    cardTint: '#F6ECD3',
    ribbonBg: '#EDE0BA',
    ribbonText: '#6B4310',
    coverBackdrop: BASE.holudMarigold,
    interiorPreview: BASE.mehendiCourtyard,
    particleMode: 'marigold',
    accentHex: '#C88416',
    envelopeStyle: 'marigold',
  },
  'grand-reception-soiree': {
    ...DEFAULT_STORYBOOK,
    slug: 'grand-reception-soiree',
    engine: 'blush-floral',
    headerTitleBn: 'বৌভাতের আসর',
    headerTitleEn: 'Boubhat Soirée',
    cardTint: '#EFE3E6',
    ribbonBg: '#E2CFD4',
    ribbonText: '#572D39',
    coverBackdrop: BASE.blushFloral,
    interiorPreview: BASE.lanternsFinale,
    particleMode: 'lanterns',
    envelopeStyle: 'blush',
  },
  'engagement-invitation': {
    ...DEFAULT_STORYBOOK,
    slug: 'engagement-invitation',
    engine: 'papercut-garden',
    headerTitleBn: 'দুই হৃদয়ের গল্প',
    headerTitleEn: 'Dui Hridoyer Golpo',
    cardTint: '#EFE7DC',
    ribbonBg: '#E2D6C5',
    ribbonText: '#4F3A26',
    coverBackdrop: BASE.papercutGarden,
    interiorPreview: BASE.postboxGarden,
    particleMode: 'petals',
    envelopeStyle: 'cream',
  },
  'elegant-anniversary': {
    ...DEFAULT_STORYBOOK,
    slug: 'elegant-anniversary',
    engine: 'lotus-pond',
    headerTitleBn: 'পদ্মপুকুর',
    headerTitleEn: 'Lotus Pond',
    cardTint: '#DCECE8',
    ribbonBg: '#C4DDD7',
    ribbonText: '#19453F',
    coverBackdrop: BASE.lotusPond,
    interiorPreview: BASE.lanternsFinale,
    particleMode: 'fireflies',
    envelopeStyle: 'emerald',
  },
  'birthday-celebration': {
    ...DEFAULT_STORYBOOK,
    slug: 'birthday-celebration',
    engine: 'festive-celebration',
    headerTitleBn: 'আনন্দের দিন',
    headerTitleEn: 'Anonder Din',
    cardTint: '#F4E8DE',
    ribbonBg: '#E8D5C5',
    ribbonText: '#5C3828',
    coverBackdrop: BASE.lanternsFinale,
    interiorPreview: BASE.postboxGarden,
    particleMode: 'lanterns',
    envelopeStyle: 'blush',
  },
  'botanical-baby-shower': {
    ...DEFAULT_STORYBOOK,
    slug: 'botanical-baby-shower',
    engine: 'lotus-pond',
    headerTitleBn: 'পদ্মপুকুর · স্বাগত',
    headerTitleEn: 'Lotus Pond Baby',
    cardTint: '#DEECE6',
    ribbonBg: '#C6DFD4',
    ribbonText: '#1D4738',
    coverBackdrop: BASE.lotusPond,
    interiorPreview: BASE.bengalVillage,
    particleMode: 'petals',
    envelopeStyle: 'emerald',
  },
  'academic-honours-graduation': {
    ...DEFAULT_STORYBOOK,
    slug: 'academic-honours-graduation',
    engine: 'vintage-diary',
    headerTitleBn: 'সাফল্যের গল্প',
    headerTitleEn: 'Shafollyer Golpo',
    cardTint: '#DEE3EC',
    ribbonBg: '#CCD4E2',
    ribbonText: '#232F47',
    coverBackdrop: BASE.vintageDiary,
    interiorPreview: BASE.lanternsFinale,
    particleMode: 'fireflies',
    envelopeStyle: 'obsidian',
  },
  'corporate-invitation': {
    ...DEFAULT_STORYBOOK,
    slug: 'corporate-invitation',
    engine: 'vintage-diary',
    headerTitleBn: 'মর্যাদার আমন্ত্রণ',
    headerTitleEn: 'Executive Gala',
    cardTint: '#E3E5E8',
    ribbonBg: '#D2D6DC',
    ribbonText: '#242B35',
    coverBackdrop: BASE.vintageDiary,
    interiorPreview: BASE.royalCouple,
    particleMode: 'fireflies',
    envelopeStyle: 'obsidian',
  },
  'minimal-general-invitation': {
    ...DEFAULT_STORYBOOK,
    slug: 'minimal-general-invitation',
    headerTitleBn: 'প্রীতি ও মিলনমেলা',
    headerTitleEn: 'Preeti O Milonmela',
    cardTint: '#ECE6DC',
    ribbonBg: '#DDD4C6',
    ribbonText: '#43382A',
    coverBackdrop: BASE.bengalVillage,
    interiorPreview: BASE.postboxGarden,
    particleMode: 'petals',
    envelopeStyle: 'cream',
  },
};

export function getStorybookTheme(slug?: string | null, category?: string | null): StorybookThemeConfig {
  if (slug && THEME_MAP[slug]) return THEME_MAP[slug];
  if (category) {
    const match = Object.values(THEME_MAP).find((t) =>
      category.toLowerCase().includes('holud')
        ? t.slug === 'holud-invitation'
        : category.toLowerCase().includes('birth')
          ? t.slug === 'birthday-celebration'
          : category.toLowerCase().includes('anniv')
            ? t.slug === 'elegant-anniversary'
            : false
    );
    if (match) return match;
  }
  return DEFAULT_STORYBOOK;
}
