import type { InvitationDesign, TemplateItem } from '@/types';

const BASE_DESIGN: InvitationDesign = {
  layoutVariant: 'classic',
  motif: 'botanical',
  cultureTheme: 'muslim',
  envelopeStyle: 'ivory',
  palette: {
    background: '#FAF5E9',
    surface: '#FFFDF8',
    text: '#2B241E',
    muted: '#6E6051',
    accent: '#C5A059',
    secondary: '#7E292E',
    border: '#E5D7C0',
  },
  typography: {
    headingFontEn: 'Cormorant Garamond',
    bodyFontEn: 'Plus Jakarta Sans',
    headingFontBn: 'Noto Serif Bengali',
    bodyFontBn: 'Noto Sans Bengali',
    scale: 1,
  },
  alignment: 'center',
  showEnvelope: true,
  showCountdown: true,
  showSchedule: true,
  showGallery: true,
  showMap: true,
  showRsvp: true,
  showDecorativeMotifs: true,
  coverFocalPoint: { x: 50, y: 50, zoom: 1 },
};

function makeFallback(
  slug: string,
  name: string,
  nameBn: string,
  category: string,
  description: string,
  descriptionBn: string,
  eventTitleEn: string,
  eventTitleBn: string
): TemplateItem {
  const now = new Date().toISOString();
  return {
    id: `fallback-${slug}`,
    slug,
    name,
    nameBn,
    category,
    tags: [category.toLowerCase(), '3d-animated', 'bilingual'],
    description,
    descriptionBn,
    supportedLanguages: ['bn', 'en', 'bilingual'],
    isFavorite: slug === 'luxury-floral-wedding',
    isFeatured: true,
    sortOrder: 0,
    createdAt: now,
    updatedAt: now,
    thumbnailStyle: {
      background: '#FAF5E9',
      surface: '#FFFDF8',
      accent: '#C5A059',
      text: '#2B241E',
      motif: 'botanical',
      layoutVariant: 'classic',
    },
    defaultDesign: { ...BASE_DESIGN },
    defaultContent: {
      en: {
        eyebrow: 'Together with their families',
        eventTitle: eventTitleEn,
        subtitle: 'A joyful celebration of love & togetherness',
        coupleNames: 'Arbin & Sumaiya',
        hostNames: 'With love from both families',
        message:
          'We warmly invite you to grace our celebration with your presence, joy, and heartfelt blessings.',
        description,
        dateLabel: '18 December 2026',
        timeLabel: '6:30 PM',
        venueName: 'The Ivory Pavilion, Gulshan',
        venueAddress: 'Road 42, Gulshan-2, Dhaka 1212',
        contactInfo: '+880 1700-000000',
        rsvpHeading: 'Will You Join Us?',
        rsvpNote: 'Please confirm your presence at your earliest convenience.',
        footerNote: 'Created with Nimonton Studio',
      },
      bn: {
        eyebrow: 'পরিবারবর্গের সাদর আমন্ত্রণ',
        eventTitle: eventTitleBn,
        subtitle: 'ভালোবাসা ও মিলনের আনন্দঘন উৎসব',
        coupleNames: 'আরবিন ও সুমাইয়া',
        hostNames: 'উভয় পরিবারের পক্ষ থেকে সাদর আমন্ত্রণ',
        message:
          'আমাদের জীবনের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া একান্ত কাম্য।',
        description: descriptionBn,
        dateLabel: '১৮ ডিসেম্বর ২০২৬',
        timeLabel: 'সন্ধ্যা ৬:৩০',
        venueName: 'দ্য আইভরি প্যাভিলিয়ন, গুলশান',
        venueAddress: 'রোড ৪২, গুলশান-২, ঢাকা ১২১২',
        contactInfo: '+৮৮০ ১৭০০-০০০০০০',
        rsvpHeading: 'আপনি কি আসছেন?',
        rsvpNote: 'অনুগ্রহ করে আপনার উপস্থিতি নিশ্চিত করুন।',
        footerNote: 'নিমন্ত্রণ স্টুডিও দ্বারা নির্মিত',
      },
      googleMapsUrl: '',
      contactPhone: '+880 1700-000000',
      contactEmail: '',
      schedule: [
        {
          id: 'sch-1',
          timeEn: '6:00 PM',
          timeBn: 'সন্ধ্যা ৬:০০',
          titleEn: 'Mehendi Evening',
          titleBn: 'মেহেদি সন্ধ্যা',
          descriptionEn: 'Henna, acoustic music & lanterns',
          descriptionBn: 'আলপনা, সুর ও মেহেদির আসর',
        },
        {
          id: 'sch-2',
          timeEn: '7:30 PM',
          timeBn: 'রাত ৭:৩০',
          titleEn: 'Akd & Ceremony',
          titleBn: 'আকদ ও বিবাহ',
          descriptionEn: 'Vows & family blessings',
          descriptionBn: 'দোয়া ও শুভক্ষণের শুরু',
        },
        {
          id: 'sch-3',
          timeEn: '8:30 PM',
          timeBn: 'রাত ৮:৩০',
          titleEn: 'Dinner Banquet',
          titleBn: 'প্রীতিভোজ',
          descriptionEn: 'Festive dining & celebration',
          descriptionBn: 'সাদর আপ্যায়ন ও সঙ্গীত',
        },
      ],
      customSections: [],
    },
  };
}

