import type {
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  ThumbnailStyle,
} from '../../types/domain.js';

export interface TemplateSeedItem {
  slug: string;
  name: string;
  nameBn: string;
  category: string;
  tags: string[];
  description: string;
  descriptionBn: string;
  supportedLanguages: LanguageMode[];
  isFeatured: boolean;
  sortOrder: number;
  thumbnailStyle: ThumbnailStyle;
  defaultContent: InvitationContent;
  defaultDesign: InvitationDesign;
}

function makeContent(
  en: Partial<InvitationContent['en']>,
  bn: Partial<InvitationContent['bn']>,
  schedule: InvitationContent['schedule']
): InvitationContent {
  return {
    en: {
      eyebrow: en.eyebrow ?? 'Cordially Invited',
      eventTitle: en.eventTitle ?? 'Celebration',
      subtitle: en.subtitle ?? 'Together with our loved ones',
      coupleNames: en.coupleNames ?? 'Aarav & Meera',
      hostNames: en.hostNames ?? 'Hosted with love by our families',
      message:
        en.message ??
        'With grateful hearts, we warmly invite you to share in an evening of joy, blessings, and cherished memories.',
      description: en.description ?? 'Join us as we celebrate this meaningful milestone together.',
      dateLabel: en.dateLabel ?? 'Friday, 18 December 2026',
      timeLabel: en.timeLabel ?? '6:30 PM Onwards',
      venueName: en.venueName ?? 'The Ivory Pavilion, Gulshan',
      venueAddress: en.venueAddress ?? 'House 14, Road 71, Gulshan-2, Dhaka',
      contactInfo: en.contactInfo ?? '+880 1700-000000',
      rsvpHeading: en.rsvpHeading ?? 'Kindly Respond',
      rsvpNote: en.rsvpNote ?? 'Please confirm your gracious presence before 5 December.',
      footerNote: en.footerNote ?? 'Your presence is our greatest blessing.',
    },
    bn: {
      eyebrow: bn.eyebrow ?? 'সাদর আমন্ত্রণ',
      eventTitle: bn.eventTitle ?? 'আনন্দ অনুষ্ঠান',
      subtitle: bn.subtitle ?? 'পরিবার ও প্রিয়জনদের সাথে',
      coupleNames: bn.coupleNames ?? 'আরাব ও মীরা',
      hostNames: bn.hostNames ?? 'সপরিবারে আন্তরিক আমন্ত্রণ রইল',
      message:
        bn.message ??
        'পরম করুণাময়ের অশেষ কৃপায় আমাদের এই আনন্দঘন মুহূর্তে আপনার সপরিবার উপস্থিতি ও দোয়া একান্তভাবে কাম্য।',
      description: bn.description ?? 'ভালোবাসা, সুর আর স্মৃতির এই সন্ধ্যায় আপনাকে স্বাগতম।',
      dateLabel: bn.dateLabel ?? 'শুক্রবার, ১৮ ডিসেম্বর ২০২৬',
      timeLabel: bn.timeLabel ?? 'সন্ধ্যা ৬:৩০ ঘটিকা হইতে',
      venueName: bn.venueName ?? 'দ্য আইভরি প্যাভিলিয়ন, গুলশান',
      venueAddress: bn.venueAddress ?? 'বাড়ি ১৪, রোড ৭১, গুলশান-২, ঢাকা',
      contactInfo: bn.contactInfo ?? '+৮৮০ ১৭০০-০০০০০০',
      rsvpHeading: bn.rsvpHeading ?? 'উপস্থিতি নিশ্চিত করুন',
      rsvpNote: bn.rsvpNote ?? 'অনুগ্রহ করে ৫ ডিসেম্বরের মধ্যে আপনার উপস্থিতি জানান।',
      footerNote: bn.footerNote ?? 'আপনার উপস্থিতিই আমাদের সবচেয়ে বড় উপহার।',
    },
    googleMapsUrl: 'https://maps.google.com/?q=Gulshan+2+Dhaka',
    contactPhone: '+880 1700-000000',
    contactEmail: 'rsvp@nimonton.studio',
    schedule,
    customSections: [
      {
        id: 'dress-code',
        headingEn: 'Attire Suggestion',
        headingBn: 'পোশাকের অনুরোধ',
        bodyEn: 'Formal traditional or soft ivory, champagne, and pastel tones.',
        bodyBn: 'ঐতিহ্যবাহী অথবা হালকা আইভরি, শ্যাম্পেইন ও প্যাস্টেল রঙের পোশাক।',
      },
    ],
  };
}

