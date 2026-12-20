# Deployment Guide — Nimonton Studio

Nimonton Studio deploys as two independent services:
- **Frontend (Next.js)**: Vercel (`Root Directory: frontend`)
- **Backend (Express.js)**: Render or Railway (`Root Directory: backend`)
- **Database**: Neon Serverless PostgreSQL
- **Media Storage**: Cloudinary or Cloudflare R2

---

## 1. Set Up Neon PostgreSQL

1. Create a project at https://neon.tech.
2. Copy the pooled connection string (`postgresql://...?sslmode=require`).
3. Store it as `DATABASE_URL` in your backend environment.
4. Run migrations & seeds once:
   ```bash
   cd backend
   npm install
   npm run build
   npm run db:migrate
   npm run owner:setup
   npm run seed:all
   ```

## 2. Configure Media Storage (Pick One)

### Option A: Cloudinary
1. Sign up at https://cloudinary.com.
2. Set in backend env:
   - `STORAGE_PROVIDER=cloudinary`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Option B: Cloudflare R2
1. Create a bucket in Cloudflare R2 and enable public access (custom domain or `r2.dev`).
2. Create an R2 API token with Read/Write permissions.
3. Set in backend env:
   - `STORAGE_PROVIDER=r2`
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`

## 3. Deploy Express Backend (Render or Railway)

### Render (Blueprint ready: `render.yaml`)
1. Connect `https://github.com/arbinzaman/Nimonton-Studio` in Render.
2. Choose **Root Directory:** `backend`
3. **Build Command:** `npm install && npm run build`
4. **Start Command:** `npm start`
5. **Health Check Path:** `/api/v1/health`
6. Set required env vars:
   - `NODE_ENV=production`
   - `PORT=4000` (Render sets automatically)
   - `DATABASE_URL`
   - `AUTH_SECRET` (generate 48+ random hex bytes)
   - `FRONTEND_URL=https://nimonton-studio.vercel.app` (exact Vercel origin)
   - `STORAGE_PROVIDER` + corresponding credentials
   - `OWNER_EMAIL`, `OWNER_NAME`, `OWNER_PASSWORD` (for initial setup shell run)

### Railway (`backend/railway.json` included)
1. Create a new service from GitHub repo `arbinzaman/Nimonton-Studio`.
2. Set **Root Directory** to `backend`.
3. Add the same environment variables above.
4. Railway detects `backend/railway.json` automatically.

## 4. Deploy Next.js Frontend (Vercel)

1. Connect `https://github.com/arbinzaman/Nimonton-Studio` to Vercel.
2. Project Settings:
   - **Project Name:** `nimonton-studio`
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `frontend`
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
3. Environment Variables in Vercel:
   - `NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api/v1`
   - `NEXT_PUBLIC_APP_URL=https://your-frontend-domain.vercel.app`
4. After updating `NEXT_PUBLIC_API_URL` to your deployed Render/Railway URL, **redeploy** the frontend so Next.js picks up the updated environment variable.
5. Push to `main` triggers automatic production deployments; pull requests create preview deployments.

## 5. Post-Deployment Verification Checklist

- [ ] `GET https://<backend>/api/v1/health` returns `database: "connected"`.
- [ ] Frontend loads with HTTP 200 and footer pill shows **API Online · DB: connected**.
- [ ] Owner can sign in and sign out (verify `Set-Cookie` has `HttpOnly; Secure; SameSite=None`).
- [ ] Creating, editing, uploading media/MP3, publishing, RSVP submission, analytics, and CSV export all succeed against Neon and external storage.
