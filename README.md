# WeCare Client

## Overview

WeCare is a full-stack, role-based healthcare booking and telehealth management platform. It connects patients with verified medical specialists, private clinics, and diagnostic centers while providing AI-assisted health guidance, appointment scheduling, secure online payments, consultation records, and digital prescriptions.

This repository contains the Next.js frontend. The Express/MongoDB backend lives in the [WeCare Server](https://github.com/TaheraScript/WeCare-Server) repository.

- **Live site:** https://we-care-gamma-bay.vercel.app
- **Backend API:** https://we-care-server-murex.vercel.app
- **API health check:** https://we-care-server-murex.vercel.app/api/v1/health

## Technologies

- **Framework:** Next.js (App Router) with TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui, Lucide React icons
- **Animation:** Framer Motion
- **Authentication:** Better Auth (email/password, Google OAuth, session + JWT)
- **API integration:** Typed fetch client with credentials, Bearer JWT and retry-on-401 handling
- **Notifications:** Sonner toasts
- **PDF receipts:** jsPDF
- **Deployment:** Vercel

## Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor / Operator | `doctor@wecare.health` | `Doctor@1234` |
| Patient | `patient@wecare.health` | `Patient@1234` |

The operator account has a verified Cardiology doctor profile with upcoming consultation slots. Admin accounts are created internally and cannot be registered publicly.

## Key Features

- Animated home page with specialist search, featured verified doctors, department cards, workflow steps, trust metrics, and testimonial slider
- Specialist directory with compound search (specialty, condition, department, location, fee range), sorting, and pagination
- Doctor profile and slot-booking flow with slot collision protection
- Email/password and Google authentication with role-based navigation and protected routes
- Patient dashboard: appointments, cancel appointment, payment history, checkout, downloadable PDF receipts
- Doctor / Operator dashboard: schedule slots, patient queue, appointment progress, consultation notes, digital prescriptions, analytics and earnings
- Admin dashboard: doctor verification and approval, user role/status management, departments, specialties, platform analytics, transaction audit
- AI Health Assistant with triage guidance and medical disclaimers
- Profile settings with avatar image upload (ImgBB), saved specialists, support tickets, theme toggle (dark/light), toast notifications

## Local Setup

### Prerequisites

- Node.js 18 or later
- npm
- The WeCare Server running locally or a deployed API URL

### Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Environment Variables

Public variables exposed to the browser are prefixed with `NEXT_PUBLIC_`.

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_APP_NAME` | Application display name (`WeCare`) |
| `NEXT_PUBLIC_APP_URL` | Public URL of the frontend |
| `NEXT_PUBLIC_API_URL` | Backend API base URL, e.g. `https://we-care-server-murex.vercel.app/api` |
| `NEXT_PUBLIC_SUPPORT_HOTLINE` | Optional support hotline shown on the contact page |
| `NEXT_PUBLIC_EMERGENCY_HELPLINE` | Optional emergency helpline shown on the contact page |
| `NEXT_PUBLIC_MAP_EMBED_URL` | Map embed URL shown on the contact page |
| `BETTER_AUTH_SECRET` | Server-side Better Auth signing secret (never expose to the browser) |
| `BETTER_AUTH_URL` | Public origin for Better Auth callbacks (e.g. `https://we-care-gamma-bay.vercel.app`) |
| `BETTER_AUTH_DB_URL` | MongoDB Atlas connection string used by the Better Auth route handler |
| `BETTER_AUTH_GOOGLE_CLIENT_ID` / `BETTER_AUTH_GOOGLE_SECRET` | Optional Google OAuth credentials |
| `BETTER_AUTH_GITHUB_CLIENT_ID` / `BETTER_AUTH_GITHUB_SECRET` | Optional GitHub OAuth credentials |

Never commit `.env` or `.env.local`. Only `.env.example` is tracked.

Production environment variables are configured in the Vercel project (`we-care`) for the Production environment.

## Project Structure

```text
src/
  app/                  App Router pages, layouts, API auth handler
  components/           UI primitives, layout, home, auth, specialists, dashboards
  hooks/                Reusable hooks (API action state, current user)
  lib/
    api/                Fetch client, session/token handling, typed services
    auth.ts             Better Auth server configuration
    auth-client.ts      Better Auth browser client
    auth-routes.ts      Role-based dashboard routes and redirect helpers
    specialist-search.ts, contact-validation.ts, profile-validation.ts, ...
  types/
```

## API Integration

All backend requests go through `src/lib/api/client.ts` using `NEXT_PUBLIC_API_URL`.

- Service modules under `src/lib/api/services/` map HTTP endpoints and payloads.
- Every service returns `ApiResult<T>` (`{ success: true, data }` or `{ success: false, error }`).
- Requests include credentials and attach a Bearer JWT acquired from the server auth token endpoint when available.
- A `401` forces a token refresh and retries once; otherwise the token cache is cleared and a `wecare:session-expired` event is dispatched.

## Authentication and Route Protection

- `AuthProvider` wraps the app and keeps Better Auth session state across reloads.
- Role dashboards: `/dashboard/patient`, `/dashboard/operator`, `/dashboard/admin` (also `/patient/dashboard`, `/operator/dashboard`, `/admin/dashboard`).
- Unauthenticated users are redirected to `/login?next=<path>` and returned to the requested page after login.
- Authenticated users visiting another role's dashboard see a 403 access-denied state.
- Client-side guards handle navigation; the server remains the final authorization boundary.

## Deployment

The project is deployed on Vercel at https://we-care-gamma-bay.vercel.app. Production environment variables are managed in the Vercel dashboard/CLI (`vercel env add <NAME> --environment production`) and are never committed to Git.

```bash
vercel --prod
```
