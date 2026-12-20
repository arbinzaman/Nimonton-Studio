import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().optional().default(''),
  AUTH_SECRET: z.string().optional().default(''),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().max(90).default(14),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  OWNER_EMAIL: z.string().optional().default(''),
  OWNER_NAME: z.string().optional().default('Studio Owner'),
  OWNER_PASSWORD: z.string().optional().default(''),
  STORAGE_PROVIDER: z.enum(['cloudinary', 'r2', 'local']).default('local'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  R2_ACCOUNT_ID: z.string().optional().default(''),
  R2_ACCESS_KEY_ID: z.string().optional().default(''),
  R2_SECRET_ACCESS_KEY: z.string().optional().default(''),
  R2_BUCKET_NAME: z.string().optional().default(''),
  R2_PUBLIC_URL: z.string().optional().default(''),
  BACKEND_PUBLIC_URL: z.string().default('http://localhost:4000'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsed.data;

export const env = {
  ...rawEnv,
  isProduction: rawEnv.NODE_ENV === 'production',
  isTest: rawEnv.NODE_ENV === 'test',
  allowedOrigins: rawEnv.FRONTEND_URL.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  authSecret:
    rawEnv.AUTH_SECRET ||
    (rawEnv.NODE_ENV === 'production'
      ? ''
      : 'nimonton-dev-ephemeral-secret-change-in-production-0123456789'),
};

export function validateProductionEnv(): string[] {
  const warnings: string[] = [];
  if (!env.isProduction) return warnings;

  if (!env.DATABASE_URL) {
    warnings.push('DATABASE_URL is not configured.');
  }
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) {
    warnings.push('AUTH_SECRET must be at least 32 characters in production.');
  }
  if (env.STORAGE_PROVIDER === 'local') {
    warnings.push('STORAGE_PROVIDER=local is disallowed in production; set cloudinary or r2.');
  }
  if (
    env.STORAGE_PROVIDER === 'cloudinary' &&
    (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET)
  ) {
    warnings.push('Cloudinary credentials are incomplete.');
  }
  if (
    env.STORAGE_PROVIDER === 'r2' &&
    (!env.R2_ACCOUNT_ID ||
      !env.R2_ACCESS_KEY_ID ||
      !env.R2_SECRET_ACCESS_KEY ||
      !env.R2_BUCKET_NAME ||
      !env.R2_PUBLIC_URL)
  ) {
    warnings.push('Cloudflare R2 credentials are incomplete.');
  }
  return warnings;
}
