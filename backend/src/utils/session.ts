import crypto from 'node:crypto';
import type { CookieOptions, Response } from 'express';
import { env } from '../config/env.js';

export const SESSION_COOKIE_NAME = 'nimonton_session';

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashIp(ip: string): string {
  const secret = env.authSecret || 'nimonton-fallback';
  return crypto.createHmac('sha256', secret).update(ip).digest('hex').slice(0, 32);
}

export function hashDailyVisitor(ip: string, userAgent: string): string {
  const day = new Date().toISOString().slice(0, 10);
  const secret = env.authSecret || 'nimonton-fallback';
  return crypto
    .createHmac('sha256', secret)
    .update(`${day}:${ip}:${userAgent}`)
    .digest('hex')
    .slice(0, 32);
}

export function deriveCsrfToken(sessionId: string): string {
  const secret = env.authSecret || 'nimonton-fallback';
  return crypto.createHmac('sha256', secret).update(`csrf:${sessionId}`).digest('hex');
}

export function verifyCsrfToken(sessionId: string, providedToken: string): boolean {
  const expected = deriveCsrfToken(sessionId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(providedToken, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });
}
