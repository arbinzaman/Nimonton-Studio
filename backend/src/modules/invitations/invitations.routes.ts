import { Router } from 'express';
import { z } from 'zod';
import { asc, desc, eq, ne, and, sql } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import {
  invitations,
  invitationMedia,
  invitationViews,
  musicTracks,
  rsvpResponses,
  templates,
} from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError, Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { createUniqueSlug, isValidUuid, slugify } from '../../utils/slug.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';
import { deleteStoredFile } from '../../services/storage.service.js';
import type { InvitationContent, InvitationDesign, MusicSettings } from '../../types/domain.js';

const createInvitationSchema = z.object({
  templateId: z.string().uuid().optional(),
  title: z.string().min(1).max(160).optional(),
  languageMode: z.enum(['bn', 'en', 'bilingual']).optional(),
  eventDate: z.string().max(40).nullable().optional(),
  eventTime: z.string().max(40).nullable().optional(),
});

const localizedBlockSchema = z.object({
  eyebrow: z.string().max(200),
  eventTitle: z.string().max(200),
  subtitle: z.string().max(240),
  coupleNames: z.string().max(240),
  hostNames: z.string().max(300),
  message: z.string().max(2000),
  description: z.string().max(2000),
  dateLabel: z.string().max(160),
  timeLabel: z.string().max(160),
  venueName: z.string().max(240),
  venueAddress: z.string().max(400),
  contactInfo: z.string().max(240),
  rsvpHeading: z.string().max(160),
  rsvpNote: z.string().max(400),
  footerNote: z.string().max(400),
});

const scheduleItemSchema = z.object({
  id: z.string(),
  timeEn: z.string().max(100),
  timeBn: z.string().max(100),
  titleEn: z.string().max(200),
  titleBn: z.string().max(200),
  venueEn: z.string().max(200).optional(),
  venueBn: z.string().max(200).optional(),
  descriptionEn: z.string().max(500).optional(),
  descriptionBn: z.string().max(500).optional(),
});

const customSectionSchema = z.object({
  id: z.string(),
  headingEn: z.string().max(200),
  headingBn: z.string().max(200),
  bodyEn: z.string().max(2000),
  bodyBn: z.string().max(2000),
});

const contentSchema = z.object({
  en: localizedBlockSchema,
  bn: localizedBlockSchema,
  googleMapsUrl: z.string().max(1000),
  contactPhone: z.string().max(80),
  contactEmail: z.string().max(160),
  schedule: z.array(scheduleItemSchema).max(30),
  customSections: z.array(customSectionSchema).max(15),
});

const designSchema = z.object({
  layoutVariant: z.string().max(80),
  motif: z.string().max(80),
  cultureTheme: z.enum(['muslim', 'hindu', 'christian', 'general']).optional(),
  sealText: z.string().max(16).optional(),
  envelopeStyle: z.enum([
    'ivory',
    'gold',
    'crimson',
    'emerald',
    'obsidian',
    'blush',
    'marigold',
    'slate',
  ]),
  palette: z.object({
    background: z.string().max(40),
    surface: z.string().max(40),
    text: z.string().max(40),
    muted: z.string().max(40),
    accent: z.string().max(40),
    secondary: z.string().max(40),
    border: z.string().max(40),
  }),
  typography: z.object({
    headingFontEn: z.string().max(100),
    bodyFontEn: z.string().max(100),
    headingFontBn: z.string().max(100),
    bodyFontBn: z.string().max(100),
    scale: z.number().min(0.8).max(1.3),
  }),
  alignment: z.enum(['center', 'left']),
  showEnvelope: z.boolean(),
  showCountdown: z.boolean(),
  showSchedule: z.boolean(),
  showGallery: z.boolean(),
  showMap: z.boolean(),
  showRsvp: z.boolean(),
  showDecorativeMotifs: z.boolean(),
  coverFocalPoint: z.object({
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    zoom: z.number().min(1).max(2.5),
  }),
});

