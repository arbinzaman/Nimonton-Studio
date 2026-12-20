import { Router } from 'express';
import { z } from 'zod';
import { and, asc, eq, gt } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import {
  invitations,
  invitationMedia,
  invitationViews,
  musicTracks,
  rsvpResponses,
} from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { hashDailyVisitor, hashIp } from '../../utils/session.js';
import {
  publicRsvpRateLimiter,
  publicViewRateLimiter,
} from '../../middleware/rateLimit.middleware.js';

const rsvpSubmissionSchema = z.object({
  guestName: z.string().trim().min(2, 'Please enter your name').max(120),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  attendance: z.enum(['attending', 'not_attending', 'maybe']),
  guestCount: z.coerce.number().int().min(1).max(20).default(1),
  message: z.string().trim().max(1000).optional().or(z.literal('')),
  // Honeypot field — bots fill hidden fields; real guests leave empty
  website: z.string().optional().default(''),
});

function detectDeviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobile|android|iphone|ipod/.test(ua)) return 'mobile';
  return 'desktop';
}

export const publicRouter = Router();

publicRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug).trim().toLowerCase();
    const db = getDb();

    // STRICT PRIVACY: Only explicitly published invitations are publicly readable.
    const rows = await db
      .select()
      .from(invitations)
      .where(and(eq(invitations.slug, slug), eq(invitations.status, 'published')))
      .limit(1);

    const inv = rows[0];
    if (!inv) {
      throw Errors.notFound('This invitation is unavailable or has not been published.');
    }

    const media = await db
      .select({
        id: invitationMedia.id,
        role: invitationMedia.role,
        url: invitationMedia.url,
        focalPoint: invitationMedia.focalPoint,
        captionEn: invitationMedia.captionEn,
        captionBn: invitationMedia.captionBn,
        sortOrder: invitationMedia.sortOrder,
      })
      .from(invitationMedia)
      .where(eq(invitationMedia.invitationId, inv.id))
      .orderBy(asc(invitationMedia.sortOrder), asc(invitationMedia.createdAt));

    let musicTrack = null;
    if (inv.musicTrackId) {
      const tracks = await db
        .select({
          id: musicTracks.id,
          title: musicTracks.title,
          artist: musicTracks.artist,
          category: musicTracks.category,
          audioUrl: musicTracks.audioUrl,
          durationSeconds: musicTracks.durationSeconds,
          mimeType: musicTracks.mimeType,
          license: musicTracks.license,
          attribution: musicTracks.attribution,
        })
        .from(musicTracks)
        .where(eq(musicTracks.id, inv.musicTrackId))
        .limit(1);
      musicTrack = tracks[0] ?? null;
    }

    return sendSuccess(res, {
      id: inv.id,
      slug: inv.slug,
      title: inv.title,
      languageMode: inv.languageMode,
      eventCategory: inv.eventCategory,
      eventDate: inv.eventDate,
      eventTime: inv.eventTime,
      coverImageUrl: inv.coverImageUrl,
      content: inv.content,
      design: inv.design,
      musicSettings: inv.musicSettings,
      publishedAt: inv.publishedAt,
      media,
      musicTrack,
    });
  })
);

publicRouter.post(
  '/:slug/view',
  publicViewRateLimiter,
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug).trim().toLowerCase();
    const db = getDb();

    const rows = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(and(eq(invitations.slug, slug), eq(invitations.status, 'published')))
      .limit(1);
    const inv = rows[0];
    if (!inv) {
      throw Errors.notFound('Invitation not found');
    }

    const ua = String(req.headers['user-agent'] || '');
    const ip = req.ip || 'unknown';
    const visitorHash = hashDailyVisitor(ip, ua);
    const referrer = String(req.body?.referrer || req.headers.referer || '').slice(0, 300) || null;
    const deviceType = detectDeviceType(ua);

    await db.insert(invitationViews).values({
      invitationId: inv.id,
      visitorHash,
      referrer,
      deviceType,
    });

    return sendSuccess(res, { tracked: true }, 201);
  })
);

publicRouter.post(
  '/:slug/rsvp',
  publicRsvpRateLimiter,
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug).trim().toLowerCase();
    const body = rsvpSubmissionSchema.parse(req.body);

    // Honeypot anti-spam rejection
    if (body.website && body.website.trim().length > 0) {
      throw Errors.badRequest('Submission flagged as automated spam.');
    }

    const db = getDb();
    const rows = await db
      .select({ id: invitations.id, status: invitations.status })
      .from(invitations)
      .where(and(eq(invitations.slug, slug), eq(invitations.status, 'published')))
      .limit(1);
    const inv = rows[0];
    if (!inv) {
      throw Errors.notFound('This invitation is not accepting RSVP responses.');
    }

    const ipHash = hashIp(req.ip || 'unknown');
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    // Guard against accidental duplicate spam submissions
    const dupes = await db
      .select({ id: rsvpResponses.id })
      .from(rsvpResponses)
      .where(
        and(
          eq(rsvpResponses.invitationId, inv.id),
          eq(rsvpResponses.guestName, body.guestName),
          eq(rsvpResponses.ipHash, ipHash),
          gt(rsvpResponses.createdAt, tenMinutesAgo)
        )
      )
      .limit(1);

    if (dupes[0]) {
      throw Errors.conflict(
        'We already received your RSVP recently. Thank you for responding!'
      );
    }

    const effectiveGuestCount = body.attendance === 'not_attending' ? 0 : body.guestCount;

    const [created] = await db
      .insert(rsvpResponses)
      .values({
        invitationId: inv.id,
        guestName: body.guestName,
        phone: body.phone || null,
        attendance: body.attendance,
        guestCount: effectiveGuestCount,
        message: body.message || null,
        ipHash,
        userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
      })
      .returning({
        id: rsvpResponses.id,
        guestName: rsvpResponses.guestName,
        attendance: rsvpResponses.attendance,
        guestCount: rsvpResponses.guestCount,
        createdAt: rsvpResponses.createdAt,
      });

    return sendSuccess(res, created, 201);
  })
);
