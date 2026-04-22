# ProjectGenie Deployment Guide

**DEPLOYED URLs:**
- **Frontend**: https://research-project-zeta.vercel.app
- **Backend**: https://research-project-production-1a50.up.railway.app

---

This guide walks through deploying ProjectGenie to production.

---

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- Railway account (free tier works)
- Cloudflare R2 account for file storage (free)
- Anthropic API key for AI (console.anthropic.com)
- Optional: Stripe/Paystack for payments

---

## Step 1: Push to GitHub

```bash
cd projectgenie

# Initialize git (if not already)
git init
git add .
git commit -m "Phase 5 complete: Word export, SEO, Sentry"

# Rename branch to main
git branch -M main

# Create remote (replace with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/projectgenie.git

# Push
git push -u origin main
```

---

## Step 2: Deploy Backend to Railway

### 2.1 Create Railway Project

1. Go to [railway.com](https://railway.com) → Sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `projectgenie` repository
4. Wait for build to complete

### 2.2 Add Database

1. In Railway dashboard, click "New" → "Database" → "PostgreSQL"
2. Wait for provisioning
3. Click the database → "Connection string" → copy it

### 2.3 Add Environment Variables

In your Railway project's "Variables" tab, add:

```env
# Required
PORT=4000
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db  # from step 2.2
JWT_SECRET=your-super-random-secret-key-change-me

# AI (get from console.anthropic.com)
ANTHROPIC_API_KEY=sk-ant-...

# Frontend URL (update after Vercel deploy)
FRONTEND_URL=https://projectgenie.vercel.app
```

Optional (for payments):

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYSTACK_SECRET_KEY=...
```

Optional (for file storage - Cloudflare R2):

```env
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret
R2_BUCKET_NAME=projectgenie-uploads
```

### 2.4 Run Database Migrations

1. In Railway, open your service's "Shell"
2. Run:
```bash
npx prisma migrate deploy
npx prisma db seed
```

**TODAY'S COMMANDS:**
```bash
npx prisma migrate deploy
npx prisma db seed
```

### 2.5 Get Backend URL

1. In Railway dashboard, go to "Settings" → "Domains"
2. Click "Generate Domain" (e.g., `projectgenie-api.railway.app`)
3. Copy the URL

**Current Backend URL:** https://research-project-production-1a50.up.railway.app

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Create Vercel Project

1. Go to [vercel.com](https://vercel.com) → Sign up
2. "Add New..." → "Project" → Import your GitHub repo
3. Framework Preset: Next.js
4. Build Command: `next build`
5. Output Directory: `.next`

### 3.2 Add Environment Variables

In Vercel's project settings, add:

```env
# Required
NEXT_PUBLIC_API_URL=https://projectgenie-api.railway.app  # from Step 2.5

# Optional (for Sentry - get from sentry.io)
NEXT_PUBLIC_SENTRY_DSN=https://...
```

### 3.3 Deploy

Click "Deploy" and wait for completion.

---

## Step 4: Update Railway Environment

1. Go back to Railway dashboard
2. Update `FRONTEND_URL` to your Vercel URL:
```
FRONTEND_URL=https://projectgenie.vercel.app
```

---

## Step 5: Test the Deployment

| Test | URL |
|------|-----|
| Health check | `https://your-backend.railway.app/health` |
| Landing page | `https://projectgenie.vercel.app` |
| Login | `https://projectgenie.vercel.app/login` |

---

## Troubleshooting

### Common Issues

**CORS errors:**
- Check `FRONTEND_URL` in Railway matches your Vercel URL exactly

**Database connection:**
- Verify `DATABASE_URL` is correct in Railway variables
- Run migrations: `npx prisma migrate deploy`

**AI not working:**
- Verify `ANTHROPIC_API_KEY` is set in Railway

**File uploads fail:**
- Verify R2 credentials are set (or disable file upload feature)

---

## Quick Redeploy Commands

After pushing code changes:

```bash
# Backend - Railway auto-deploys on git push
git add . && git commit -m "update" && git push

# Frontend - Vercel auto-deploys on git push
git add . && git commit -m "update" && git push
```

---

## Environment Variables Summary

### Railway (.env)
```
PORT=4000
NODE_ENV=production
DATABASE_URL=postgres://postgres:pwd-10125-979-0-0-fde2c6ca-05c0-4b5b-9a4c-d0c6a2649e2b@stopway.proxy.rlbase.com:5432
JWT_SECRET=xY9zK2m4randomkey2024
FRONTEND_URL=https://research-project-zeta.vercel.app
ANTHROPIC_API_KEY=sk-ant-...
STRIPE_SECRET_KEY=sk_test_...
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
```

### Vercel (.env)
```
NEXT_PUBLIC_API_URL=https://research-project-production-1a50.up.railway.app
NEXT_PUBLIC_SENTRY_DSN=https://...
```