const musicSettingsSchema = z.object({
  enabled: z.boolean(),
  volume: z.number().min(0).max(1),
  autoplay: z.boolean(),
  showPlayer: z.boolean(),
});

const updateInvitationSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  slug: z.string().min(2).max(80).optional(),
  languageMode: z.enum(['bn', 'en', 'bilingual']).optional(),
  eventCategory: z.string().max(80).optional(),
  eventDate: z.string().max(40).nullable().optional(),
  eventTime: z.string().max(40).nullable().optional(),
  coverImageUrl: z.string().max(1000).nullable().optional(),
  content: contentSchema.optional(),
  design: designSchema.optional(),
  musicTrackId: z.string().uuid().nullable().optional(),
  musicSettings: musicSettingsSchema.optional(),
});

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  const db = getDb();
  let candidate = slugify(base);
  for (let attempt = 0; attempt < 6; attempt++) {
    const existing = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(
        excludeId
          ? and(eq(invitations.slug, candidate), ne(invitations.id, excludeId))
          : eq(invitations.slug, candidate)
      )
      .limit(1);
    if (!existing[0]) return candidate;
    candidate = createUniqueSlug(base, true);
  }
  return createUniqueSlug(base, true);
}

const DEFAULT_CONTENT: InvitationContent = {
  en: {
    eyebrow: 'You Are Warmly Invited',
    eventTitle: 'Special Celebration',
    subtitle: 'Together with family and friends',
    coupleNames: 'Guest of Honour',
    hostNames: 'Hosted with warmth',
    message: 'We warmly invite you to join us in celebrating this memorable occasion.',
    description: 'An evening of warmth, music, and joy.',
    dateLabel: 'Date to be announced',
    timeLabel: '6:30 PM Onwards',
    venueName: 'Venue Name',
    venueAddress: 'Address Line, City',
    contactInfo: '',
    rsvpHeading: 'Kindly Respond',
    rsvpNote: 'Please let us know if you can join us.',
    footerNote: 'We look forward to celebrating with you.',
  },
  bn: {
    eyebrow: 'সাদর আমন্ত্রণ',
    eventTitle: 'বিশেষ অনুষ্ঠান',
    subtitle: 'পরিবার ও বন্ধুদের সাথে',
    coupleNames: 'বিশেষ অতিথি',
    hostNames: 'সপরিবারে আমন্ত্রিত',
    message: 'আমাদের এই আনন্দঘন মুহূর্তে আপনার সাদর উপস্থিতি ও দোয়া কামনা করছি।',
    description: 'ভালোবাসা ও আনন্দের এই সন্ধ্যায় আপনাকে স্বাগতম।',
    dateLabel: 'তারিখ শীঘ্রই জানানো হবে',
    timeLabel: 'সন্ধ্যা ৬:৩০ ঘটিকা',
    venueName: 'অনুষ্ঠানস্থলের নাম',
    venueAddress: 'ঠিকানা, শহর',
    contactInfo: '',
    rsvpHeading: 'উপস্থিতি নিশ্চিত করুন',
    rsvpNote: 'অনুগ্রহ করে আপনার উপস্থিতি নিশ্চিত করুন।',
    footerNote: 'আপনার উপস্থিতিই আমাদের আনন্দ।',
  },
  googleMapsUrl: '',
  contactPhone: '',
  contactEmail: '',
  schedule: [],
  customSections: [],
};

const paymentRequestSchema = z.object({
  paymentRef: z.string().trim().min(2, 'Please provide a transaction ID or WhatsApp reference').max(120),
  senderPhone: z.string().trim().max(40).optional(),
  note: z.string().trim().max(400).optional(),
});