/**
 * Built-in catalog of all 15 living animated templates used seamlessly if the
 * remote Express API is unreachable (e.g., before the cloud backend URL is configured).
 */
export const FALLBACK_TEMPLATES: TemplateItem[] = [
  makeFallback(
    'luxury-floral-wedding',
    'Kagojer Ghor · Papercut Garden',
    'কাগজের ঘর',
    'Wedding',
    '10-scene handcrafted 3D papercut garden diorama with swaying rose trees, drifting clouds, realistic melted wax seal, parting velvet curtains, chandeliers, postbox wishes & hanging-tag RSVP.',
    'সাদা গোলাপের বাগান, উড়ন্ত মেঘ, মোম-সিল ভাঙা খাম, পর্দা সরানো মঞ্চ, ঝাড়বাতি, ডাকবাক্স ও ট্যাগ RSVP সহ ১০ দৃশ্যের জীবন্ত ৩ডি আমন্ত্রণ।',
    'Wedding Celebration',
    'শুভ বিবাহ অনুষ্ঠান'
  ),
  makeFallback(
    'minimalist-wedding',
    'Amader Khata · Vintage Scrapbook',
    'আমাদের খাতা',
    'Wedding',
    'Handcrafted kraft-paper scrapbook diary with jute twine, brass gramophone, floating musical notes, washi-taped memory pages & RSVP.',
    'পাটের দড়ি বাঁধা ক্রাফট পেপার ডায়েরি, ভিন্টেজ গ্রামোফোন ও পাতা উল্টানো স্মৃতির আমন্ত্রণপত্র।',
    'Our Story Begins',
    'আমাদের গল্পের খাতা'
  ),
  makeFallback(
    'traditional-bengali-wedding',
    'Aacholer Shuto · Stitched Silk',
    'আঁচলের সুতো',
    'Wedding',
    'Stitched cream Jamdani envelope opening into a weaving red silk thread journey with gliding bridal palanquin, palace archway & rotating Alpona.',
    'সেলাই করা খাম, লাল বেনারসি সুতো, পালকি ও আলপনার ছোঁয়ায় বাঙালি ঐতিহ্যের জীবন্ত বিবাহপত্র।',
    'Traditional Bengali Wedding',
    'ঐতিহ্যবাহী বাঙালি বিয়ে'
  ),
  makeFallback(
    'romantic-modern-wedding',
    'Fuler Kham · Blush Tassel',
    'ফুলের খাম',
    'Wedding',
    'Blush stitched envelope with swinging pink silk tassel unfolding into a Parisian floral gazebo, butterflies & crystal chandelier ballroom.',
    'গোলাপি সিল্ক ঝালরওয়ালা খাম, প্যারিসিয়ান ফুলের গ্যাজেবো ও ঝাড়বাতি বলরুমের রোমান্টিক আমন্ত্রণ।',
    'Together Forever',
    'ভালোবাসার ফুলের খাম'
  ),
  makeFallback(
    'royal-gold-wedding',
    'Old Dhaka Lane · পুরান ঢাকার গলি',
    'পুরান ঢাকার গলি',
    'Wedding',
    'Charming Old Dhaka heritage alleyway with animated bicycle couple, painted street posters, waving bunting, optional clothesline photos & postbox wishes.',
    'পুরান ঢাকার ঐতিহ্যবাহী গলি, সাইকেলে বর-কনে, দেয়াল পোস্টার, দড়িতে ঝোলানো ছবি ও লাল ডাকবাক্সের জীবন্ত আমন্ত্রণ।',
    'Old Dhaka Wedding Story',
    'পুরান ঢাকার বিয়ের গল্প'
  ),
  makeFallback(
    'elegant-anniversary',
    'Lotus Pond · পদ্মপুকুর',
    'পদ্মপুকুর',
    'Anniversary',
    'Story-style watercolor emerald lotus pond with blooming tap-to-open pink lotus, gliding lantern boat, floating lotus schedule & RSVP.',
    'পদ্মফুল ছুঁলেই নৌকায় ভেসে আসে বর-কনে, জলের ঢেউ ও স্টোরি সোয়াইপের মায়াবী পদ্মপুকুর আমন্ত্রণ।',
    'Lotus Pond Celebration',
    'পদ্মপুকুরের আমন্ত্রণ'
  ),
  makeFallback(
    'dark-elegant-wedding',
    'Jotsnar Raat · Midnight Lanterns',
    'জ্যোৎস্নার রাত',
    'Wedding',
    'Starlit midnight indigo celebration with rising glowing sky lanterns & swinging ivory paper lamps.',
    'তারাময় রাত, উড়ন্ত ফানুস ও দুলন্ত লণ্ঠনের আলোয় মায়াবী নিশি আমন্ত্রণ।',
    'Under the Starlit Sky',
    'জ্যোৎস্নার রাতের উৎসব'
  ),
  makeFallback(
    'holud-invitation',
    'Ganda Fuler Chhoa · Gaye Holud',
    'গাঁদা ফুলের ছোঁয়া',
    'Holud',
    'Radiant golden Holud celebration with swaying marigold & mango-leaf garlands and drifting amber petals.',
    'গাঁদা ফুল ও আমপাতার দুলন্ত মালার মাঝে প্রাণবন্ত গায়ে হলুদের আমন্ত্রণ।',
    'Gaye Holud Evening',
    'শুভ গায়ে হলুদ'
  ),
  makeFallback(
    'grand-reception-soiree',
    'Boubhat Soirée · Reception',
    'বৌভাতের আসর',
    'Reception',
    'Elegant blush floral reception experience crafted for grand banquets and evening music.',
    'বৌভাত ও রিসেপশনের জন্য গোলাপ-শোভিত মার্জিত ডিজিটাল আমন্ত্রণ।',
    'Reception Celebration',
    'শুভ বৌভাত অনুষ্ঠান'
  ),
  makeFallback(
    'engagement-invitation',
    'Dui Hridoyer Golpo · Engagement',
    'দুই হৃদয়ের গল্প',
    'Engagement',
    'Papercut garden storybook tailored for engagements and intimate ring ceremonies.',
    'আংটি বদল ও বাগদানের আনন্দঘন মুহূর্তের জন্য জীবন্ত কাগজের বাগান।',
    'Engagement Ceremony',
    'শুভ বাগদান অনুষ্ঠান'
  ),
  makeFallback(
    'birthday-celebration',
    'Anonder Din · Birthday',
    'আনন্দের দিন',
    'Birthday',
    'Starlit floating lantern celebration built for unforgettable birthday evenings.',
    'ফানুস ও আলোকসজ্জায় সাজানো আনন্দময় জন্মদিনের আমন্ত্রণ।',
    'Birthday Evening',
    'শুভ জন্মদিন উৎসব'
  ),
  makeFallback(
    'botanical-baby-shower',
    'Nobagoto Shagoto · Baby Shower',
    'নবাগত স্বাগত',
    'Baby Shower',
    'Botanical ivory papercut garden welcoming your newest little blessing.',
    'সদ্যজাত অতিথিকে বরণ করতে সবুজ পাতার স্নিগ্ধ আমন্ত্রণ।',
    'Baby Shower Celebration',
    'নবাগতকে স্বাগত'
  ),
  makeFallback(
    'academic-honours-graduation',
    'Shafollyer Golpo · Graduation',
    'সাফল্যের গল্প',
    'Graduation',
    'Hardcover keepsake diary celebrating academic honours and new horizons.',
    'সাফল্যের গল্প সাজিয়ে সমাবর্তন ও অর্জনের আমন্ত্রণ।',
    'Graduation Gala',
    'সমাবর্তন উৎসব'
  ),
  makeFallback(
    'corporate-invitation',
    'Executive Gala · Corporate',
    'মর্যাদার আমন্ত্রণ',
    'Corporate',
    'Refined hardcover editorial invitation suited for executive summits and brand launches.',
    'কর্পোরেট ও প্রাতিষ্ঠানিক আয়োজনের জন্য মার্জিত আমন্ত্রণপত্র।',
    'Executive Evening',
    'মর্যাদার আমন্ত্রণ'
  ),
  makeFallback(
    'minimal-general-invitation',
    'Preeti O Milonmela · General',
    'প্রীতি ও মিলনমেলা',
    'General Events',
    'Versatile papercut garden storybook for family gatherings, reunions & cultural nights.',
    'যেকোনো পারিবারিক বা সামাজিক মিলনমেলার জন্য নান্দনিক আমন্ত্রণ।',
    'Special Gathering',
    'প্রীতি ও মিলনমেলা'
  ),
];
