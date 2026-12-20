import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { Errors } from '../utils/errors.js';
import { verifyCsrfToken } from '../utils/session.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function verifyCsrf(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  if (!req.sessionId) {
    return next(Errors.unauthorized('Authentication required'));
  }

  // Defense-in-depth Origin check in production
  if (env.isProduction) {
    const origin = req.headers.origin;
    if (origin) {
      const normalized = origin.replace(/\/+$/, '');
      if (!env.allowedOrigins.includes(normalized)) {
        return next(Errors.forbidden('Cross-origin request rejected'));
      }
    }
  }

  const providedToken = req.headers['x-csrf-token'];
  if (!providedToken || typeof providedToken !== 'string') {
    return next(Errors.forbidden('Missing CSRF security token'));
  }

  if (!verifyCsrfToken(req.sessionId, providedToken)) {
    return next(Errors.forbidden('Invalid CSRF security token'));
  }

  return next();
}
