# ProjectGenie — AI Academic Platform

> AI-powered academic writing platform built for Nigerian university students. Powered by Anthropic Claude AI.

---

## Project Status

**Phase 1–2: COMPLETE** | **Phase 3–4: IN PROGRESS** | **Phase 5–6: PENDING**

---

## What Is This?

ProjectGenie is a full-stack web application that helps Nigerian university students write better theses, assignments, research proposals, and business plans using AI. It provides structured templates adapted to Nigerian university standards (UNILAG, OAU, UNIBEN, UI, etc.), auto-referencing (APA, MLA, Harvard, Chicago), supervisor guideline extraction, and AI humanization to reduce AI-detection risk.

---

## Tech Stack

| Layer | Technology | Status |
|-------|-----------|--------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS | ✅ Done |
| Backend | Node.js + Express | ✅ Done |
| Database | PostgreSQL with Prisma ORM | ✅ Done |
| AI | Anthropic Claude API (Claude 4 Sonnet) | ✅ Done |
| Auth | JWT + Google OAuth (custom) | ✅ Done |
| Payments | Stripe + Paystack + Flutterwave | ✅ Done |
| File Storage | AWS S3 / Cloudflare R2 | 🔄 Next |
| Deployment | Vercel (frontend) + Railway (backend + DB) | ⏳ Pending |

---

## What's Been Done

### Phase 1 — Frontend Setup ✅

**Project structure:**
```
/projectgenie/
  /src/
    /app/
      globals.css     # Design tokens (CSS variables)
      layout.tsx      # Root layout with Sora + DM Sans fonts
      page.tsx        # Full landing page (Nav, Hero, Features, Pricing, FAQ, CTA, Footer)
    /components/
      /ui/
        Button.tsx    # primary, outline, ghost, orange, danger
        Input.tsx     # Label, icon, error states
        Select.tsx    # Styled select with custom dropdown arrow
        ProgressBar.tsx
        Modal.tsx     # Portal-based modal with backdrop
        Toast.tsx     # Toast notifications
        Badge.tsx     # Blue, orange, green, purple variants
        Card.tsx      # Hover-interactive cards
        index.ts      # Re-exports
    /lib/             # (empty — for client-side AI + payment utilities)
    /hooks/           # (empty)
```

**Design system:**
- Colors: `--blue (#1A6EFC)`, `--orange (#FF6B35)`, `--green (#22C55E)`, `--purple (#8B5CF6)`, gray scale
- Fonts: **Sora** (headings) + **DM Sans** (body) via Google Fonts
- Animations: `fadeIn`, `pulse`, `spin`, `bounce`
- Radius: `--radius: 12px`, `--radius-lg: 16px`, `--radius-xl: 24px`

**Landing page sections:**
1. **Nav** — Fixed top bar with logo, links, Login/Get Started buttons, auth modal
2. **Hero** — Badge, H1 with blue/orange highlights, subtitle, CTA buttons, stats, animated floating cards
3. **Project Types** — 4 hoverable cards (Thesis, Assignment, Proposal, Business Plan)
4. **How It Works** — 4-step progress indicator + 6-item features grid
5. **Pricing** — 3-tier cards (Per Project ₦2,500, Monthly ₦6,500, Yearly ₦46,800)
6. **FAQ** — Accordion with 5 questions
7. **CTA Banner** — Dark gradient with orange CTA
8. **Footer** — Brand, social links, 3 nav columns

### Phase 2 — Backend API & Database ✅

**Backend structure:**
```
/server/
  index.js                    # Express app entry point
  /routes/
    auth.js                   # POST /register, /login, /me, /google
    projects.js               # CRUD for projects + chapter template auto-creation
    chapters.js               # GET /:projectId, PATCH /:id (progress recalculation)
    sections.js               # GET/PUT /:id (word count auto-calculation)
    ai.js                     # POST /generate, /extract-guidelines, /humanize, /quality-score, /add-references
    subscriptions.js          # Stripe checkout, webhooks, Paystack/Flutterwave webhooks
    payments.js               # Stripe/Paystack/Flutterwave payment initiation
    upload.js                # POST /guidelines (multer file upload)
  /middleware/
    auth.js                  # JWT auth middleware + optional auth
    errorHandler.js          # Central error handler
  /utils/
    ai.js                    # Claude API calls (generate, humanize, extract guidelines, quality score)
```