const DEFAULT_DESIGN: InvitationDesign = {
  layoutVariant: 'floral-arch',
  motif: 'botanical',
  cultureTheme: 'muslim',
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

const DEFAULT_MUSIC: MusicSettings = {
  enabled: false,
  volume: 0.65,
  autoplay: true,
  showPlayer: true,
};

export const invitationsRouter = Router();

invitationsRouter.use(requireOwner);

invitationsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const statusFilter = String(req.query.status || '').trim();
    const search = String(req.query.search || '').trim().toLowerCase();
    const isAdmin = req.owner!.role === 'admin';

    const rows = isAdmin
      ? await db.select().from(invitations).orderBy(desc(invitations.updatedAt))
      : await db
          .select()
          .from(invitations)
          .where(eq(invitations.ownerId, req.owner!.id))
          .orderBy(desc(invitations.updatedAt));

    const viewCounts = await db
      .select({
        invitationId: invitationViews.invitationId,
        count: sql<number>`count(*)::int`,
      })
      .from(invitationViews)
      .groupBy(invitationViews.invitationId);

    const rsvpCounts = await db
      .select({
        invitationId: rsvpResponses.invitationId,
        count: sql<number>`count(*)::int`,
      })
      .from(rsvpResponses)
      .groupBy(rsvpResponses.invitationId);

    const viewMap = new Map(viewCounts.map((v) => [v.invitationId, v.count]));
    const rsvpMap = new Map(rsvpCounts.map((r) => [r.invitationId, r.count]));

    let enriched = rows.map((inv) => ({
      ...inv,
      viewCount: viewMap.get(inv.id) ?? 0,
      rsvpCount: rsvpMap.get(inv.id) ?? 0,
    }));

    if (statusFilter && statusFilter !== 'all') {
      enriched = enriched.filter((i) => i.status === statusFilter);
    }
    if (search) {
      enriched = enriched.filter((i) =>
        `${i.title} ${i.slug} ${i.eventCategory} ${i.content?.en?.coupleNames || ''} ${i.content?.bn?.coupleNames || ''}`
          .toLowerCase()
          .includes(search)
      );
    }

    return sendSuccess(res, enriched, 200, { total: enriched.length });
  })
);

invitationsRouter.post(
  '/',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const body = createInvitationSchema.parse(req.body);
    const db = getDb();

    let sourceContent: InvitationContent = structuredClone(DEFAULT_CONTENT);
    let sourceDesign: InvitationDesign = structuredClone(DEFAULT_DESIGN);
    let title = body.title || 'Untitled Invitation';
    let eventCategory = 'General Events';
    let templateId: string | null = null;

    if (body.templateId) {
      const rows = await db
        .select()
        .from(templates)
        .where(eq(templates.id, body.templateId))
        .limit(1);
      const tpl = rows[0];
      if (!tpl) {
        throw Errors.notFound('Selected template not found');
      }
      // Clone deeply so editing the draft can NEVER mutate the template
      sourceContent = structuredClone(tpl.defaultContent);
      sourceDesign = structuredClone(tpl.defaultDesign);
      if (!sourceDesign.cultureTheme) {
        sourceDesign.cultureTheme = 'muslim';
      }
      templateId = tpl.id;
      eventCategory = tpl.category;
      title = body.title || `${tpl.name} Draft`;
    }

    const slugSeed = sourceContent.en.coupleNames || title;
    const slug = await ensureUniqueSlug(slugSeed);
    const isAdmin = req.owner!.role === 'admin';

    const [created] = await db
      .insert(invitations)
      .values({
        ownerId: req.owner!.id,
        templateId,
        slug,
        title,
        status: 'draft',
        languageMode: body.languageMode || 'bilingual',
        eventCategory,
        eventDate: body.eventDate ?? null,
        eventTime: body.eventTime ?? null,
        content: sourceContent,
        design: sourceDesign,
        musicSettings: DEFAULT_MUSIC,
        paymentStatus: isAdmin ? 'paid' : 'unpaid',
        paymentAmountBdt: 600,
        paidAt: isAdmin ? new Date() : null,
        version: 1,
      })
      .returning();

    return sendSuccess(
      res,
      { ...created, media: [], musicTrack: null, viewCount: 0, rsvpCount: 0 },
      201
    );
  })
);

invitationsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    const inv = rows[0];
    if (!inv) {
      throw Errors.notFound('Invitation not found');
    }
    if (req.owner!.role !== 'admin' && inv.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have access to this invitation.');
    }

    const media = await db
      .select()
      .from(invitationMedia)
      .where(eq(invitationMedia.invitationId, inv.id))
      .orderBy(asc(invitationMedia.sortOrder), asc(invitationMedia.createdAt));

    let musicTrack = null;
    if (inv.musicTrackId) {
      const tracks = await db
        .select()
        .from(musicTracks)
        .where(eq(musicTracks.id, inv.musicTrackId))
        .limit(1);
      musicTrack = tracks[0] ?? null;
    }

    return sendSuccess(res, { ...inv, media, musicTrack });
  })
);

invitationsRouter.patch(
  '/:id',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const body = updateInvitationSchema.parse(req.body);
    const db = getDb();

    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    const existing = rows[0];
    if (!existing) {
      throw Errors.notFound('Invitation not found');
    }
    if (req.owner!.role !== 'admin' && existing.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to edit this invitation.');
    }

    let nextSlug = existing.slug;
    if (body.slug !== undefined && body.slug.trim()) {
      const cleaned = slugify(body.slug);
      const conflict = await db
        .select({ id: invitations.id })
        .from(invitations)
        .where(and(eq(invitations.slug, cleaned), ne(invitations.id, existing.id)))
        .limit(1);
      if (conflict[0]) {
        throw Errors.conflict(`The URL slug "${cleaned}" is already in use.`);
      }
      nextSlug = cleaned;
    }

    if (body.musicTrackId) {
      const trackExists = await db
        .select({ id: musicTracks.id })
        .from(musicTracks)
        .where(eq(musicTracks.id, body.musicTrackId))
        .limit(1);
      if (!trackExists[0]) {
        throw Errors.badRequest('Selected music track does not exist.');
      }
    }

    const [updated] = await db
      .update(invitations)
      .set({
        ...(body.title !== undefined ? { title: body.title } : {}),
        slug: nextSlug,
        ...(body.languageMode !== undefined ? { languageMode: body.languageMode } : {}),
        ...(body.eventCategory !== undefined ? { eventCategory: body.eventCategory } : {}),
        ...(body.eventDate !== undefined ? { eventDate: body.eventDate } : {}),
        ...(body.eventTime !== undefined ? { eventTime: body.eventTime } : {}),
        ...(body.coverImageUrl !== undefined ? { coverImageUrl: body.coverImageUrl } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.design !== undefined ? { design: body.design } : {}),
        ...(body.musicTrackId !== undefined ? { musicTrackId: body.musicTrackId } : {}),
        ...(body.musicSettings !== undefined ? { musicSettings: body.musicSettings } : {}),
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, existing.id))
      .returning();

    let musicTrack = null;
    if (updated.musicTrackId) {
      const tracks = await db
        .select()
        .from(musicTracks)
        .where(eq(musicTracks.id, updated.musicTrackId))
        .limit(1);
      musicTrack = tracks[0] ?? null;
    }

    return sendSuccess(res, { ...updated, musicTrack });
  })
);

invitationsRouter.post(
  '/:id/publish',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    const inv = rows[0];
    if (!inv) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && inv.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to publish this invitation.');
    }
    if (req.owner!.role !== 'admin' && inv.paymentStatus !== 'paid') {
      throw new AppError(
        402,
        'PAYMENT_REQUIRED',
        'Payment of ৳600 via WhatsApp is required before publishing this invitation.'
      );
    }

    const [updated] = await db
      .update(invitations)
      .set({
        status: 'published',
        publishedAt: inv.publishedAt || new Date(),
        archivedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, inv.id))
      .returning();

    return sendSuccess(res, updated);
  })
);