function makeDesign(opts: {
  layoutVariant: string;
  motif: string;
  envelopeStyle: InvitationDesign['envelopeStyle'];
  palette: InvitationDesign['palette'];
  headingFontEn?: string;
  bodyFontEn?: string;
  headingFontBn?: string;
  bodyFontBn?: string;
  alignment?: 'center' | 'left';
}): InvitationDesign {
  return {
    layoutVariant: opts.layoutVariant,
    motif: opts.motif,
    envelopeStyle: opts.envelopeStyle,
    palette: opts.palette,
    typography: {
      headingFontEn: opts.headingFontEn ?? 'Cormorant Garamond',
      bodyFontEn: opts.bodyFontEn ?? 'Plus Jakarta Sans',
      headingFontBn: opts.headingFontBn ?? 'Noto Serif Bengali',
      bodyFontBn: opts.bodyFontBn ?? 'Noto Sans Bengali',
      scale: 1,
    },
    alignment: opts.alignment ?? 'center',
    showEnvelope: true,
    showCountdown: true,
    showSchedule: true,
    showGallery: true,
    showMap: true,
    showRsvp: true,
    showDecorativeMotifs: true,
    coverFocalPoint: { x: 50, y: 50, zoom: 1 },
  };
}

const WEDDING_SCHEDULE = [
  {
    id: 's1',
    timeEn: '6:30 PM',
    timeBn: 'সন্ধ্যা ৬:৩০',
    titleEn: 'Guest Welcome & Floral Mocktails',
    titleBn: 'অতিথি বরণ ও অভ্যর্থনা',
    venueEn: 'Garden Courtyard',
    venueBn: 'গার্ডেন কোর্টইয়ার্ড',
  },
  {
    id: 's2',
    timeEn: '8:00 PM',
    timeBn: 'রাত ৮:০০',
    titleEn: 'Ceremony & Blessings',
    titleBn: 'মূল অনুষ্ঠান ও দোয়া',
    venueEn: 'Grand Conservatory',
    venueBn: 'গ্র্যান্ড কনজারভেটরি',
  },
  {
    id: 's3',
    timeEn: '9:00 PM',
    timeBn: 'রাত ৯:০০',
    titleEn: 'Candlelight Wedding Dinner',
    titleBn: 'নৈশভোজ ও আড্ডা',
    venueEn: 'Ivory Ballroom',
    venueBn: 'আইভরি বলরুম',
  },
];

