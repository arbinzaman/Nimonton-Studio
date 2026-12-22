import { Router } from 'express';
import { desc, eq, sql } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { invitations, owner } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { requireAdmin, requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';

export const adminRouter = Router();

adminRouter.use(requireOwner, requireAdmin);

adminRouter.get(
  '/payments',
  asyncHandler(async (_req, res) => {
    const db = getDb();

    const rows = await db
      .select({
        id: invitations.id,
        title: invitations.title,
        slug: invitations.slug,
        status: invitations.status,
        paymentStatus: invitations.paymentStatus,
        paymentAmountBdt: invitations.paymentAmountBdt,
        paymentRef: invitations.paymentRef,
        paymentNote: invitations.paymentNote,
        paidAt: invitations.paidAt,
        createdAt: invitations.createdAt,
        updatedAt: invitations.updatedAt,
        ownerId: owner.id,
        ownerName: owner.name,
        ownerEmail: owner.email,
        ownerPhone: owner.phone,
      })
      .from(invitations)
      .leftJoin(owner, eq(invitations.ownerId, owner.id))
      .orderBy(
        sql`CASE WHEN ${invitations.paymentStatus} = 'pending_verification' THEN 0 WHEN ${invitations.paymentStatus} = 'unpaid' THEN 1 ELSE 2 END`,
        desc(invitations.updatedAt)
      );

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

adminRouter.post(
  '/invitations/:id/approve-payment',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const existing = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, id)).limit(1);
    if (!existing[0]) {
      throw Errors.notFound('Invitation not found');
    }

    const [updated] = await db
      .update(invitations)
      .set({
        paymentStatus: 'paid',
        paidAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, id))
      .returning();

    return sendSuccess(res, updated);
  })
);

adminRouter.post(
  '/invitations/:id/reject-payment',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid invitation ID');
    }
    const db = getDb();
    const existing = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, id)).limit(1);
    if (!existing[0]) {
      throw Errors.notFound('Invitation not found');
    }

    const [updated] = await db
      .update(invitations)
      .set({
        paymentStatus: 'unpaid',
        paidAt: null,
        updatedAt: new Date(),
      })
      .where(eq(invitations.id, id))
      .returning();

    return sendSuccess(res, updated);
  })
);