invitationsRouter.post(
  '/:id/payment-request',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const body = paymentRequestSchema.parse(req.body);
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    const inv = rows[0];
    if (!inv) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && inv.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to submit payment for this invitation.');
    }
    if (inv.paymentStatus === 'paid') {
      return sendSuccess(res, inv);
    }

    const noteParts = [
      body.senderPhone ? `Sender: ${body.senderPhone}` : '',
      body.note || '',
    ].filter(Boolean);

    const [updated] = await db
      .update(invitations)
      .set({
        paymentStatus: 'pending_verification',
        paymentRef: body.paymentRef,
        paymentNote: noteParts.join(' · ') || null,
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, inv.id))
      .returning();

    return sendSuccess(res, updated);
  })
);

invitationsRouter.post(
  '/:id/unpublish',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    if (!rows[0]) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && rows[0].ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to modify this invitation.');
    }

    const [updated] = await db
      .update(invitations)
      .set({
        status: 'draft',
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, id))
      .returning();

    return sendSuccess(res, updated);
  })
);

invitationsRouter.post(
  '/:id/archive',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    if (!rows[0]) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && rows[0].ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to archive this invitation.');
    }

    const [updated] = await db
      .update(invitations)
      .set({
        status: 'archived',
        archivedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, id))
      .returning();

    return sendSuccess(res, updated);
  })
);

invitationsRouter.post(
  '/:id/duplicate',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    const source = rows[0];
    if (!source) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && source.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to duplicate this invitation.');
    }

    const newSlug = await ensureUniqueSlug(`${source.slug}-copy`);
    const isAdmin = req.owner!.role === 'admin';

    const [copy] = await db
      .insert(invitations)
      .values({
        ownerId: req.owner!.id,
        templateId: source.templateId,
        slug: newSlug,
        title: `${source.title} (Copy)`,
        status: 'draft',
        languageMode: source.languageMode,
        eventCategory: source.eventCategory,
        eventDate: source.eventDate,
        eventTime: source.eventTime,
        coverImageUrl: source.coverImageUrl,
        content: structuredClone(source.content),
        design: structuredClone(source.design),
        musicTrackId: source.musicTrackId,
        musicSettings: structuredClone(source.musicSettings),
        paymentStatus: isAdmin ? 'paid' : 'unpaid',
        paymentAmountBdt: 600,
        paidAt: isAdmin ? new Date() : null,
        version: 1,
      })
      .returning();

    // Clone media metadata records pointing to the same stored files
    const sourceMedia = await db
      .select()
      .from(invitationMedia)
      .where(eq(invitationMedia.invitationId, source.id));

    if (sourceMedia.length > 0) {
      await db.insert(invitationMedia).values(
        sourceMedia.map((m) => ({
          invitationId: copy.id,
          role: m.role,
          url: m.url,
          storageKey: m.storageKey,
          storageProvider: m.storageProvider,
          originalFilename: m.originalFilename,
          mimeType: m.mimeType,
          sizeBytes: m.sizeBytes,
          width: m.width,
          height: m.height,
          focalPoint: m.focalPoint,
          captionEn: m.captionEn,
          captionBn: m.captionBn,
          sortOrder: m.sortOrder,
        }))
      );
    }

    return sendSuccess(res, copy, 201);
  })
);

invitationsRouter.delete(
  '/:id',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
    if (!rows[0]) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && rows[0].ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to delete this invitation.');
    }

    const media = await db
      .select()
      .from(invitationMedia)
      .where(eq(invitationMedia.invitationId, id));

    await db.delete(invitations).where(eq(invitations.id, id));

    for (const m of media) {
      // Only delete storage object if no other invitation references this storageKey
      const other = await db
        .select({ id: invitationMedia.id })
        .from(invitationMedia)
        .where(eq(invitationMedia.storageKey, m.storageKey))
        .limit(1);
      if (!other[0]) {
        await deleteStoredFile(m.storageKey, m.storageProvider, 'images');
      }
    }

    return sendSuccess(res, { deleted: true, id });
  })
);
