export type LanguageMode = 'bn' | 'en' | 'bilingual';
export type InvitationStatus = 'draft' | 'published' | 'archived';
export type AttendanceStatus = 'attending' | 'not_attending' | 'maybe';
export type MediaRole = 'cover' | 'gallery' | 'decorative';
export type MusicSource = 'library' | 'upload';
export type UserRole = 'admin' | 'user';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type CultureTheme = 'muslim' | 'hindu' | 'christian' | 'general';

export interface OwnerProfile {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  lastLoginAt?: string | null;
}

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
  envelopeStyle:
    | 'ivory'
    | 'gold'
    | 'crimson'
    | 'emerald'
    | 'obsidian'
    | 'blush'
    | 'marigold'
    | 'slate';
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
  customYoutubeUrl?: string | null;
  customYoutubeTitle?: string | null;
}

export interface ThumbnailStyle {
  background: string;
  surface: string;
  accent: string;
  text: string;
  motif: string;
  layoutVariant: string;
}

export interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  category: string;
  tags: string[];
  description: string;
  descriptionBn: string;
  supportedLanguages: LanguageMode[];
  isFavorite: boolean;
  isFeatured: boolean;
  thumbnailStyle: ThumbnailStyle;
  defaultContent: InvitationContent;
  defaultDesign: InvitationDesign;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  invitationId?: string | null;
  role: MediaRole;
  url: string;
  storageKey: string;
  storageProvider: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  focalPoint: { x: number; y: number; zoom: number };
  captionEn?: string | null;
  captionBn?: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  category: string;
  source: MusicSource;
  audioUrl: string;
  storageKey?: string | null;
  storageProvider: string;
  durationSeconds: number;
  fileSizeBytes?: number | null;
  mimeType: string;
  license: string;
  attribution?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;
  ownerId?: string | null;
  templateId?: string | null;
  slug: string;
  title: string;
  status: InvitationStatus;
  paymentStatus?: PaymentStatus;
  paymentAmountBdt?: number;
  paymentRef?: string | null;
  paymentNote?: string | null;
  paidAt?: string | null;
  languageMode: LanguageMode;
  eventCategory: string;
  eventDate?: string | null;
  eventTime?: string | null;
  coverImageUrl?: string | null;
  content: InvitationContent;
  design: InvitationDesign;
  musicTrackId?: string | null;
  musicSettings: MusicSettings;
  version: number;
  publishedAt?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  media?: MediaItem[];
  musicTrack?: MusicTrack | null;
  viewCount?: number;
  rsvpCount?: number;
}

export interface RsvpResponse {
  id: string;
  invitationId: string;
  invitationTitle?: string;
  invitationSlug?: string;
  guestName: string;
  phone?: string | null;
  attendance: AttendanceStatus;
  guestCount: number;
  message?: string | null;
  createdAt: string;
}

export interface AnalyticsOverview {
  totalInvitations: number;
  publishedInvitations: number;
  draftInvitations: number;
  archivedInvitations: number;
  totalViews: number;
  estimatedUniqueVisitors: number;
  totalRsvps: number;
  attending: number;
  attendingHeadcount: number;
  notAttending: number;
  maybe: number;
  recentRsvps: RsvpResponse[];
  topInvitations: Array<{
    id: string;
    title: string;
    slug: string;
    status: InvitationStatus;
    viewCount: number;
    rsvpCount: number;
  }>;
}

export interface InvitationAnalytics {
  invitationId: string;
  totalViews: number;
  estimatedUniqueVisitors: number;
  totalRsvps: number;
  attending: number;
  attendingHeadcount: number;
  notAttending: number;
  maybe: number;
  viewsByDay: Array<{ date: string; views: number }>;
  deviceBreakdown: Array<{ deviceType: string; count: number }>;
}

export interface AppSettings {
  id: string;
  studioName: string;
  defaultLanguage: LanguageMode;
  defaultMusicVolume: number;
  ownerDisplayName: string;
  contactEmail?: string | null;
  seoDefaultDescription: string;
  rsvpNotificationsEnabled: boolean;
  updatedAt: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: 'connected' | 'unconfigured' | 'error';
  storageProvider: string;
}