export const TEMPLATE_SEEDS: TemplateSeedItem[] = [
  {
    slug: 'luxury-floral-wedding',
    name: 'Luxury Floral Wedding',
    nameBn: 'পুষ্পশোভিত বিবাহপত্র',
    category: 'Wedding',
    tags: ['floral', 'ivory', 'botanical', 'luxury', 'wedding'],
    description: 'Soft ivory cotton paper aesthetic framed by delicate botanical linework and champagne typography.',
    descriptionBn: 'নরম আইভরি কাগজের আবহ, সূক্ষ্ম ফুলের নকশা ও শ্যাম্পেইন সোনালি অক্ষরের বিলাসবহুল বিবাহপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: true,
    sortOrder: 1,
    thumbnailStyle: {
      background: '#FAF5EE',
      surface: '#FFFDF9',
      accent: '#C5A059',
      text: '#2B241E',
      motif: 'botanical',
      layoutVariant: 'floral-arch',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Together with their families',
        eventTitle: 'Wedding Celebration',
        coupleNames: 'Arbin & Sumaiya',
        venueName: 'The Botanical Glasshouse',
      },
      {
        eyebrow: 'উভয় পরিবারের পক্ষ থেকে',
        eventTitle: 'শুভ বিবাহ অনুষ্ঠান',
        coupleNames: 'আরবিন ও সুমাইয়া',
        venueName: 'দ্য বোটানিক্যাল গ্লাসহাউস',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'floral-arch',
      motif: 'botanical',
      envelopeStyle: 'ivory',
      palette: {
        background: '#FAF5EE',
        surface: '#FFFDF9',
        text: '#2B241E',
        muted: '#6E6256',
        accent: '#C5A059',
        secondary: '#C88D88',
        border: '#E6DAC6',
      },
    }),
  },
  {
    slug: 'traditional-bengali-wedding',
    name: 'Traditional Bengali Wedding',
    nameBn: 'ঐতিহ্যবাহী বাঙালি বিয়ে',
    category: 'Wedding',
    tags: ['bengali', 'alpona', 'crimson', 'traditional', 'biye'],
    description: 'Deep sindoor maroon velvet paired with heirloom gold alpona lotus motifs and rich Bengali serif typography.',
    descriptionBn: 'গভীর সিঁদুর মেরুন ও সোনালি আলপনা নকশায় সাজানো ঐতিহ্যবাহী বাঙালি বিবাহ আমন্ত্রণপত্র।',
    supportedLanguages: ['bn', 'bilingual', 'en'],
    isFeatured: true,
    sortOrder: 2,
    thumbnailStyle: {
      background: '#4A181B',
      surface: '#5B2024',
      accent: '#DFBA73',
      text: '#FCF5E8',
      motif: 'alpona',
      layoutVariant: 'heritage-frame',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'With Blessings of the Almighty',
        eventTitle: 'Shubho Bibaho',
        coupleNames: 'Rafi & Nabila',
        hostNames: 'Mr. & Mrs. Rahman warmly invite your family',
      },
      {
        eyebrow: 'বিসমিল্লাহির রাহমানির রাহিম · শুভ পরিণয়',
        eventTitle: 'শুভ বিবাহ',
        coupleNames: 'রাফি ও নাবিলা',
        hostNames: 'জনাব ও বেগম রহমান সপরিবারে আপনাকে আমন্ত্রণ জানাচ্ছেন',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'heritage-frame',
      motif: 'alpona',
      envelopeStyle: 'crimson',
      palette: {
        background: '#4A181B',
        surface: '#5C2226',
        text: '#FCF5E8',
        muted: '#E4D2BA',
        accent: '#DFBA73',
        secondary: '#C97B63',
        border: '#8E5F47',
      },
    }),
  },
  {
    slug: 'minimalist-wedding',
    name: 'Minimalist Wedding',
    nameBn: 'আধুনিক মিনিমাল বিবাহ',
    category: 'Wedding',
    tags: ['minimalist', 'clean', 'editorial', 'modern'],
    description: 'Architectural whitespace, razor-sharp hairlines, and timeless serif poise inspired by Parisian galleries.',
    descriptionBn: 'পরিচ্ছন্ন শূন্যস্থান, সূক্ষ্ম রেখা ও পরিশীলিত টাইপোগ্রাফির আধুনিক মিনিমাল বিবাহপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: true,
    sortOrder: 3,
    thumbnailStyle: {
      background: '#F7F5F0',
      surface: '#FFFFFF',
      accent: '#2B2825',
      text: '#1B1A18',
      motif: 'minimal-line',
      layoutVariant: 'editorial-minimal',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Save the Date',
        eventTitle: 'The Wedding',
        coupleNames: 'Zayn & Maya',
        message: 'We are getting married. Please join us for an intimate evening of dinner, laughter, and dancing.',
      },
      {
        eyebrow: 'দিনটি মনে রাখুন',
        eventTitle: 'শুভ বিবাহ',
        coupleNames: 'জায়ান ও মায়া',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'editorial-minimal',
      motif: 'minimal-line',
      envelopeStyle: 'ivory',
      palette: {
        background: '#F7F5F0',
        surface: '#FFFFFF',
        text: '#1B1A18',
        muted: '#66615A',
        accent: '#2B2825',
        secondary: '#9E9384',
        border: '#DDD7CC',
      },
      headingFontEn: 'Playfair Display',
    }),
  },
  {
    slug: 'royal-gold-wedding',
    name: 'Royal Gold Wedding',
    nameBn: 'রাজকীয় স্বর্ণালি বিবাহ',
    category: 'Wedding',
    tags: ['royal', 'gold', 'mughal', 'arch', 'luxury'],
    description: 'Opulent Mughal arch framing with antique burnished gold ornaments over warm parchment cream.',
    descriptionBn: 'মোগল খিলান ও সোনালি কারুকাজে সজ্জিত রাজকীয় বিবাহ আমন্ত্রণপত্র।',
    supportedLanguages: ['bilingual', 'en', 'bn'],
    isFeatured: true,
    sortOrder: 4,
    thumbnailStyle: {
      background: '#F4ECE0',
      surface: '#FDF9F2',
      accent: '#A9833D',
      text: '#292116',
      motif: 'mughal-arch',
      layoutVariant: 'royal-arch',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'By the Grace of Allah',
        eventTitle: 'Royal Wedding Ceremony',
        coupleNames: 'Farhan & Tahmina',
      },
      {
        eyebrow: 'পরম করুণাময়ের নামে',
        eventTitle: 'রাজকীয় বিবাহ উৎসব',
        coupleNames: 'ফারহান ও তাহমিনা',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'royal-arch',
      motif: 'mughal-arch',
      envelopeStyle: 'gold',
      palette: {
        background: '#F4ECE0',
        surface: '#FDF9F2',
        text: '#292116',
        muted: '#6B5C45',
        accent: '#A9833D',
        secondary: '#7B5B2A',
        border: '#DAC6A0',
      },
    }),
  },
  {
    slug: 'romantic-modern-wedding',
    name: 'Romantic Modern Wedding',
    nameBn: 'রোমান্টিক আধুনিক বিবাহ',
    category: 'Wedding',
    tags: ['romantic', 'rose', 'blush', 'modern'],
    description: 'Muted blush rose accents, poetic spacing, and contemporary serif typography for soft modern romance.',
    descriptionBn: 'কোমল গোলাপি-ব্লাশ ও আধুনিক সেরিফ অক্ষরে রচিত রোমান্টিক বিবাহ আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 5,
    thumbnailStyle: {
      background: '#FBF3F1',
      surface: '#FFFCFB',
      accent: '#B5726D',
      text: '#362625',
      motif: 'rings',
      layoutVariant: 'romantic-split',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'A Celebration of Love',
        eventTitle: 'Our Forever Begins',
        coupleNames: 'Imran & Anika',
      },
      {
        eyebrow: 'ভালোবাসার উদযাপন',
        eventTitle: 'আমাদের নতুন পথচলা',
        coupleNames: 'ইমরান ও আনিকা',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'romantic-split',
      motif: 'rings',
      envelopeStyle: 'blush',
      palette: {
        background: '#FBF3F1',
        surface: '#FFFCFB',
        text: '#362625',
        muted: '#7B5F5D',
        accent: '#B5726D',
        secondary: '#C9A27E',
        border: '#E9D5D2',
      },
    }),
  },
  {
    slug: 'dark-elegant-wedding',
    name: 'Dark Elegant Wedding',
    nameBn: 'রাতের রাজকীয় আমন্ত্রণ',
    category: 'Wedding',
    tags: ['dark', 'evening', 'obsidian', 'gold', 'black-tie'],
    description: 'Velvet obsidian canvas lit with gilded hairline borders and dramatic champagne serif typography.',
    descriptionBn: 'মখমলের মতো কালো পটভূমিতে সোনালি রেখা ও শ্যাম্পেইন আলোয় সান্ধ্য বিবাহপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: true,
    sortOrder: 6,
    thumbnailStyle: {
      background: '#161513',
      surface: '#211F1C',
      accent: '#D4B06A',
      text: '#F7F1E5',
      motif: 'starry',
      layoutVariant: 'nocturne',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'An Evening of Candlelight',
        eventTitle: 'Black-Tie Wedding',
        coupleNames: 'Arman & Samira',
      },
      {
        eyebrow: 'মোমবাতির আলোকোজ্জ্বল সন্ধ্যায়',
        eventTitle: 'অভিজাত সান্ধ্য বিবাহ',
        coupleNames: 'আরমান ও সামিরা',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'nocturne',
      motif: 'starry',
      envelopeStyle: 'obsidian',
      palette: {
        background: '#161513',
        surface: '#211F1C',
        text: '#F7F1E5',
        muted: '#C7BDAE',
        accent: '#D4B06A',
        secondary: '#9E8558',
        border: '#4A4032',
      },
    }),
  },
  {
    slug: 'birthday-celebration',
    name: 'Birthday Celebration',
    nameBn: 'জন্মদিনের আনন্দ আমন্ত্রণ',
    category: 'Birthday',
    tags: ['birthday', 'celebration', 'festive', 'modern'],
    description: 'Warm joyous editorial invitation with playful celestial sparks and refined golden framing.',
    descriptionBn: 'উৎসবমুখর সোনালি নক্ষত্র ও উষ্ণ রঙে সাজানো মার্জিত জন্মদিনের আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 7,
    thumbnailStyle: {
      background: '#FBF4EC',
      surface: '#FFFDF9',
      accent: '#B86E58',
      text: '#2E231D',
      motif: 'starry',
      layoutVariant: 'celebration-card',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Cheers to Another Year',
        eventTitle: 'Birthday Soirée',
        coupleNames: 'Celebrating Nadia',
        message: 'Join us for cake, music, and wonderful company as we toast to a radiant new year of life.',
      },
      {
        eyebrow: 'নতুন বছরের শুভ সূচনা',
        eventTitle: 'জন্মদিনের অনুষ্ঠান',
        coupleNames: 'নাদিয়ার জন্মদিন',
      },
      [
        {
          id: 'b1',
          timeEn: '6:00 PM',
          timeBn: 'সন্ধ্যা ৬:০০',
          titleEn: 'Welcome Drinks & Photos',
          titleBn: 'আড্ডা ও ফটোসেশন',
        },
        {
          id: 'b2',
          timeEn: '7:30 PM',
          timeBn: 'সন্ধ্যা ৭:৩০',
          titleEn: 'Cake Cutting & Toast',
          titleBn: 'কেক কাটা ও শুভেচ্ছা বিনিময়',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'celebration-card',
      motif: 'starry',
      envelopeStyle: 'blush',
      palette: {
        background: '#FBF4EC',
        surface: '#FFFDF9',
        text: '#2E231D',
        muted: '#735F52',
        accent: '#B86E58',
        secondary: '#C5A059',
        border: '#E8D5C5',
      },
      headingFontEn: 'Playfair Display',
    }),
  },
  {
    slug: 'elegant-anniversary',
    name: 'Elegant Anniversary',
    nameBn: 'বিবাহবার্ষিকী আমন্ত্রণ',
    category: 'Anniversary',
    tags: ['anniversary', 'milestone', 'silver', 'gold', 'emerald'],
    description: 'Deep botanical emerald paper with champagne gold details to celebrate enduring years together.',
    descriptionBn: 'গাঢ় পান্না সবুজ ও শ্যাম্পেইন সোনালি আভায় দীর্ঘ ভালোবাসার বছর উদযাপনের আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 8,
    thumbnailStyle: {
      background: '#1E332B',
      surface: '#263F35',
      accent: '#D6B676',
      text: '#F6F1E6',
      motif: 'rings',
      layoutVariant: 'heritage-frame',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Twenty-Five Beautiful Years',
        eventTitle: 'Silver Anniversary Dinner',
        coupleNames: 'Kamrul & Farida',
      },
      {
        eyebrow: 'পঁচিশ বছরের ভালোবাসার পথচলা',
        eventTitle: 'রজতজয়ন্তী বিবাহবার্ষিকী',
        coupleNames: 'কামরুল ও ফরিদা',
      },
      WEDDING_SCHEDULE.slice(0, 2)
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'heritage-frame',
      motif: 'rings',
      envelopeStyle: 'emerald',
      palette: {
        background: '#1E332B',
        surface: '#263F35',
        text: '#F6F1E6',
        muted: '#CBD5CE',
        accent: '#D6B676',
        secondary: '#8CA397',
        border: '#486357',
      },
    }),
  },
  {
    slug: 'engagement-invitation',
    name: 'Engagement Invitation',
    nameBn: 'শুভ বাগদান আমন্ত্রণ',
    category: 'Engagement',
    tags: ['engagement', 'ring', 'champagne', 'modern'],
    description: 'Refined champagne-cream stationery highlighted by intertwined rings and delicate serif symmetry.',
    descriptionBn: 'আংটির সূক্ষ্ম নকশা ও শ্যাম্পেইন সোনালি রঙে সাজানো শুভ বাগদানের আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 9,
    thumbnailStyle: {
      background: '#F8F4EC',
      surface: '#FFFFFF',
      accent: '#B7934F',
      text: '#24211D',
      motif: 'rings',
      layoutVariant: 'floral-arch',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Two Hearts, One Promise',
        eventTitle: 'Engagement Ceremony',
        coupleNames: 'Tanvir & Maliha',
      },
      {
        eyebrow: 'দুই হৃদয়, এক অঙ্গীকার',
        eventTitle: 'শুভ বাগদান অনুষ্ঠান',
        coupleNames: 'তানভীর ও মালিহা',
      },
      [
        {
          id: 'e1',
          timeEn: '6:00 PM',
          timeBn: 'সন্ধ্যা ৬:০০',
          titleEn: 'Ring Exchange & Blessings',
          titleBn: 'আংটি বদল ও দোয়া',
        },
        {
          id: 'e2',
          timeEn: '7:30 PM',
          timeBn: 'সন্ধ্যা ৭:৩০',
          titleEn: 'Family Dinner & Music',
          titleBn: 'পারিবারিক নৈশভোজ ও গান',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'floral-arch',
      motif: 'rings',
      envelopeStyle: 'gold',
      palette: {
        background: '#F8F4EC',
        surface: '#FFFFFF',
        text: '#24211D',
        muted: '#6B6257',
        accent: '#B7934F',
        secondary: '#C88D88',
        border: '#E4D8C4',
      },
    }),
  },
  {
    slug: 'holud-invitation',
    name: 'Holud Invitation',
    nameBn: 'শুভ গায়ে হলুদ',
    category: 'Holud',
    tags: ['holud', 'marigold', 'turmeric', 'bengali', 'festive'],
    description: 'Sun-drenched marigold yellow and warm terracotta accents celebrating music, henna, and Bengali tradition.',
    descriptionBn: 'গাঁদা ফুলের সোনালি হলুদ ও উৎসবমুখর আলপনায় সাজানো প্রাণবন্ত গায়ে হলুদের আমন্ত্রণপত্র।',
    supportedLanguages: ['bn', 'bilingual', 'en'],
    isFeatured: true,
    sortOrder: 10,
    thumbnailStyle: {
      background: '#FFF6DC',
      surface: '#FFFCF2',
      accent: '#C47D12',
      text: '#472B08',
      motif: 'marigold',
      layoutVariant: 'holud-festive',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Music · Marigold · Joy',
        eventTitle: 'Gaye Holud Evening',
        coupleNames: 'Sami & Tasnim',
        message: 'Put on your brightest yellow, bring your finest songs, and join us under the marigold lights.',
      },
      {
        eyebrow: 'হলুদ ছোঁয়া · গাঁদা ফুল · আনন্দগান',
        eventTitle: 'শুভ গায়ে হলুদ',
        coupleNames: 'সামি ও তাসনিম',
        message: 'হলুদ শাড়ি ও পাঞ্জাবিতে সেজে আসুন আমাদের গানের ও আনন্দের এই উজ্জ্বল সন্ধ্যায়।',
      },
      [
        {
          id: 'h1',
          timeEn: '4:30 PM',
          timeBn: 'বিকাল ৪:৩০',
          titleEn: 'Holud & Henna Rituals',
          titleBn: 'হলুদ ছোঁয়া ও মেহেদি সন্ধ্যা',
        },
        {
          id: 'h2',
          timeEn: '7:00 PM',
          timeBn: 'সন্ধ্যা ৭:০০',
          titleEn: 'Dance, Folksongs & Feast',
          titleBn: 'নাচ, গান ও ভোজ উৎসব',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'holud-festive',
      motif: 'marigold',
      envelopeStyle: 'marigold',
      palette: {
        background: '#FFF6DC',
        surface: '#FFFCF2',
        text: '#472B08',
        muted: '#7B541B',
        accent: '#C47D12',
        secondary: '#B84B2A',
        border: '#EED28E',
      },
      headingFontBn: 'Hind Siliguri',
      bodyFontBn: 'Hind Siliguri',
    }),
  },
  {
    slug: 'corporate-invitation',
    name: 'Corporate Invitation',
    nameBn: 'কর্পোরেট অনুষ্ঠান আমন্ত্রণ',
    category: 'Corporate',
    tags: ['corporate', 'gala', 'summit', 'executive', 'formal'],
    description: 'Clean executive layout in warm slate and brushed brass, tailored for annual galas, launches, and summits.',
    descriptionBn: 'সংক্ষিপ্ত, আধুনিক ও অভিজাত শৈলীতে কর্পোরেট গালা ও সম্মেলনের আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bilingual', 'bn'],
    isFeatured: false,
    sortOrder: 11,
    thumbnailStyle: {
      background: '#1E242B',
      surface: '#28303A',
      accent: '#C9A86B',
      text: '#F4F3EF',
      motif: 'geometric',
      layoutVariant: 'executive',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'You Are Cordially Invited',
        eventTitle: 'Annual Leadership Gala 2026',
        coupleNames: 'Nimonton Partners',
        hostNames: 'Hosted by the Executive Board',
      },
      {
        eyebrow: 'আনুষ্ঠানিক আমন্ত্রণ',
        eventTitle: 'বার্ষিক লিডারশিপ গালা ২০২৬',
        coupleNames: 'নিমন্ত্রণ পার্টনার্স',
      },
      [
        {
          id: 'c1',
          timeEn: '6:00 PM',
          timeBn: 'সন্ধ্যা ৬:০০',
          titleEn: 'Registration & Networking',
          titleBn: 'নিবন্ধন ও পরিচিতি পর্ব',
        },
        {
          id: 'c2',
          timeEn: '7:30 PM',
          timeBn: 'সন্ধ্যা ৭:৩০',
          titleEn: 'Keynote Address & Dinner',
          titleBn: 'মূল বক্তব্য ও নৈশভোজ',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'executive',
      motif: 'geometric',
      envelopeStyle: 'slate',
      palette: {
        background: '#1E242B',
        surface: '#28303A',
        text: '#F4F3EF',
        muted: '#C0C7CE',
        accent: '#C9A86B',
        secondary: '#7B8A99',
        border: '#404A56',
      },
      headingFontEn: 'Plus Jakarta Sans',
      alignment: 'left',
    }),
  },
  {
    slug: 'minimal-general-invitation',
    name: 'Minimal General Invitation',
    nameBn: 'মার্জিত সাধারণ আমন্ত্রণ',
    category: 'General Events',
    tags: ['general', 'minimal', 'dinner', 'housewarming', 'gathering'],
    description: 'Versatile warm linen stationery suited for intimate dinners, housewarmings, recitals, and family gatherings.',
    descriptionBn: 'পারিবারিক আড্ডা, গৃহপ্রবেশ বা যেকোনো বিশেষ আয়োজনের জন্য স্নিগ্ধ মিনিমাল আমন্ত্রণপত্র।',
    supportedLanguages: ['bilingual', 'en', 'bn'],
    isFeatured: false,
    sortOrder: 12,
    thumbnailStyle: {
      background: '#F4F0E8',
      surface: '#FFFDF9',
      accent: '#7D6846',
      text: '#23201B',
      motif: 'minimal-line',
      layoutVariant: 'editorial-minimal',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Warmly Welcoming You',
        eventTitle: 'An Intimate Gathering',
        coupleNames: 'The Chowdhury Home',
      },
      {
        eyebrow: 'আন্তরিক শুভেচ্ছা সহ',
        eventTitle: 'প্রীতি ও মিলনমেলা',
        coupleNames: 'চৌধুরী পরিবার',
      },
      [
        {
          id: 'g1',
          timeEn: '6:00 PM',
          timeBn: 'সন্ধ্যা ৬:০০',
          titleEn: 'Evening Tea & Conversations',
          titleBn: 'সন্ধ্যার আড্ডা ও আপ্যায়ন',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'editorial-minimal',
      motif: 'minimal-line',
      envelopeStyle: 'ivory',
      palette: {
        background: '#F4F0E8',
        surface: '#FFFDF9',
        text: '#23201B',
        muted: '#696054',
        accent: '#7D6846',
        secondary: '#A5947B',
        border: '#DDD3C3',
      },
    }),
  },
  {
    slug: 'grand-reception-soiree',
    name: 'Grand Reception Soirée',
    nameBn: 'বৌভাত ও রিসেপশন',
    category: 'Reception',
    tags: ['reception', 'boubhat', 'evening', 'champagne'],
    description: 'Poised champagne and muted plum editorial layout tailored for Walima, Boubhat, and grand receptions.',
    descriptionBn: 'ওয়ালিমা, বৌভাত ও জমকালো সংবর্ধনা সন্ধ্যার জন্য অভিজাত শ্যাম্পেইন ও প্লাম আমন্ত্রণপত্র।',
    supportedLanguages: ['bilingual', 'bn', 'en'],
    isFeatured: false,
    sortOrder: 13,
    thumbnailStyle: {
      background: '#F9F3F4',
      surface: '#FFFFFF',
      accent: '#7D4F5E',
      text: '#2A1D22',
      motif: 'botanical',
      layoutVariant: 'royal-arch',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Wedding Reception · Walima',
        eventTitle: 'Reception Soirée',
        coupleNames: 'Nabil & Farah',
      },
      {
        eyebrow: 'শুভ ওয়ালিমা · বৌভাত',
        eventTitle: 'সংবর্ধনা অনুষ্ঠান',
        coupleNames: 'নাবিল ও ফারাহ',
      },
      WEDDING_SCHEDULE
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'royal-arch',
      motif: 'botanical',
      envelopeStyle: 'blush',
      palette: {
        background: '#F9F3F4',
        surface: '#FFFFFF',
        text: '#2A1D22',
        muted: '#6F5861',
        accent: '#7D4F5E',
        secondary: '#C5A059',
        border: '#E5D3D9',
      },
    }),
  },
  {
    slug: 'botanical-baby-shower',
    name: 'Botanical Baby Shower',
    nameBn: 'নবাগত স্বাগত অনুষ্ঠান',
    category: 'Baby Shower',
    tags: ['baby shower', 'sage', 'soft', 'family', 'pastel'],
    description: 'Gentle eucalyptus sage and cream linen card celebrating the joyful arrival of a little one.',
    descriptionBn: 'নরম সেজ সবুজ ও ক্রিম কাগজে নবাগত অতিথিকে স্বাগত জানানোর স্নিগ্ধ আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 14,
    thumbnailStyle: {
      background: '#F0F4F0',
      surface: '#FCFDFC',
      accent: '#638068',
      text: '#222E24',
      motif: 'botanical',
      layoutVariant: 'celebration-card',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'A Little Miracle Is On The Way',
        eventTitle: 'Baby Shower',
        coupleNames: 'Honoring Ayesha',
      },
      {
        eyebrow: 'ছোট্ট নতুন অতিথির আগমনী',
        eventTitle: 'বেবি শাওয়ার অনুষ্ঠান',
        coupleNames: 'আয়েশার সম্মানে',
      },
      [
        {
          id: 'bs1',
          timeEn: '4:00 PM',
          timeBn: 'বিকাল ৪:০০',
          titleEn: 'Afternoon Tea & Games',
          titleBn: 'বিকেলের আপ্যায়ন ও আনন্দ আয়োজন',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'celebration-card',
      motif: 'botanical',
      envelopeStyle: 'emerald',
      palette: {
        background: '#F0F4F0',
        surface: '#FCFDFC',
        text: '#222E24',
        muted: '#5D6E60',
        accent: '#638068',
        secondary: '#C5A059',
        border: '#D3DED4',
      },
    }),
  },
  {
    slug: 'academic-honours-graduation',
    name: 'Academic Honours Graduation',
    nameBn: 'সমাবর্তন উদযাপন আমন্ত্রণ',
    category: 'Graduation',
    tags: ['graduation', 'academic', 'navy', 'gold', 'celebration'],
    description: 'Prestigious midnight navy and antique brass crest celebrating academic achievement and new horizons.',
    descriptionBn: 'মধ্যরাতের নীল ও পিতল সোনালি আবহে সমাবর্তন ও সাফল্য উদযাপনের আমন্ত্রণপত্র।',
    supportedLanguages: ['en', 'bn', 'bilingual'],
    isFeatured: false,
    sortOrder: 15,
    thumbnailStyle: {
      background: '#1B2234',
      surface: '#242D44',
      accent: '#D4B06A',
      text: '#F6F2E9',
      motif: 'geometric',
      layoutVariant: 'executive',
    },
    defaultContent: makeContent(
      {
        eyebrow: 'Class of 2026',
        eventTitle: 'Graduation Celebration',
        coupleNames: 'Arifuzzaman · B.Sc. Honours',
        message: 'Thank you for walking beside me through every late night and milestone. Come celebrate this next chapter!',
      },
      {
        eyebrow: 'ব্যাচ ২০২৬ · সাফল্যের উদযাপন',
        eventTitle: 'সমাবর্তন অনুষ্ঠান',
        coupleNames: 'আরিফুজ্জামান',
      },
      [
        {
          id: 'gr1',
          timeEn: '6:30 PM',
          timeBn: 'সন্ধ্যা ৬:৩০',
          titleEn: 'Toasts & Family Dinner',
          titleBn: 'শুভেচ্ছা বিনিময় ও নৈশভোজ',
        },
      ]
    ),
    defaultDesign: makeDesign({
      layoutVariant: 'executive',
      motif: 'geometric',
      envelopeStyle: 'slate',
      palette: {
        background: '#1B2234',
        surface: '#242D44',
        text: '#F6F2E9',
        muted: '#C2C8D6',
        accent: '#D4B06A',
        secondary: '#7B88A8',
        border: '#3C4763',
      },
    }),
  },
];
