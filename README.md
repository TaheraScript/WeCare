# WeCare Client

Next.js frontend for **WeCare**, a role-based healthcare booking and care-coordination platform. The client talks to the separate [WeCare Server](https://github.com/TaheraScript/WeCare-Server) Express/MongoDB API and runs its authentication through a same-origin proxy to the server's Better Auth instance.

## Live Deployment

| Service | URL |
| --- | --- |
| Frontend (Vercel) | https://we-care-gamma-bay.vercel.app |
| Backend API (Vercel) | https://we-care-server-murex.vercel.app |
| API health check | https://we-care-server-murex.vercel.app/api/v1/health |

The production Vercel project is linked as `we-care` under the `tahera-akter` scope. Production URLs above are the deployed project URLs; they are not placeholders.

## Overview

WeCare connects patients with verified specialists and gives each role a focused workspace:

- **Patients** search specialists, book appointments, pay through Stripe Checkout, review payment history and receipts, download consultation invoices, view prescriptions and consultation notes, manage their profile, and save specialists.
- **Doctors / Operators** maintain their clinical profile and bookable slots, work through a patient appointment queue, update appointment progress, review patient history and symptom logs, and issue consultation notes and digital prescriptions.
- **Admins** monitor platform analytics and transactions, review doctor applications and submitted credentials, approve/reject or toggle specialist verification, manage users and roles, and maintain departments and specialties.
- **All visitors** can use the homepage search, browse the specialist directory and public pages, and ask the AI Health Assistant for general educational guidance with a clear medical disclaimer.

## Features

### Public site

- Animated homepage hero with specialty and city search
- Featured verified specialists from the live directory
- Six-department overview and four-step care workflow
- Trust metrics and backend-backed specialist testimonial slider with pause/resume controls
- About page with vision, mission, advisory coverage, partner-center onboarding state, and clinical standards
- Contact page with support-ticket form, optional hotline/emergency details, and optional map embed
- Find Specialists directory with URL-synced search, specialty, condition, department, location, fee range, verification, sorting, and backend pagination
- Specialist detail pages with credentials, availability, conditions, and save toggle
- AI Health Assistant interface with loading/error states, urgency and warning signs, department/specialist recommendations, and a persistent medical disclaimer

### Authentication and access

- Better Auth email/password registration and login
- Google OAuth initiation through the server's Better Auth provider
- Registration supports Patient and Doctor/Operator roles; public Admin registration is blocked
- Logout clears the Better Auth session and cached JWT
- Session persistence across reloads
- Client-side role guards on Patient, Operator, and Admin areas, redirecting unauthenticated users to `/login?next=...` and showing access-denied states for cross-role access
- Suspended accounts are blocked on the client (inactive sessions are discarded and signed out) and rejected by server API authorization
- Better Auth sessions, cookies, JWT issuance, and role checks are enforced by WeCare-Server; client guards are UX only

### Patient dashboard

- Upcoming, completed, and cancelled appointment sections
- Status badges for Pending, Confirmed, In Progress, Completed, and Cancelled
- Inline cancellation confirmation for eligible appointments
- Stripe Checkout initiation from booking and appointment actions
- Payment history, backend receipts, and downloadable PDF consultation invoices built from verified payment and doctor records
- Prescriptions and consultation records, when available
- Saved specialists page with loading, empty, error, and removal states
- Profile settings with editable details and ImgBB-backed avatar upload

### Doctor / Operator dashboard

- Global practice analytics and monthly appointment volume
- Patient appointment queue with status filters and progress updates (Pending → In Progress → Completed)
- Patient appointment details, medical history, and symptom logs
- Consultation note and multi-medication digital prescription forms
- Available appointment slot create/edit/delete with overlap validation
- Earnings summary, paid transactions, ratings, and status totals
- Operator clinical profile editor for department, specialization, fee, license number, conditions, bio, and availability

### Admin dashboard

- Global statistics: revenue, users, active appointments, role breakdown, and ranked top specialties
- Doctor applications with license/certificate links, verification notes, approve/reject actions, and verification toggling
- User search/filtering, role changes, suspension, and reactivation
- Department and specialty management (create, edit, active state, delete)
- Transaction audit table with status/method filtering
- Protected by admin-only route guards and server `requireRole('admin')`

### Platform and UX

- Responsive layouts across mobile, tablet, and desktop
- Light/dark theme with persisted preference, system fallback, and no-flash head initialization
- Consistent Tailwind CSS v4 tokens, shadcn/ui primitives, Lucide icons, and Framer Motion animations with reduced-motion support
- Keyboard-operable tabs, skip-to-content link, visible focus rings, 44px controls, and accessible form labels/errors
- Sonner toast feedback, loading skeletons, empty states, and retryable error states
- PDF payment receipts and consultation invoices via jsPDF

## Architecture

```text
Browser (we-care-gamma-bay.vercel.app)
  ├── /api/auth/* ── Next.js rewrite ──▶ WeCare Server /api/auth/*
  │                                         └── Better Auth cookies + JWT
  └── NEXT_PUBLIC_API_URL ──────────────▶ WeCare Server /api/v1/* and /api/*
                                              └── Bearer JWT or session cookie
```

- `next.config.ts` rewrites `/api/auth/:path*` to `${NEXT_PUBLIC_API_URL}/auth/:path*` so auth requests stay same-origin for the browser.
- `src/lib/api/client.ts` provides a typed fetch client with query serialization, `credentials: "include"`, Bearer JWT injection, timeout handling, and one retry after a forced token refresh on `401`.
- `src/lib/api/session.ts` caches the JWT fetched from `/api/auth/token`, reads `exp`, and dispatches a session-expired event when unauthorized.
- Service modules under `src/lib/api/services/` map every backend resource to typed request/response models.
- No database, OAuth, Stripe, OpenAI, or ImgBB secrets exist in the client code or public environment.

## Technologies

- **Framework:** Next.js 16 (App Router, Turbopack build, typed routes, Cache Components)
- **Language:** TypeScript 5
- **UI:** Tailwind CSS v4, shadcn/ui-style Radix primitives, Lucide React, Framer Motion
- **Auth:** Better Auth React client + Next rewrite proxy to WeCare-Server
- **API:** Typed fetch wrapper with JWT and session-cookie support
- **Notifications:** Sonner
- **PDF:** jsPDF
- **Theme:** Custom `ThemeProvider` with local storage, system preference, and no-flash inline script
- **Deployment:** Vercel (Next.js framework preset)
- **Node.js:** `22.x` (Next.js requires at least 20.9; the Vercel project is pinned to Node 22)

## Project Structure

```text
src/
  app/
    (auth)/                 Login, register, auth layout
    admin/dashboard/        Admin workspace (admin-guarded)
    operator/dashboard/     Operator workspace (operator-guarded)
    operator/profile/       Clinical profile editor
    patient/dashboard/      Patient workspace (patient-guarded)
    dashboard/              Role-based dashboard dispatcher/router pages
    specialists/            Directory, specialist detail, booking flow
    appointments/           Patient appointments + payment history
    saved-specialists/      Patient saved specialists
    payment/                Checkout success/cancel/fail verification pages
    ai-assistant/           AI Health Assistant
    about/, contact/, departments/, how-it-works/
    profile/                Profile settings
    api/                    No server auth handler; `/api/auth/*` is proxied by rewrites
  components/
    auth/                   AuthProvider, RoleGuard, login/register forms, guards
    layout/                 Header, footer, user menu/identity
    home/                   Hero, departments, featured specialists, steps, metrics, testimonials
    specialists/            Doctor card, directory, detail, booking client
    patient/                Patient dashboard sections, saved specialists, invoice
    operator/               Operator analytics, queue, patient record, forms, slots
    admin/                  Admin analytics, applications, users, taxonomy, transactions
    payment/                Verified payment status UI
    shared/                 Logo, theme provider/toggle, toaster, splitting
    ui/                     Button, card, input, select, badge, alert, avatar, etc.
  hooks/                    useApiAction
  lib/
    api/
      client.ts             Fetch client and auth/session hooks
      services/             Typed backend API service modules
      models.ts             Shared DTOs and request types
    pdf/                    Consultation invoice PDF generator
    auth-client.ts          Better Auth browser client
    auth-routes.ts          Role dashboard route mapping and redirect helpers
    auth-validation.ts      Login/register validation and password policy
    env.ts                  Typed public env access
    theme.ts                Theme persistence and no-flash script
    payment-return-hints.ts Checkout lookup hints (never proof of payment)
    specialist-search.ts    Search/filter URL helpers
```

## Prerequisites

- Node.js **22.x** (Next.js requires at least 20.9; `package.json` pins Vercel to Node 22)
- npm
- A running WeCare-Server instance (local or deployed) with MongoDB configured

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Start WeCare-Server separately (default API base `http://localhost:5000/api`). The server must be running for auth, directory data, booking, payments, AI, and dashboards.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |

## Environment Variables

### Client (this repository)

Only `NEXT_PUBLIC_*` variables are exposed to the browser. They are read at build time by Next.js, so changing them in Vercel requires a redeploy.

| Variable | Required | Local example | Production example | Purpose |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | Recommended | `WeCare` | `WeCare` | Display name |
| `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` | `https://we-care-gamma-bay.vercel.app` | Public frontend URL and metadata base |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:5000/api` | `https://we-care-server-murex.vercel.app/api` | Backend API base URL; must be absolute and include `/api`. Also used by the `/api/auth/*` rewrite |
| `NEXT_PUBLIC_SUPPORT_HOTLINE` | Optional | leave blank | set when published | Support hotline on Contact page |
| `NEXT_PUBLIC_EMERGENCY_HELPLINE` | Optional | leave blank | set when published | Emergency helpline on Contact page |
| `NEXT_PUBLIC_MAP_EMBED_URL` | Optional | OpenStreetMap embed | configure if needed | Contact page map iframe |

The build and local startup fail with a clear error if `NEXT_PUBLIC_API_URL` is missing or not an absolute URL; there is no hardcoded production URL fallback.

### Server-side configuration (WeCare-Server deployment)

These values belong in the **server** Vercel project, not this client repository:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `BETTER_AUTH_SECRET` | Better Auth signing secret (at least 32 characters) |
| `BETTER_AUTH_URL` | Public auth base URL used by Better Auth |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated; production: `https://we-care-gamma-bay.vercel.app` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials (must be set together) |
| `JWT_EXPIRES_IN` | Bearer JWT lifetime (e.g. `7d`) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe server API and webhook verification |
| `STRIPE_CURRENCY` | Checkout currency (e.g. `usd`) |
| `STRIPE_SUCCESS_URL` | `https://we-care-gamma-bay.vercel.app/payment/success?session_id={CHECKOUT_SESSION_ID}` |
| `STRIPE_CANCEL_URL` | `https://we-care-gamma-bay.vercel.app/payment/cancel` |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL` | AI Health Assistant provider configuration |
| `IMGBB_API_KEY` | Profile image uploads |

Never put these server secrets in the client project or in `.env.example`.

## Authentication and OAuth

- Browser auth calls go to same-origin `/api/auth/*` and are proxied by the Next rewrite to the server's Better Auth routes.
- The browser receives Better Auth session cookies on the frontend origin and fetches a Bearer JWT from `/api/auth/token` for backend API calls.
- **Production frontend origin:** `https://we-care-gamma-bay.vercel.app`
- **Production backend origin:** `https://we-care-server-murex.vercel.app`
- **Verified production Google OAuth callback URI:** `https://we-care-gamma-bay.vercel.app/api/auth/callback/google`

For Google sign-in in production:

1. In Google Cloud Console, add the verified callback URI above to the OAuth client's authorized redirect URIs.
2. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the server Vercel project.
3. Ensure the server `CORS_ORIGIN` contains `https://we-care-gamma-bay.vercel.app` and `BETTER_AUTH_URL` is aligned with the public auth origin used by the deployed rewrite.
4. Redeploy the server after changing server environment variables; redeploy the client after changing client `NEXT_PUBLIC_*` variables.

If a custom domain is added, update `NEXT_PUBLIC_APP_URL`, server `CORS_ORIGIN`, auth URLs, Google redirect URI, and Stripe return URLs together.

## Payments and Invoices

- Booking reserves the slot with WeCare-Server, then the client requests `POST /api/v1/payments/create-checkout-session` and redirects to Stripe Checkout.
- Payment return pages (`/payment/success`, `/payment/cancel`, `/payment/fail`) verify status through authenticated backend payment endpoints. Redirect query parameters are treated only as lookup hints, never as proof of payment.
- Backend payment webhooks update payment status. The UI displays only verified backend status and supports pending polling on successful returns.
- Paid payments expose backend receipts and downloadable consultation invoice PDFs containing appointment details, doctor registration/license number, fee breakdown, and payment confirmation.
- Server Stripe return URLs must point to the production frontend; the webhook endpoint is on the server (`/api/payments/webhook`).

## Production Deployment on Vercel

The client is a standard Next.js project (`vercel.json` declares `"framework": "nextjs"`). The Vercel project is linked locally in `.vercel/` (ignored by Git). `.vercelignore` excludes `.env`, `.env.*`, `.vercel`, `.next`, and `node_modules` so local environment files and secrets are never uploaded with a CLI deployment.

### 1. Configure client production environment variables

```bash
vercel env add NEXT_PUBLIC_APP_NAME --environment production
vercel env add NEXT_PUBLIC_APP_URL --environment production
vercel env add NEXT_PUBLIC_API_URL --environment production
```

Values used by this deployment:

```text
NEXT_PUBLIC_APP_NAME=WeCare
NEXT_PUBLIC_APP_URL=https://we-care-gamma-bay.vercel.app
NEXT_PUBLIC_API_URL=https://we-care-server-murex.vercel.app/api
```

Add `NEXT_PUBLIC_SUPPORT_HOTLINE`, `NEXT_PUBLIC_EMERGENCY_HELPLINE`, and `NEXT_PUBLIC_MAP_EMBED_URL` only if those public values are published/needed.

### 2. Configure server origin and auth

On the WeCare-Server Vercel project:

- Set `CORS_ORIGIN=https://we-care-gamma-bay.vercel.app`
- Set the Better Auth URL to the public auth origin used by the proxy
- Configure `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and authorize the callback URI above
- Configure Stripe return URLs to the production frontend and the Stripe webhook to the server
- Ensure `MONGODB_URI` is set and the Atlas network allows Vercel serverless connections

### 3. Build and deploy

```bash
npm run typecheck
npm run lint
npm run build
vercel --prod
```

The project is linked to the `we-care` Vercel project under `tahera-akter`. Deploying updates the production aliases including https://we-care-gamma-bay.vercel.app.

### 4. Verify the deployment

```bash
curl -I https://we-care-gamma-bay.vercel.app/
curl -I https://we-care-gamma-bay.vercel.app/login
curl https://we-care-server-murex.vercel.app/api/v1/health
```

Expected backend health response contains `"status":"ok"` and `"database":"connected"`.

Production flows verified against the deployed aliases include:

- Frontend public routes return HTTP 200 (home, login, register, specialists, saved specialists, dashboards, payment pages)
- Patient login through the production `/api/auth` proxy, session lookup, `/api/auth/token`, authenticated `/api/v1/profile` call, and logout
- Google OAuth initiation returns a Google accounts URL with the production callback URI above
- API health and public department data load from the deployed server
- Protected API endpoints reject missing/wrong roles; the server remains the final authorization boundary

## Testing

```bash
npm run typecheck
npm run lint
npm run build
```

Integration coverage during development includes authentication, role restrictions, profile updates, directory search, slot and appointment flows, Stripe checkout initiation and signed webhook status transitions, payment receipts/invoices, patient/operator/admin dashboard APIs, saved specialists, support tickets, AI guidance, theme initialization, and production auth proxy verification.

## Test Accounts

Seeded in the WeCare-Server database for the assignment:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor / Operator | `doctor@wecare.health` | `Doctor@1234` |
| Patient | `patient@wecare.health` | `Patient@1234` |

Admin accounts cannot be registered publicly.

## Deployment Checklist

- [ ] `NEXT_PUBLIC_API_URL` points to the production API with `/api` suffix
- [ ] `NEXT_PUBLIC_APP_URL` matches the production frontend origin
- [ ] Server `CORS_ORIGIN` includes the frontend origin
- [ ] Server `BETTER_AUTH_URL` matches the public auth origin used by the rewrite
- [ ] Google OAuth redirect URI matches `/api/auth/callback/google` on the production frontend origin
- [ ] Server has `MONGODB_URI`, auth secret, Stripe keys/return URLs, AI, and ImgBB settings as needed
- [ ] `npm run typecheck`, `npm run lint`, and `npm run build` pass
- [ ] Deployed `/api/v1/health` reports `database: connected`
- [ ] Login, JWT token issuance, protected API calls, and logout work through the deployed frontend
- [ ] Stripe webhook and payment return pages are configured for the production domain

## Security Notes

- No secrets are stored in this repository. `.env*` is ignored except `.env.example`; `.vercelignore` keeps local env files out of Vercel CLI deployments.
- Only `NEXT_PUBLIC_*` variables are exposed to the browser; server credentials must stay in the WeCare-Server Vercel project.
- Payment confirmation is verified from backend records, never from redirect parameters alone.
- Client route guards improve navigation UX, but all sensitive endpoints are protected by WeCare-Server authentication and role middleware.
