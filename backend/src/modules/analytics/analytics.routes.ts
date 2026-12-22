import { Router } from 'express';
import { desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { invitations, invitationViews, rsvpResponses } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { requireOwner } from '../../middleware/auth.middleware.js';

export const analyticsRouter = Router();

analyticsRouter.use(requireOwner);

analyticsRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const isAdmin = req.owner!.role === 'admin';

    const allInvitations = isAdmin
      ? await db.select().from(invitations)
      : await db.select().from(invitations).where(eq(invitations.ownerId, req.owner!.id));
    const totalInvitations = allInvitations.length;
    const publishedInvitations = allInvitations.filter((i) => i.status === 'published').length;
    const draftInvitations = allInvitations.filter((i) => i.status === 'draft').length;
    const archivedInvitations = allInvitations.filter((i) => i.status === 'archived').length;
    const invIds = allInvitations.map((i) => i.id);

    const viewStats =
      invIds.length === 0
        ? [{ totalViews: 0, uniqueVisitors: 0 }]
        : await db
            .select({
              totalViews: sql<number>`count(*)::int`,
              uniqueVisitors: sql<number>`count(distinct ${invitationViews.visitorHash})::int`,
            })
            .from(invitationViews)
            .where(inArray(invitationViews.invitationId, invIds));

    const allRsvps =
      invIds.length === 0
        ? []
        : await db
            .select({
              id: rsvpResponses.id,
              invitationId: rsvpResponses.invitationId,
              invitationTitle: invitations.title,
              invitationSlug: invitations.slug,
              guestName: rsvpResponses.guestName,
              phone: rsvpResponses.phone,
              attendance: rsvpResponses.attendance,
              guestCount: rsvpResponses.guestCount,
              message: rsvpResponses.message,
              createdAt: rsvpResponses.createdAt,
            })
            .from(rsvpResponses)
            .innerJoin(invitations, eq(rsvpResponses.invitationId, invitations.id))
            .where(inArray(rsvpResponses.invitationId, invIds))
            .orderBy(desc(rsvpResponses.createdAt));

    const totalRsvps = allRsvps.length;
    const attendingRows = allRsvps.filter((r) => r.attendance === 'attending');
    const attending = attendingRows.length;
    const attendingHeadcount = attendingRows.reduce((sum, r) => sum + (r.guestCount || 0), 0);
    const notAttending = allRsvps.filter((r) => r.attendance === 'not_attending').length;
    const maybe = allRsvps.filter((r) => r.attendance === 'maybe').length;

    const viewsByInv = await db
      .select({
        invitationId: invitationViews.invitationId,
        count: sql<number>`count(*)::int`,
      })
      .from(invitationViews)
      .groupBy(invitationViews.invitationId);

    const rsvpsByInv = await db
      .select({
        invitationId: rsvpResponses.invitationId,
        count: sql<number>`count(*)::int`,
      })
      .from(rsvpResponses)
      .groupBy(rsvpResponses.invitationId);

    const viewMap = new Map(viewsByInv.map((v) => [v.invitationId, v.count]));
    const rsvpMap = new Map(rsvpsByInv.map((r) => [r.invitationId, r.count]));

    const topInvitations = allInvitations
      .map((inv) => ({
        id: inv.id,
        title: inv.title,
        slug: inv.slug,
        status: inv.status,
        viewCount: viewMap.get(inv.id) ?? 0,
        rsvpCount: rsvpMap.get(inv.id) ?? 0,
      }))
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 6);

    return sendSuccess(res, {
      totalInvitations,
      publishedInvitations,
      draftInvitations,
      archivedInvitations,
      totalViews: viewStats[0]?.totalViews ?? 0,
      estimatedUniqueVisitors: viewStats[0]?.uniqueVisitors ?? 0,
      totalRsvps,
      attending,
      attendingHeadcount,
      notAttending,
      maybe,
      recentRsvps: allRsvps.slice(0, 8),
      topInvitations,
    });
  })
);

analyticsRouter.get(
  '/invitations/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) throw Errors.badRequest('Invalid invitation ID');

    const db = getDb();
    const inv = await db
      .select({ id: invitations.id, ownerId: invitations.ownerId })
      .from(invitations)
      .where(eq(invitations.id, id))
      .limit(1);
    if (!inv[0]) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && inv[0].ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have access to this invitation analytics.');
    }

    const views = await db
      .select({
        visitorHash: invitationViews.visitorHash,
        deviceType: invitationViews.deviceType,
        viewedAt: invitationViews.viewedAt,
      })
      .from(invitationViews)
      .where(eq(invitationViews.invitationId, id));

    const rsvps = await db
      .select({
        attendance: rsvpResponses.attendance,
        guestCount: rsvpResponses.guestCount,
      })
      .from(rsvpResponses)
      .where(eq(rsvpResponses.invitationId, id));

    const uniqueVisitors = new Set(views.map((v) => v.visitorHash)).size;

    const deviceCounts = new Map<string, number>();
    const dayCounts = new Map<string, number>();
    for (const v of views) {
      deviceCounts.set(v.deviceType, (deviceCounts.get(v.deviceType) ?? 0) + 1);
      const day = v.viewedAt.toISOString().slice(0, 10);
      dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
    }

    const viewsByDay = Array.from(dayCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date, views: count }));

    const deviceBreakdown = Array.from(deviceCounts.entries()).map(([deviceType, count]) => ({
      deviceType,
      count,
    }));

    const attendingRows = rsvps.filter((r) => r.attendance === 'attending');

    return sendSuccess(res, {
      invitationId: id,
      totalViews: views.length,
      estimatedUniqueVisitors: uniqueVisitors,
      totalRsvps: rsvps.length,
      attending: attendingRows.length,
      attendingHeadcount: attendingRows.reduce((s, r) => s + (r.guestCount || 0), 0),
      notAttending: rsvps.filter((r) => r.attendance === 'not_attending').length,
      maybe: rsvps.filter((r) => r.attendance === 'maybe').length,
      viewsByDay,
      deviceBreakdown,
    });
  })
);