**Prisma schema models:** `User`, `Session`, `Project`, `Chapter`, `Section`, `Subscription`, `Payment`, `Badge`, `UserBadge`

**Database:** PostgreSQL via Railway. Schema generated with Prisma 7. Run migrations with `npx prisma migrate dev`.

**AI utilities** (`server/utils/ai.js`): Claude SDK integration for section generation, guideline extraction, content humanization, quality scoring, and reference generation.

**Seeding:** `prisma/seed.js` creates 6 default badges on first run.

---

## What Needs To Be Done

### Phase 3 — Frontend Pages ✅

- [x] **Landing page** — link to `/create` flow
- [x] **Project creation form** (`/app/create/page.tsx`) — multi-step form, wire to `POST /api/projects`
- [x] **AI preview** — live streaming generation, connect to `POST /api/ai/generate`
- [x] **Dashboard** (`/app/dashboard/page.tsx`) — wire to `GET /api/projects`, show XP/badges
- [x] **Editor** (`/app/editor/[id]/page.tsx`) — rich text with AI sidebar, connect to all AI endpoints
- [x] **Supervisor upload** (`/app/upload/page.tsx`) — connect to `POST /api/upload/guidelines`
- [x] **Auth pages** — wire to `POST /api/auth/login`, `/register`, `/me`

### Phase 4 — File Storage ✅

- [x] Configure AWS S3 or Cloudflare R2
- [x] Implement `server/utils/s3.js` — `uploadFile()`, `getFileUrl()`
- [x] Update `server/routes/upload.js` to upload to S3/R2
- [x] Store and return file URLs instead of base64

### Phase 5 — Polish & Launch ✅

- [x] Word export (`docx` package)
- [x] Gamification XP/levels on frontend (already in DB + backend)
- [x] SEO: metadata, Open Graph, sitemap
- [ ] Vercel Analytics or Plausible
- [x] Sentry error tracking
- [x] Deploy frontend to Vercel ✅
- [x] Deploy backend to Railway ✅

**Live URLs:**
- Frontend: https://research-project-zeta.vercel.app
- Backend: https://research-project-production-1a50.up.railway.app

See [DEPLOY.md](./DEPLOY.md) for full deployment guide.

---

## Key Files Reference

### Frontend
| File | Purpose |
|------|---------|
| `src/app/page.tsx` | Landing page — all sections |
| `src/app/globals.css` | Design tokens + base styles |
| `src/app/layout.tsx` | Root layout with Sora + DM Sans fonts |
| `src/components/ui/*.tsx` | Reusable UI components |

### Backend
| File | Purpose |
|------|---------|
| `server/index.js` | Express app entry point |
| `server/routes/auth.js` | Register, login, JWT, Google OAuth |
| `server/routes/projects.js` | Project CRUD + chapter template auto-creation |
| `server/routes/chapters.js` | Chapter listing + status update |
| `server/routes/sections.js` | Section content updates + word count |
| `server/routes/ai.js` | All AI endpoints (generate, humanize, quality, extract) |
| `server/routes/subscriptions.js` | Stripe + Paystack + Flutterwave webhooks |
| `server/routes/payments.js` | Payment initiation |
| `server/routes/upload.js` | File upload with multer |
| `server/middleware/auth.js` | JWT verification middleware |
| `server/middleware/errorHandler.js` | Central error handler |
| `server/utils/ai.js` | Claude SDK wrapper |
| `prisma/schema.prisma` | All database models |
| `prisma/seed.js` | Badge seeding |
| `.env.example` | All environment variables template |

