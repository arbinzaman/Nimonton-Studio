import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { sendError } from '../utils/response.js';

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 100 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'RATE_LIMITED',
      'Too many login attempts. Please wait 15 minutes and try again.'
    );
  },
});

export const publicRsvpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 100 : 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'RATE_LIMITED',
      'Too many RSVP submissions from this connection. Please try again later.'
    );
  },
});

export const publicViewRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: env.isTest ? 200 : 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(res, 429, 'RATE_LIMITED', 'View tracking rate limit reached.');
  },
});

export const apiGeneralRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: env.isTest ? 1000 : 180,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(res, 429, 'RATE_LIMITED', 'Too many requests, please slow down.');
  },
});
