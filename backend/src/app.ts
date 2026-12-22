import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { corsOptions } from './config/cors.js';
import { httpLogger } from './config/logger.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { apiGeneralRateLimiter } from './middleware/rateLimit.middleware.js';
import { sendSuccess } from './utils/response.js';
import { checkDatabaseHealth } from './database/index.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { settingsRouter } from './modules/settings/settings.routes.js';
import { templatesRouter } from './modules/templates/templates.routes.js';
import { invitationsRouter } from './modules/invitations/invitations.routes.js';
import { mediaRouter } from './modules/media/media.routes.js';
import { musicRouter } from './modules/music/music.routes.js';
import { publicRouter } from './modules/public/public.routes.js';
import { rsvpRouter } from './modules/rsvp/rsvp.routes.js';
import { analyticsRouter } from './modules/analytics/analytics.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );
  app.use(cors(corsOptions));
  app.use(httpLogger);
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Serve local dev uploads ONLY outside production
  if (!env.isProduction) {
    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    app.use('/uploads', express.static(uploadsDir));
  }

  const healthHandler = async (_req: express.Request, res: express.Response) => {
    const dbStatus = await checkDatabaseHealth();
    return sendSuccess(res, {
      status: 'ok',
      service: 'nimonton-studio-api',
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: dbStatus,
      storageProvider: env.STORAGE_PROVIDER,
    });
  };

  app.get('/health', healthHandler);
  app.get('/api/v1/health', healthHandler);

  app.use('/api/v1', apiGeneralRateLimiter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/settings', settingsRouter);
  app.use('/api/v1/templates', templatesRouter);
  app.use('/api/v1/invitations', invitationsRouter);
  app.use('/api/v1/media', mediaRouter);
  app.use('/api/v1/music', musicRouter);
  app.use('/api/v1/public', publicRouter);
  app.use('/api/v1/analytics', analyticsRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1', rsvpRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
