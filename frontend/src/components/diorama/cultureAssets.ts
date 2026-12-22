import type { CultureTheme } from '@/types';

export type { CultureTheme };

export interface CultureAssets {
  standing: string;
  seated: string;
  akd: string;
  mehendi: string;
  eyebrowBn: string;
  eyebrowEn: string;
  ceremonyTitleBn: string;
  ceremonyTitleEn: string;
  receptionTitleBn: string;
  receptionTitleEn: string;
  greetingBn: string;
  greetingEn: string;
}

export interface CultureOption {
  id: CultureTheme;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  previewImage: string;
}

export const CULTURE_OPTIONS: CultureOption[] = [
  {
    id: 'muslim',
    labelBn: 'মুসলিম (নিকাহ / ওয়ালিমা)',
    labelEn: 'Muslim',
    descBn: 'দোপাট্টা, শেরওয়ানি ও টুপি — বিনয়ী ও ঐতিহ্যবাহী',
    descEn: 'Modest bridal veil, sherwani & tupi',
    previewImage: '/images/cutouts/muslim-couple-standing.png',
  },
  {
    id: 'hindu',
    labelBn: 'হিন্দু (শুভ বিবাহ)',
    labelEn: 'Hindu',
    descBn: 'বেনারসি, শাঁখা-পলা ও ঐতিহ্যবাহী সাজ',
    descEn: 'Traditional Bengali Benarasi attire',
    previewImage: '/images/cutouts/couple-standing.png',
  },
  {
    id: 'christian',
    labelBn: 'খ্রিস্টান (হলি ম্যাট্রিমনি)',
    labelEn: 'Christian',
    descBn: 'সাদা গাউন, ভেইল ও টাক্সিডো',
    descEn: 'White lace gown, veil & classic tuxedo',
    previewImage: '/images/cutouts/christian-couple-standing.png',
  },
  {
    id: 'general',
    labelBn: 'সাধারণ / আধুনিক',
    labelEn: 'General',
    descBn: 'যেকোনো ধর্ম ও অনুষ্ঠানের জন্য আধুনিক সাজ',
    descEn: 'Modern celebration attire, no religious symbols',
    previewImage: '/images/cutouts/general-couple-standing.png',
  },
];

const ASSET_MAP: Record<CultureTheme, CultureAssets> = {
  muslim: {
    standing: '/images/cutouts/muslim-couple-standing.png',
    seated: '/images/cutouts/muslim-couple-seated.png',
    akd: '/images/cutouts/muslim-couple-seated.png',
    mehendi: '/images/cutouts/muslim-bride-mehendi.png',
    eyebrowBn: 'বিসমিল্লাহির রাহমানির রাহিম',
    eyebrowEn: 'Bismillahir Rahmanir Rahim',
    ceremonyTitleBn: 'নিকাহ ও আকদ',
    ceremonyTitleEn: 'Nikah & Akd',
    receptionTitleBn: 'শুভ ওয়ালিমা ও বৌভাত',
    receptionTitleEn: 'Grand Walima Reception',
    greetingBn: 'আসসালামু আলাইকুম ও সাদর আমন্ত্রণ',
    greetingEn: 'Assalamu Alaikum & Warmest Greetings',
  },
  hindu: {
    standing: '/images/cutouts/couple-standing.png',
    seated: '/images/cutouts/couple-loveseat.png',
    akd: '/images/cutouts/couple-akd.png',
    mehendi: '/images/cutouts/bride-mehendi.png',
    eyebrowBn: 'শুভ বিবাহের সাদর আমন্ত্রণ',
    eyebrowEn: 'Shubho Bibaho Invitation',
    ceremonyTitleBn: 'শুভ বিবাহ ও আশীর্বাদ',
    ceremonyTitleEn: 'Wedding & Ashirbad',
    receptionTitleBn: 'শুভ বৌভাত অনুষ্ঠান',
    receptionTitleEn: 'Grand Reception',
    greetingBn: 'নমস্কার ও সাদর আমন্ত্রণ',
    greetingEn: 'With Warmest Blessings',
  },
  christian: {
    standing: '/images/cutouts/christian-couple-standing.png',
    seated: '/images/cutouts/christian-couple-standing.png',
    akd: '/images/cutouts/christian-couple-standing.png',
    mehendi: '/images/cutouts/christian-couple-standing.png',
    eyebrowBn: 'ঈশ্বরের আশীর্বাদে',
    eyebrowEn: "With God's Blessings",
    ceremonyTitleBn: 'হলি ম্যাট্রিমনি',
    ceremonyTitleEn: 'Holy Matrimony',
    receptionTitleBn: 'রিসেপশন ও ভোজসভা',
    receptionTitleEn: 'Wedding Reception',
    greetingBn: 'আমাদের আনন্দঘন অনুষ্ঠানে স্বাগতম',
    greetingEn: 'Together with our families',
  },
  general: {
    standing: '/images/cutouts/general-couple-standing.png',
    seated: '/images/cutouts/general-couple-standing.png',
    akd: '/images/cutouts/general-couple-standing.png',
    mehendi: '/images/cutouts/general-couple-standing.png',
    eyebrowBn: 'সাদর আমন্ত্রণ',
    eyebrowEn: 'You Are Warmly Invited',
    ceremonyTitleBn: 'বিশেষ অনুষ্ঠান',
    ceremonyTitleEn: 'Special Celebration',
    receptionTitleBn: 'আনন্দ সন্ধ্যা',
    receptionTitleEn: 'Celebration Evening',
    greetingBn: 'আমাদের আনন্দে অংশ নিতে সাদর আমন্ত্রণ',
    greetingEn: 'Join us for a joyful celebration',
  },
};

export function getCultureAssets(culture?: CultureTheme | null): CultureAssets {
  if (culture && ASSET_MAP[culture]) return ASSET_MAP[culture];
  return ASSET_MAP.muslim;
}
