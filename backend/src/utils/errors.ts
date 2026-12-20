export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    code = 'APP_ERROR',
    details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export const Errors = {
  badRequest: (message: string, details?: unknown) =>
    new AppError(400, message, 'BAD_REQUEST', details),
  unauthorized: (message = 'Authentication required') =>
    new AppError(401, message, 'UNAUTHORIZED'),
  forbidden: (message = 'Access forbidden') =>
    new AppError(403, message, 'FORBIDDEN'),
  notFound: (message = 'Resource not found') =>
    new AppError(404, message, 'NOT_FOUND'),
  conflict: (message: string, details?: unknown) =>
    new AppError(409, message, 'CONFLICT', details),
  tooManyRequests: (message = 'Too many requests, please try again later') =>
    new AppError(429, message, 'RATE_LIMITED'),
  serviceUnavailable: (message: string) =>
    new AppError(503, message, 'SERVICE_UNAVAILABLE'),
  internal: (message = 'An unexpected server error occurred') =>
    new AppError(500, message, 'INTERNAL_ERROR'),
};
