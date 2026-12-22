import { Router } from 'express';
import { z } from 'zod';
import { eq, isNull, and } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { owner, ownerSessions } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import {
  clearSessionCookie,
  deriveCsrfToken,
  generateSessionToken,
  hashIp,
  hashSessionToken,
  SESSION_COOKIE_NAME,
  setSessionCookie,
} from '../../utils/session.js';
import { env } from '../../config/env.js';
import { loginRateLimiter } from '../../middleware/rateLimit.middleware.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';

const loginSchema = z.object({
  email: z.string().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().trim().email('Please provide a valid email address'),
  phone: z.string().trim().max(30, 'Phone number is too long').optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password is too long'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters long')
    .max(128, 'Password is too long'),
});

export const authRouter = Router();

// Public SaaS user registration (assigns 'user' role; per-card publishing requires ৳600 WhatsApp verification)
authRouter.post(
  '/register',
  loginRateLimiter,
  asyncHandler(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const normalizedEmail = body.email.trim().toLowerCase();
    const db = getDb();

    const existing = await db
      .select({ id: owner.id })
      .from(owner)
      .where(eq(owner.email, normalizedEmail))
      .limit(1);

    if (existing[0]) {
      throw Errors.conflict('An account with this email already exists. Please sign in.');
    }

    const passwordHash = await hashPassword(body.password);
    const [created] = await db
      .insert(owner)
      .values({
        email: normalizedEmail,
        name: body.name,
        phone: body.phone ? body.phone.trim() : null,
        role: 'user',
        passwordHash,
        lastLoginAt: new Date(),
      })
      .returning({
        id: owner.id,
        email: owner.email,
        name: owner.name,
        phone: owner.phone,
        role: owner.role,
        lastLoginAt: owner.lastLoginAt,
      });

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

    const [session] = await db
      .insert(ownerSessions)
      .values({
        ownerId: created.id,
        tokenHash,
        userAgent: (req.headers['user-agent'] || '').slice(0, 300),
        ipHash: hashIp(req.ip || 'unknown'),
        expiresAt,
      })
      .returning({ id: ownerSessions.id });

    setSessionCookie(res, rawToken);
    const csrfToken = deriveCsrfToken(session.id);

    return sendSuccess(
      res,
      {
        owner: {
          id: created.id,
          email: created.email,
          name: created.name,
          phone: created.phone,
          role: created.role,
          lastLoginAt: created.lastLoginAt?.toISOString() ?? new Date().toISOString(),
        },
        csrfToken,
      },
      201
    );
  })
);

authRouter.post(
  '/login',
  loginRateLimiter,
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const normalizedEmail = body.email.trim().toLowerCase();
    const db = getDb();

    const rows = await db
      .select()
      .from(owner)
      .where(eq(owner.email, normalizedEmail))
      .limit(1);

    const ownerRecord = rows[0];
    if (!ownerRecord) {
      // Constant-ish work so account existence is less obvious
      await verifyPassword(
        body.password,
        '$2a$12$abcdefghijklmnopqrstuv123456789012345678901234567890'
      ).catch(() => false);
      throw Errors.unauthorized('Invalid email or password.');
    }

    const valid = await verifyPassword(body.password, ownerRecord.passwordHash);
    if (!valid) {
      throw Errors.unauthorized('Invalid email or password.');
    }

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

    const [session] = await db
      .insert(ownerSessions)
      .values({
        ownerId: ownerRecord.id,
        tokenHash,
        userAgent: (req.headers['user-agent'] || '').slice(0, 300),
        ipHash: hashIp(req.ip || 'unknown'),
        expiresAt,
      })
      .returning({ id: ownerSessions.id });

    await db
      .update(owner)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(owner.id, ownerRecord.id));

    setSessionCookie(res, rawToken);
    const csrfToken = deriveCsrfToken(session.id);

    return sendSuccess(res, {
      owner: {
        id: ownerRecord.id,
        email: ownerRecord.email,
        name: ownerRecord.name,
        phone: ownerRecord.phone,
        role: ownerRecord.role,
        lastLoginAt: new Date().toISOString(),
      },
      csrfToken,
    });
  })
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (rawToken && typeof rawToken === 'string') {
      const tokenHash = hashSessionToken(rawToken);
      const db = getDb();
      await db
        .update(ownerSessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(ownerSessions.tokenHash, tokenHash), isNull(ownerSessions.revokedAt)));
    }
    clearSessionCookie(res);
    return sendSuccess(res, { loggedOut: true });
  })
);

authRouter.get(
  '/me',
  requireOwner,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const rows = await db
      .select({
        id: owner.id,
        email: owner.email,
        name: owner.name,
        phone: owner.phone,
        role: owner.role,
        lastLoginAt: owner.lastLoginAt,
      })
      .from(owner)
      .where(eq(owner.id, req.owner!.id))
      .limit(1);

    const ownerRecord = rows[0];
    if (!ownerRecord) {
      throw Errors.unauthorized('Owner account not found');
    }

    const csrfToken = deriveCsrfToken(req.sessionId!);
    return sendSuccess(res, {
      owner: ownerRecord,
      csrfToken,
    });
  })
);

authRouter.post(
  '/change-password',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const body = changePasswordSchema.parse(req.body);
    const db = getDb();

    const rows = await db
      .select()
      .from(owner)
      .where(eq(owner.id, req.owner!.id))
      .limit(1);

    const ownerRecord = rows[0];
    if (!ownerRecord) {
      throw Errors.notFound('Owner account not found');
    }

    const valid = await verifyPassword(body.currentPassword, ownerRecord.passwordHash);
    if (!valid) {
      throw Errors.unauthorized('Current password is incorrect');
    }

    const newHash = await hashPassword(body.newPassword);
    await db
      .update(owner)
      .set({ passwordHash: newHash, updatedAt: new Date() })
      .where(eq(owner.id, ownerRecord.id));

    // Revoke all existing sessions and issue a fresh session
    await db
      .update(ownerSessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(ownerSessions.ownerId, ownerRecord.id), isNull(ownerSessions.revokedAt)));

    const rawToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
    const [freshSession] = await db
      .insert(ownerSessions)
      .values({
        ownerId: ownerRecord.id,
        tokenHash: hashSessionToken(rawToken),
        userAgent: (req.headers['user-agent'] || '').slice(0, 300),
        ipHash: hashIp(req.ip || 'unknown'),
        expiresAt,
      })
      .returning({ id: ownerSessions.id });

    setSessionCookie(res, rawToken);
    return sendSuccess(res, {
      passwordUpdated: true,
      csrfToken: deriveCsrfToken(freshSession.id),
    });
  })
);