### Original Prototype
| File | Purpose |
|------|---------|
| `projectgenie.html` | Single-file HTML prototype (reference) |

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Server
PORT=4000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development

# Database (Railway PostgreSQL)
DATABASE_URL=postgresql://user:pass@host:5432/projectgenie

# Auth
JWT_SECRET=your-random-secret
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AI
ANTHROPIC_API_KEY=sk-ant-...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...
STRIPE_PER_PROJECT_PRICE_ID=price_...

# Paystack
PAYSTACK_SECRET_KEY=

# Flutterwave
FLUTTERWAVE_PUBLIC_KEY=
FLUTTERWAVE_SECRET_KEY=

# File Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_NAME=projectgenie-uploads
```

---

## How to Run Locally

```bash
# Frontend
cd projectgenie
npm install
npm run dev        # http://localhost:3000

# Backend
cd projectgenie
node server/index.js   # http://localhost:4000

# Database migrations (after setting DATABASE_URL)
npx prisma migrate dev --name init
npx prisma db seed     # Seed badges

# Generate Prisma client (after schema changes)
npx prisma generate
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | JWT | Get current user |
| PUT | `/api/auth/me` | JWT | Update profile |
| POST | `/api/auth/google` | — | Google OAuth |
| POST | `/api/projects` | JWT | Create project (auto-creates chapters) |
| GET | `/api/projects` | JWT | List user's projects |
| GET | `/api/projects/:id` | JWT | Get project with chapters + sections |
| PUT | `/api/projects/:id` | JWT | Update project |
| DELETE | `/api/projects/:id` | JWT | Delete project |
| GET | `/api/chapters/:projectId` | JWT | List chapters |
| PATCH | `/api/chapters/:id` | JWT | Update chapter status |
| GET | `/api/sections/:id` | JWT | Get section |
| PUT | `/api/sections/:id` | JWT | Update content, auto word count |
| POST | `/api/ai/generate` | JWT | Generate section with Claude |
| POST | `/api/ai/extract-guidelines` | JWT | Extract rules from supervisor doc |
| POST | `/api/ai/humanize` | JWT | Humanize content |
| POST | `/api/ai/quality-score` | JWT | Score writing quality |
| POST | `/api/ai/add-references` | JWT | Generate reference list |
| POST | `/api/subscriptions/create-checkout` | JWT | Stripe checkout |
| POST | `/api/subscriptions/stripe-webhook` | — | Stripe webhook handler |
| POST | `/api/subscriptions/paystack-webhook` | — | Paystack webhook handler |
| POST | `/api/subscriptions/flutterwave-webhook` | — | Flutterwave webhook handler |
| POST | `/api/payments/paystack/initiate` | JWT | Initiate Paystack payment |
| POST | `/api/payments/flutterwave/initiate` | JWT | Initiate Flutterwave payment |
| POST | `/api/upload/guidelines` | JWT | Upload supervisor file |

---

## Architecture

```
Browser (Next.js Frontend — http://localhost:3000)
        ↓
Backend API (Express — http://localhost:4000)
        ↓                           ↓
PostgreSQL (Railway)      Anthropic Claude API
                              ↓
                        File Storage (S3/R2)
                              ↓
                 Payment Gateways (Stripe/Paystack/Flutterwave)
```

---

## Original Prototype Sections (Reference)

The `projectgenie.html` file contains these views:

1. **Landing** — Marketing page ✅ (rebuilt in Next.js)
2. **Form + Preview** (`view-landing-form`) — Project input form + AI preview
3. **Supervisor Upload** (`view-supervisor`) — PDF/DOCX upload with rule extraction
4. **Dashboard** (`view-dashboard`) — User projects, stats, gamification
5. **Editor** (`view-editor`) — Chapter-based editor with AI sidebar tools

---

*Last updated: 2026-04-21 — Phase 2 complete. Next: Phase 3 (frontend pages)*
