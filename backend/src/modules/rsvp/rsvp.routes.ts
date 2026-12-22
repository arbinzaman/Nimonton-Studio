import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { invitations, rsvpResponses } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { toCsv } from '../../utils/csv.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';

export const rsvpRouter = Router();

// All RSVPs across all invitations
rsvpRouter.get(
  '/rsvps',
  requireOwner,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const search = String(req.query.search || '').trim().toLowerCase();
    const attendance = String(req.query.attendance || '').trim();
    const invitationId = String(req.query.invitationId || '').trim();

    const isAdmin = req.owner!.role === 'admin';
    let rows = isAdmin
      ? await db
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
          .orderBy(desc(rsvpResponses.createdAt))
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
          .where(eq(invitations.ownerId, req.owner!.id))
          .orderBy(desc(rsvpResponses.createdAt));

    if (invitationId) {
      if (!isValidUuid(invitationId)) throw Errors.badRequest('Invalid invitationId');
      rows = rows.filter((r) => r.invitationId === invitationId);
    }
    if (attendance && ['attending', 'not_attending', 'maybe'].includes(attendance)) {
      rows = rows.filter((r) => r.attendance === attendance);
    }
    if (search) {
      rows = rows.filter((r) =>
        `${r.guestName} ${r.phone || ''} ${r.message || ''} ${r.invitationTitle}`
          .toLowerCase()
          .includes(search)
      );
    }

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

// Export all RSVPs as CSV
rsvpRouter.get(
  '/rsvps/export',
  requireOwner,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const isAdmin = req.owner!.role === 'admin';
    const rows = isAdmin
      ? await db
          .select({
            invitationTitle: invitations.title,
            guestName: rsvpResponses.guestName,
            phone: rsvpResponses.phone,
            attendance: rsvpResponses.attendance,
            guestCount: rsvpResponses.guestCount,
            message: rsvpResponses.message,
            createdAt: rsvpResponses.createdAt,
          })
          .from(rsvpResponses)
          .innerJoin(invitations, eq(rsvpResponses.invitationId, invitations.id))
          .orderBy(desc(rsvpResponses.createdAt))
      : await db
          .select({
            invitationTitle: invitations.title,
            guestName: rsvpResponses.guestName,
            phone: rsvpResponses.phone,
            attendance: rsvpResponses.attendance,
            guestCount: rsvpResponses.guestCount,
            message: rsvpResponses.message,
            createdAt: rsvpResponses.createdAt,
          })
          .from(rsvpResponses)
          .innerJoin(invitations, eq(rsvpResponses.invitationId, invitations.id))
          .where(eq(invitations.ownerId, req.owner!.id))
          .orderBy(desc(rsvpResponses.createdAt));

    const csv = toCsv(
      ['Invitation', 'Guest Name', 'Phone', 'Attendance', 'Guests', 'Message', 'Submitted At'],
      rows.map((r) => [
        r.invitationTitle,
        r.guestName,
        r.phone ?? '',
        r.attendance,
        r.guestCount,
        r.message ?? '',
        r.createdAt.toISOString(),
      ])
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="nimonton-all-rsvps.csv"');
    return res.send(csv);
  })
);

// RSVPs for a specific invitation
rsvpRouter.get(
  '/invitations/:id/rsvps',
  requireOwner,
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
      throw Errors.forbidden('You do not have access to these RSVPs.');
    }

    const search = String(req.query.search || '').trim().toLowerCase();
    const attendance = String(req.query.attendance || '').trim();

    let rows = await db
      .select({
        id: rsvpResponses.id,
        invitationId: rsvpResponses.invitationId,
        guestName: rsvpResponses.guestName,
        phone: rsvpResponses.phone,
        attendance: rsvpResponses.attendance,
        guestCount: rsvpResponses.guestCount,
        message: rsvpResponses.message,
        createdAt: rsvpResponses.createdAt,
      })
      .from(rsvpResponses)
      .where(eq(rsvpResponses.invitationId, id))
      .orderBy(desc(rsvpResponses.createdAt));

    if (attendance && ['attending', 'not_attending', 'maybe'].includes(attendance)) {
      rows = rows.filter((r) => r.attendance === attendance);
    }
    if (search) {
      rows = rows.filter((r) =>
        `${r.guestName} ${r.phone || ''} ${r.message || ''}`.toLowerCase().includes(search)
      );
    }

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

// Export CSV for a specific invitation
rsvpRouter.get(
  '/invitations/:id/rsvps/export',
  requireOwner,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) throw Errors.badRequest('Invalid invitation ID');

    const db = getDb();
    const invRows = await db
      .select({ id: invitations.id, slug: invitations.slug, ownerId: invitations.ownerId })
      .from(invitations)
      .where(eq(invitations.id, id))
      .limit(1);
    const inv = invRows[0];
    if (!inv) throw Errors.notFound('Invitation not found');
    if (req.owner!.role !== 'admin' && inv.ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have access to export these RSVPs.');
    }

    const rows = await db
      .select({
        guestName: rsvpResponses.guestName,
        phone: rsvpResponses.phone,
        attendance: rsvpResponses.attendance,
        guestCount: rsvpResponses.guestCount,
        message: rsvpResponses.message,
        createdAt: rsvpResponses.createdAt,
      })
      .from(rsvpResponses)
      .where(eq(rsvpResponses.invitationId, id))
      .orderBy(desc(rsvpResponses.createdAt));

    const csv = toCsv(
      ['Guest Name', 'Phone', 'Attendance', 'Guests', 'Message', 'Submitted At'],
      rows.map((r) => [
        r.guestName,
        r.phone ?? '',
        r.attendance,
        r.guestCount,
        r.message ?? '',
        r.createdAt.toISOString(),
      ])
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="rsvps-${inv.slug}.csv"`);
    return res.send(csv);
  })
);

rsvpRouter.delete(
  '/rsvps/:rsvpId',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const rsvpId = String(req.params.rsvpId);
    if (!isValidUuid(rsvpId)) throw Errors.badRequest('Invalid RSVP ID');
    const db = getDb();
    const existing = await db
      .select({ id: rsvpResponses.id, ownerId: invitations.ownerId })
      .from(rsvpResponses)
      .innerJoin(invitations, eq(rsvpResponses.invitationId, invitations.id))
      .where(eq(rsvpResponses.id, rsvpId))
      .limit(1);
    if (!existing[0]) throw Errors.notFound('RSVP response not found');
    if (req.owner!.role !== 'admin' && existing[0].ownerId !== req.owner!.id) {
      throw Errors.forbidden('You do not have permission to delete this RSVP.');
    }

    await db.delete(rsvpResponses).where(eq(rsvpResponses.id, rsvpId));
    return sendSuccess(res, { deleted: true, id: rsvpId });
  })
);
