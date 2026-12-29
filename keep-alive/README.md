# Database Keep-Alive Utility (`keep-alive/`)

A standalone, zero-bloat Node.js script that sends a lightweight read query (`SELECT 1`) to **Neon PostgreSQL** once or twice a day so the free-tier database stays active and responsive.

---

## Why Is This Separated from `frontend/` and `backend/`?

This keep-alive technique is intentionally isolated inside its own `keep-alive/` folder so that:
- **`frontend/`** (Vercel) has zero extra runtime dependencies or bundle overhead.
- **`backend/`** (Express API) stays clean with no in-process `setInterval` timers that fail when serverless/free hosts sleep.
- You can run it from **GitHub Actions**, a local machine, or any external scheduler independently.

---

## Files

| File | Purpose |
| --- | --- |
| `ping-database.mjs` | Runs `SELECT 1 AS alive, current_database() AS db_name, NOW() AS server_time` with 3 cold-start retries + optional `BACKEND_HEALTH_URL` ping |
| `package.json` | Standalone ESM package with only `@neondatabase/serverless` |
| `.env.example` | Environment template (never commit `.env`!) |
| `README.md` | This guide |

Workflow file (repo root): `.github/workflows/db-keep-alive.yml`

---

## 1. Local Setup & Manual Run

```bash
cd keep-alive
npm install
cp .env.example .env
```

Edit `keep-alive/.env` and paste your Neon `DATABASE_URL` (and optionally your deployed Express `BACKEND_HEALTH_URL`).

Then test it:

```bash
npm run ping
```

Example output:

```text
[2026-12-29T12:00:00.000Z] [OK] Neon database alive=1 db=neondb server_time=... latency=142ms (attempt 1/3)
[2026-12-29T12:00:00.145Z] [DONE] Keep-alive check completed successfully.
```

> **Security:** The script never prints or logs your `DATABASE_URL` or credentials.

---

## 2. Automated Twice-Daily GitHub Actions Setup

`.github/workflows/db-keep-alive.yml` is already configured to run automatically on the **`main`** branch.

To enable it:

1. Open your GitHub repository → **Settings**.
2. Go to **Secrets and variables** → **Actions**.
3. Click **New repository secret**.
4. Add:
   - **Name:** `DATABASE_URL`
   - **Value:** Your Neon PostgreSQL connection string
5. *(Optional)* Add another secret to keep your backend warm too:
   - **Name:** `BACKEND_HEALTH_URL`
   - **Value:** `https://your-backend.onrender.com/api/v1/health`
6. Go to the **Actions** tab → **Database Keep-Alive** → **Run workflow** to test immediately.

> **Note:** GitHub Actions scheduled (`cron`) workflows run only from the repository's default branch (`main`).

---

## 3. Changing Ping Frequency

Edit the `cron` line in `.github/workflows/db-keep-alive.yml`:

| Schedule | Cron Expression | Bangladesh Time (UTC+6) |
| --- | --- | --- |
| **Twice a day (default)** | `0 6,18 * * *` | 12:00 PM & 12:00 AM daily |
| **Once a day** | `0 6 * * *` | 12:00 PM daily |
| **Every 12 hours (offset)** | `30 3,15 * * *` | 9:30 AM & 9:30 PM daily |

---

## 4. Free External Alternatives

If you prefer an external HTTP pinger instead of GitHub Actions, point it at your deployed Express backend health endpoint (`/api/v1/health`) — or a tiny endpoint that queries `SELECT 1`:

- **[cron-job.org](https://cron-job.org)** — Free scheduled HTTP pings (1x or 2x/day).
- **[UptimeRobot](https://uptimerobot.com)** — Free uptime checks & email alerts.

> Remember: Free Neon PostgreSQL projects scale to zero after inactivity and have monthly compute-hour limits. Running `SELECT 1` once or twice a day consumes negligible compute time while keeping the database warmed and verified.
