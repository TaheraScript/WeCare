# 🩺 WeCare — Telehealth & Specialist Care Booking Platform

**Better access to trusted healthcare, all in one place.**

WeCare is a full-stack, role-based healthcare booking and telehealth platform that connects patients with medical specialists, clinics, and diagnostic services. Patients can discover specialists, review consultation details, book in-person or online appointments, manage their medical records, and receive AI-guided preliminary health information. Doctors and clinic operators manage schedules, patient queues, consultations, and earnings, while administrators oversee doctor verification, users, appointments, and platform activity.

- 🔗 **Live Demo:** [https://we-care-gamma-bay.vercel.app/](https://we-care-gamma-bay.vercel.app/)
- 💻 **Client Repo:** [https://github.com/TaheraScript/WeCare](https://github.com/TaheraScript/WeCare)
- ⚙️ **Server Repo:** [https://github.com/TaheraScript/WeCare-Server](https://github.com/TaheraScript/WeCare-Server)

> **Note:** This repository contains the **Next.js client**. The Express.js + MongoDB API is maintained in the separate [`WeCare-Server`](https://github.com/TaheraScript/WeCare-Server) repository. Refer to the server README for backend setup instructions.

## 📸 Project Screenshot

![WeCare Homepage](./public/images/wecare-homepage.png)

## ✨ Key Features

1. **🔐 Authentication & roles** — Email/password and Google authentication through Better Auth; role-based access for Patients, Doctors/Operators, and Admins. Admin registration is not publicly available.
2. **🩺 Specialist discovery** — Browse registered specialists and discover verified featured doctors; search and filter by department, medical condition where available, location, and consultation fee.
3. **📅 Appointment booking** — View available doctor slots and book in-person or online consultations.
4. **👤 Patient dashboard** — Review upcoming and completed appointments, appointment statuses, payment history, receipts, prescriptions, and consultation records.
5. **🩺 Operator dashboard** — Manage appointment slots, patient queues, consultation progress, prescriptions, consultation notes, and earnings.
6. **🛡️ Admin dashboard** — Review doctor applications and credentials, approve or reject applications, manage users and roles, manage departments, and review platform analytics and transactions.
7. **💳 Stripe payments** — Continue appointment payments through Stripe Checkout; payment status is confirmed by the backend using verified Stripe webhook events.
8. **🤖 AI Health Assistant** — Submit symptoms or health-related questions and receive preliminary guidance and suitable department or specialist recommendations, with a clear medical disclaimer.
9. **📄 Consultation documents** — View consultation notes and prescriptions; download the optional appointment invoice PDF.
10. **⭐ Saved specialists** — Save and manage preferred specialists.
11. **📨 Contact and support** — Submit support requests through the contact form.
12. **🎨 Responsive experience** — Responsive layouts, shadcn/ui components, Tailwind CSS v4, Framer Motion animations, Lucide React icons, and clear loading, empty, and error states.
13. **🌗 Theme preference** — Optional dark/light theme toggle with a persisted preference.

## 🧰 Tech Stack

| Category | Technologies |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack build, typed routes, Cache Components) |
| Language | TypeScript 5 |
| UI | shadcn/ui-style Radix primitives, Tailwind CSS v4 |
| Icons | lucide-react |
| Animation | framer-motion |
| Authentication | Better Auth (MongoDB adapter), JWT for API authorization |
| Database | MongoDB Atlas |
| Payments | Stripe Checkout + verified webhooks (server-side) |
| AI | Configured provider SDK (e.g. Gemini, Vercel AI SDK, OpenAI, or Anthropic) |
| Image hosting | ImgBB integration through the backend |
| Notifications | Sonner |
| PDF | jsPDF |
| Deployment | Vercel |

**Server repo:** Node.js, Express.js, TypeScript, MongoDB Atlas, BetterAuth-compatible JWT verification, Stripe, and the selected AI SDK.

## 📦 Dependencies

Some of the main packages used in this project include:

`next`, `react`, `react-dom`, `typescript`, `better-auth`, `tailwindcss`, `framer-motion`, `lucide-react`, and the shadcn/ui dependencies used by the application.

The complete list of dependencies and development dependencies can be found in `package.json`.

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

## 🚀 Getting Started (Client)

### Prerequisites

- Node.js **22.x** (Next.js requires at least 20.9; `package.json` pins Vercel to Node 22)
- npm
- A running WeCare-Server instance (local or deployed) with MongoDB configured

### 1. Clone the repository

```bash
git clone https://github.com/TaheraScript/WeCare.git
cd WeCare
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Set at least `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL` (the API URL must be absolute and include `/api`):

```env
NEXT_PUBLIC_APP_NAME=WeCare
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Run WeCare-Server

Start WeCare-Server separately (default API base `http://localhost:5000/api`). The server must be running for auth, directory data, booking, payments, AI, and dashboards.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for production

```bash
npm run build
npm start
```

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

The build and local startup fail with a clear error if `NEXT_PUBLIC_API_URL` is missing or not an absolute URL, or if `NEXT_PUBLIC_APP_URL` is missing/invalid. There is no hardcoded production URL fallback.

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

## AI Health Assistant

- Provides preliminary health guidance based on user-provided symptoms.
- Suggests relevant medical departments or specialists.
- Helps users understand possible next steps.
- Does not replace professional medical advice or provide a medical diagnosis.

The provider can be configured with the Gemini API SDK, Vercel AI SDK, OpenAI SDK, or Anthropic SDK. AI API keys must stay on the server side.

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Homepage with search, featured specialists, departments, and testimonials |
| `/about` | About WeCare |
| `/contact` | Contact and support form |
| `/departments` | Medical departments |
| `/how-it-works` | Care workflow |
| `/specialists` | Find specialists directory |
| `/specialists/[id]` | Specialist details |
| `/specialists/[id]/book` | Appointment booking |
| `/ai-assistant` | AI Health Assistant |
| `/login`, `/register` | Authentication |
| `/profile` | User profile settings |
| `/dashboard/patient` | Patient dashboard |
| `/dashboard/operator` | Doctor / Operator dashboard |
| `/dashboard/admin` | Admin dashboard |
| `/operator/profile` | Operator clinical profile editor |
| `/appointments` | Patient appointments and payment history |
| `/saved-specialists` | Saved specialists |
| `/schedule` | Consultation schedule |
| `/payment/success`, `/payment/cancel`, `/payment/fail` | Payment return verification pages |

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

Admin accounts cannot be registered publicly. Replace these credentials before using the application with real data.

## Production Deployment on Vercel

The client is a standard Next.js project (`vercel.json` declares `"framework": "nextjs"`). The Vercel project is linked locally in `.vercel/` (ignored by Git). `.vercelignore` excludes `.env`, `.env.*`, `.vercel`, `.next`, `node_modules`, `coverage`, and `*.tsbuildinfo` so local environment files and secrets are never uploaded with a CLI deployment.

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

### Deployment Checklist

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
- Input validation, timeout handling, and clear error states are used throughout the client.

## 👩‍💻 Author

**Tahera Akter**

- GitHub: [TaheraScript](https://github.com/TaheraScript)
- LinkedIn: [Tahera Akter](https://www.linkedin.com/in/taherascript/)
- Portfolio: [Visit Portfolio](https://portfolio-tahera-akter.vercel.app/)

---

**🏥 WeCare — Making Healthcare More Accessible.**
