import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [2000, 5000];
const HEALTH_TIMEOUT_MS = 15000;

/**
 * Tiny zero-dependency .env loader so the script works locally with keep-alive/.env
 * without overriding variables already injected by GitHub Actions or your shell.
 */
function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function log(level, message) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] ${message}`);
}

async function pingDatabase(databaseUrl) {
  const sql = neon(databaseUrl);

  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const started = Date.now();
    try {
      const rows = await sql`
        SELECT 1 AS alive, current_database() AS db_name, NOW() AS server_time
      `;
      const latencyMs = Date.now() - started;
      const row = rows[0] ?? {};
      log(
        'OK',
        `Neon database alive=${row.alive ?? 1} db=${row.db_name ?? 'unknown'} server_time=${row.server_time ?? 'n/a'} latency=${latencyMs}ms (attempt ${attempt}/${MAX_ATTEMPTS})`
      );
      return;
    } catch (err) {
      lastError = err;
      const latencyMs = Date.now() - started;
      const safeMsg = err instanceof Error ? err.message : String(err);
      log(
        'WARN',
        `Database ping attempt ${attempt}/${MAX_ATTEMPTS} failed after ${latencyMs}ms: ${safeMsg}`
      );
      if (attempt < MAX_ATTEMPTS) {
        const delay = RETRY_DELAYS_MS[attempt - 1] ?? 5000;
        log('INFO', `Retrying in ${delay}ms (waiting for cold-start wake-up)...`);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

async function pingBackendHealth(healthUrl) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'User-Agent': 'nimonton-db-keep-alive/1.0' },
    });
    const latencyMs = Date.now() - started;
    if (res.ok) {
      log('OK', `Backend health endpoint responded HTTP ${res.status} in ${latencyMs}ms`);
    } else {
      log('WARN', `Backend health endpoint responded HTTP ${res.status} in ${latencyMs}ms`);
    }
  } catch (err) {
    const latencyMs = Date.now() - started;
    const safeMsg = err instanceof Error ? err.message : String(err);
    log('WARN', `Optional backend health ping failed after ${latencyMs}ms: ${safeMsg}`);
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  loadLocalEnv();

  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  const backendHealthUrl = (process.env.BACKEND_HEALTH_URL || '').trim();

  if (!databaseUrl) {
    log(
      'ERROR',
      'DATABASE_URL is not set. Copy keep-alive/.env.example to keep-alive/.env (or add DATABASE_URL to GitHub Actions Secrets) and retry.'
    );
    process.exit(1);
  }

  await pingDatabase(databaseUrl);

  if (backendHealthUrl) {
    await pingBackendHealth(backendHealthUrl);
  }

  log('DONE', 'Keep-alive check completed successfully.');
}

main().catch((err) => {
  const safeMsg = err instanceof Error ? err.message : String(err);
  log('FATAL', `Keep-alive check failed: ${safeMsg}`);
  process.exit(1);
});
