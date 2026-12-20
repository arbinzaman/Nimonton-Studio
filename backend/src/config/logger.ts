import morgan from 'morgan';
import { env } from './env.js';

export const httpLogger = morgan(env.isProduction ? 'combined' : 'dev', {
  skip: () => env.isTest,
});

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    if (env.isTest) return;
    console.log(JSON.stringify({ level: 'info', message, ...meta, ts: new Date().toISOString() }));
  },
  warn(message: string, meta?: Record<string, unknown>) {
    if (env.isTest) return;
    console.warn(JSON.stringify({ level: 'warn', message, ...meta, ts: new Date().toISOString() }));
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(JSON.stringify({ level: 'error', message, ...meta, ts: new Date().toISOString() }));
  },
};
