# Nimonton Studio

> A personal luxury editorial digital invitation platform built with a completely separate **Next.js App Router** frontend and **Express.js + Drizzle ORM + Neon PostgreSQL** backend.

**Repository:** https://github.com/arbinzaman/Nimonton-Studio

## Overview

Nimonton Studio is a **single-owner** digital invitation atelier inspired by fine cotton stationery and South Asian celebration traditions. There is no public signup, subscription billing, or multi-tenant SaaS bloat — one authenticated owner creates unlimited Bengali, English, and bilingual invitations with animated wax-seal envelopes, curated or uploaded background music, photo galleries, countdown timers, Google Maps links, RSVP tracking, and real-time analytics.

## Key Features

- **Single-Owner Security**: HttpOnly cookie sessions, HMAC-SHA256 CSRF protection, bcryptjs (cost 12) password hashing, login rate limiting, password change with global session revocation, and zero public registration endpoints.
- **15 Original Invitation Templates** across 10 categories (`Wedding`, `Holud`, `Reception`, `Engagement`, `Birthday`, `Anniversary`, `Baby Shower`, `Graduation`, `Corporate`, `General Events`).
- **True Bilingual System**: Independent Bengali (`Noto Serif Bengali`, `Hind Siliguri`, `Noto Sans Bengali`) and English (`Cormorant Garamond`, `Playfair Display`, `Plus Jakarta Sans`) editing with Bengali-only, English-only, and Bilingual modes.
- **Professional 3-Pane Invitation Editor**: Content/Media/Music tabs, live Desktop/Mobile/Fullscreen preview, Design Properties, Undo/Redo (`Ctrl+Z` / `Ctrl+Shift+Z`), reliable debounced autosave with serialized queue, refresh crash recovery, and unsaved-changes protection.
- **Media & Crop Studio**: Cover and gallery image uploads (Cloudinary, Cloudflare R2, or dev-only local storage) with interactive focal-point cropping and zoom.
- **Music Studio**: Personal MP3 uploads with progress bar & duration extraction + 8 original CC0 royalty-cleared built-in ambient instrumental tracks (`Romantic`, `Wedding`, `Bengali Traditional`, `Piano`, `Classical`, `Celebration`, `Cinematic`, `Birthday`). Mobile-safe audio unlock triggered on envelope opening.
- **Publishing & Public Experience (`/i/[slug]`)**: Draft/Published/Archived lifecycle, strict privacy for drafts/archives, animated wax-seal envelope opening, live countdown (with Bengali numerals), gallery lightbox, Google Maps link, WhatsApp & native sharing, and full Open Graph/SEO metadata.
- **Guest RSVP & Real Analytics**: Honeypot anti-spam, IP rate limiting, duplicate submission window guard, real SQL analytics overview & per-invitation 14-day view charts, searchable/filterable guest tables, and formula-safe CSV export.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Radix UI (shadcn-style), Framer Motion, Lucide React, React Hook Form, Zod, TanStack Query |
| Backend | Node.js (≥20), Express.js, TypeScript, Drizzle ORM, Zod, bcryptjs, Helmet, CORS, Morgan, Multer |
| Database | Neon Serverless PostgreSQL |
| Media Storage | Cloudinary or Cloudflare R2 (local disk strictly for development/testing) |
| Testing | Vitest, Supertest, PGlite (real PostgreSQL running generated Drizzle migrations) |
| Deployment | Vercel (frontend, root: `frontend`), Render or Railway (backend, root: `backend`) |

## Project Structure

```text
├── frontend/          # Next.js App Router frontend (independent app)
├── backend/           # Express.js REST API + Drizzle ORM (independent app)
├── keep-alive/        # Standalone Neon DB keep-alive script + README
├── .github/workflows/ # Twice-daily DB keep-alive GitHub Action
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   └── PROJECT_PROGRESS.md
├── render.yaml        # Render deployment blueprint for backend
├── .gitignore
├── package.json
└── README.md
```

## Local Development

### Run Backend
```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, AUTH_SECRET, OWNER_EMAIL, OWNER_PASSWORD
npm install
npm run build
npm run db:migrate
npm run owner:setup
npm run seed:all
npm run dev
```

### Run Frontend (in another terminal)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Production Build

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm run build
npm start
```

## GitHub Update Workflow

```bash
git add .
git commit -m "update: application improvements"
git push origin main
```

## Vercel CLI Deployment (Frontend Only)

```bash
npm install -g vercel
vercel login
cd frontend
vercel
vercel --prod
```

> **Important:** Always run Vercel commands from the `frontend/` directory (or link the Vercel project with **Root Directory: `frontend`**). Never deploy the Express backend to Vercel with these commands.

## Environment Variables

### Frontend (`frontend/.env.example`)
| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express backend REST API base URL (must include `/api/v1`) |
| `NEXT_PUBLIC_APP_URL` | Public URL of this Next.js frontend (used for Open Graph & share URLs) |

### Backend (`backend/.env.example`)
| Variable | Description |
| --- | --- |
| `PORT` | HTTP port (default `4000`) |
| `NODE_ENV` | `development`, `production`, or `test` |
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=require`) |
| `AUTH_SECRET` | Random secret ≥32 chars for CSRF HMAC & IP hashing |
| `SESSION_TTL_DAYS` | Session lifetime in days (default `14`) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated |
| `OWNER_EMAIL` / `OWNER_NAME` / `OWNER_PASSWORD` | Used only by `npm run owner:setup` and `npm run owner:reset-password` |
| `STORAGE_PROVIDER` | `cloudinary`, `r2`, or `local` (`local` is disabled in production) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Required when `STORAGE_PROVIDER=cloudinary` |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` | Required when `STORAGE_PROVIDER=r2` |
| `BACKEND_PUBLIC_URL` | Public base URL of backend (used for dev local uploads) |

## Database Keep-Alive (Free-Tier Neon)

A standalone, separated utility in [`keep-alive/`](keep-alive/README.md) runs a lightweight `SELECT 1` ping against Neon PostgreSQL twice daily via GitHub Actions (`.github/workflows/db-keep-alive.yml`) so the free database stays active. See [keep-alive/README.md](keep-alive/README.md) for local testing and GitHub Secret setup.

## Documentation Index

- [Architecture Guide](docs/ARCHITECTURE.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema & Recovery](docs/DATABASE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Project Progress Log](docs/PROJECT_PROGRESS.md)
