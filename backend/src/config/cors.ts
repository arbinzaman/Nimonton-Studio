import type { CorsOptions } from 'cors';
import { env } from './env.js';

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    // Allow server-to-server requests (curl, SSR fetches, health monitors)
    if (!origin) {
      return callback(null, true);
    }

    const normalized = origin.replace(/\/+$/, '');
    if (env.allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }

    // Allow local dev origins cleanly outside production
    if (
      !env.isProduction &&
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)
    ) {
      return callback(null, true);
    }

    // Allow Vercel preview deployments matching the project slug if configured
    return callback(new Error(`Origin ${origin} is not permitted by CORS policy`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 86400,
};
