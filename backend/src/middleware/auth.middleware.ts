import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb } from '../database/index.js';
import { owner, ownerSessions } from '../database/schema/index.js';
import { Errors } from '../utils/errors.js';
import { hashSessionToken, SESSION_COOKIE_NAME } from '../utils/session.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireOwner = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== 'string') {
      throw Errors.unauthorized('Please sign in to access Nimonton Studio.');
    }

    const tokenHash = hashSessionToken(rawToken);
    const db = getDb();

    const rows = await db
      .select({
        sessionId: ownerSessions.id,
        ownerId: owner.id,
        email: owner.email,
        name: owner.name,
        phone: owner.phone,
        role: owner.role,
      })
      .from(ownerSessions)
      .innerJoin(owner, eq(ownerSessions.ownerId, owner.id))
      .where(
        and(
          eq(ownerSessions.tokenHash, tokenHash),
          isNull(ownerSessions.revokedAt),
          gt(ownerSessions.expiresAt, new Date())
        )
      )
      .limit(1);

    const match = rows[0];
    if (!match) {
      throw Errors.unauthorized('Your session has expired or is invalid. Please sign in again.');
    }

    req.sessionId = match.sessionId;
    req.owner = {
      id: match.ownerId,
      email: match.email,
      name: match.name,
      phone: match.phone,
      role: match.role || 'user',
    };

    next();
  }
);

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.owner || req.owner.role !== 'admin') {
    return next(Errors.forbidden('Admin privileges are required for this action.'));
  }
  return next();
};
