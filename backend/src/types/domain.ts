export type LanguageMode = 'bn' | 'en' | 'bilingual';
export type InvitationStatus = 'draft' | 'published' | 'archived';
export type AttendanceStatus = 'attending' | 'not_attending' | 'maybe';
export type MediaRole = 'cover' | 'gallery' | 'decorative';
export type MusicSource = 'library' | 'upload';
export type UserRole = 'admin' | 'user';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type CultureTheme = 'muslim' | 'hindu' | 'christian' | 'general';

export interface ScheduleItem {
  id: string;
  timeEn: string;
  timeBn: string;
  titleEn: string;
  titleBn: string;
  venueEn?: string;
  venueBn?: string;
  descriptionEn?: string;
  descriptionBn?: string;
}

export interface CustomSection {
  id: string;
  headingEn: string;
  headingBn: string;
  bodyEn: string;
  bodyBn: string;
}

export interface LocalizedContentBlock {
  eyebrow: string;
  eventTitle: string;
  subtitle: string;
  coupleNames: string;
  hostNames: string;
  message: string;
  description: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  venueAddress: string;
  contactInfo: string;
  rsvpHeading: string;
  rsvpNote: string;
  footerNote: string;
}

export interface InvitationContent {
  en: LocalizedContentBlock;
  bn: LocalizedContentBlock;
  googleMapsUrl: string;
  contactPhone: string;
  contactEmail: string;
  schedule: ScheduleItem[];
  customSections: CustomSection[];
}

export interface InvitationDesign {
  layoutVariant: string;
  motif: string;
  cultureTheme?: CultureTheme;
  sealText?: string;
  envelopeStyle: 'ivory' | 'gold' | 'crimson' | 'emerald' | 'obsidian' | 'blush' | 'marigold' | 'slate';
  palette: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    secondary: string;
    border: string;
  };
  typography: {
    headingFontEn: string;
    bodyFontEn: string;
    headingFontBn: string;
    bodyFontBn: string;
    scale: number;
  };
  alignment: 'center' | 'left';
  showEnvelope: boolean;
  showCountdown: boolean;
  showSchedule: boolean;
  showGallery: boolean;
  showMap: boolean;
  showRsvp: boolean;
  showDecorativeMotifs: boolean;
  coverFocalPoint: {
    x: number;
    y: number;
    zoom: number;
  };
}

export interface MusicSettings {
  enabled: boolean;
  volume: number;
  autoplay: boolean;
  showPlayer: boolean;
}

export interface ThumbnailStyle {
  background: string;
  surface: string;
  accent: string;
  text: string;
  motif: string;
  layoutVariant: string;
}
