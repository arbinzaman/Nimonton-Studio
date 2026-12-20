import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { AppError } from '../utils/errors.js';
import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`);
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err instanceof ZodError) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Request validation failed', {
      fields: err.flatten().fieldErrors,
    });
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size'
        : err.message;
    return sendError(res, 400, 'UPLOAD_ERROR', message);
  }

  if (err instanceof Error && err.message.includes('CORS policy')) {
    return sendError(res, 403, 'CORS_FORBIDDEN', err.message);
  }

  // Postgres unique constraint violation (Drizzle wraps pg error codes)
  const pgCode =
    (err as { code?: string; cause?: { code?: string } })?.code ??
    (err as { cause?: { code?: string } })?.cause?.code;
  if (pgCode === '23505') {
    return sendError(res, 409, 'CONFLICT', 'A record with this unique value already exists');
  }
  if (pgCode === '22P02') {
    return sendError(res, 400, 'INVALID_INPUT', 'Invalid identifier or data format');
  }

  logger.error('Unhandled error', {
    method: req.method,
    path: req.originalUrl,
    message: err instanceof Error ? err.message : String(err),
    stack: !env.isProduction && err instanceof Error ? err.stack : undefined,
  });

  return sendError(
    res,
    500,
    'INTERNAL_ERROR',
    env.isProduction
      ? 'An unexpected server error occurred'
      : err instanceof Error
        ? err.message
        : 'Internal server error'
  );
}
