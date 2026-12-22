# WeCare Client

Frontend client for the WeCare platform, built with:

- [Next.js](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide React](https://lucide.dev)

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file from the template and adjust values as needed:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command             | Description                   |
| ------------------- | ----------------------------- |
| `npm run dev`       | Start the development server  |
| `npm run build`     | Create a production build     |
| `npm run start`     | Start the production server   |
| `npm run lint`      | Run ESLint                    |
| `npm run typecheck` | Run TypeScript type checking  |

## Project Structure

```text
.
├── components.json         # shadcn/ui configuration
├── public/                 # Static assets
└── src/
    ├── app/                # App Router: layouts, pages, global styles
    │   ├── api/auth/       # Better Auth route handler
    │   ├── globals.css     # Tailwind v4 + shadcn/ui theme tokens
    │   ├── layout.tsx      # Root layout with header and footer
    │   └── page.tsx        # Landing page composition
    ├── components/
    │   ├── ui/             # shadcn/ui primitives (Button, Card, ...)
    │   ├── layout/         # Site header and footer
    │   ├── shared/         # Reusable shared components (Reveal, ...)
    │   └── home/           # Landing page sections
    ├── hooks/              # Custom React hooks
    │   └── use-api-action.ts # Loading/success/error state for API calls
    ├── lib/                # Shared utilities and configuration
    │   ├── api/            # Frontend API integration layer
    │   │   ├── client.ts   # Reusable fetch client and auth/401 handling
    │   │   ├── config.ts   # Env-driven API base URL
    │   │   ├── errors.ts   # Normalized ApiError types
    │   │   ├── models.ts   # API DTOs and request payload types
    │   │   ├── session.ts  # BetterAuth JWT token + session expiry helpers
    │   │   └── services/   # Domain API service modules
    │   ├── env.ts          # Typed environment variables
    │   ├── utils.ts        # cn() helper for class merging
    │   └── auth.ts         # Better Auth server configuration
    └── types/              # Shared TypeScript types
```

## UI Components

shadcn/ui is configured through `components.json` and Tailwind CSS v4 theme tokens in `src/app/globals.css`. Add more components with the CLI:

```bash
npx shadcn@latest add <component>
```

## Environment Variables

Public variables exposed to the browser are prefixed with `NEXT_PUBLIC_`. See [`.env.example`](./.env.example) for the available variables:

| Variable               | Description                   |
| ---------------------- | ----------------------------- |
| `NEXT_PUBLIC_APP_NAME` | Application display name      |
| `NEXT_PUBLIC_APP_URL`  | Public URL of the application |
| `NEXT_PUBLIC_API_URL`  | Base URL of the backend API   |

## API Integration

All backend requests go through `src/lib/api/client.ts` using the base URL from `NEXT_PUBLIC_API_URL`.

- Service modules live in `src/lib/api/services/` and stay thin: they only map HTTP endpoints and payloads. Business rules remain in the WeCare-Server repository.
- Every service returns `ApiResult<T>` (`{ success: true, data }` or `{ success: false, error: ApiError }`) so loading, success, and error states are handled consistently.
- Requests include BetterAuth session cookies (`credentials: "include"`) and attach a Bearer JWT acquired from the server's BetterAuth `/auth/token` endpoint when available.
- A `401` response forces a token refresh and retries once. If the session is still unauthorized, the token cache is cleared and a `wecare:session-expired` event is dispatched. Register a custom handler with `setUnauthorizedHandler()` or subscribe with `onSessionExpired()`.
- Use `useApiAction()` to expose `status`, `isLoading`, `data`, and `error` for a service call.

```ts
import { profileService, useApiAction } from "@/lib/api";

const request = useApiAction(profileService.getMine);

async function loadProfile() {
  const result = await request.execute();
  // result: ApiResult<Profile>
}

// request.status: "idle" | "loading" | "success" | "error"
```

## Authentication & Route Protection

- `AuthProvider` wraps the app in the root layout and keeps one BetterAuth `useSession` state across reloads and components.
- Protected dashboards:
  - `/patient/dashboard` — Patient role
  - `/operator/dashboard` — Doctor / Operator role
  - `/admin/dashboard` — Admin role
  - `/dashboard` — redirects authenticated users to their role dashboard
- Unauthenticated users are redirected to `/login?next=<path>`; after login they return to the requested page.
- Authenticated users visiting another role's dashboard see a `403` access-denied state with a link back to their own dashboard.
- Client-side guards are for navigation and UX only. WeCare-Server remains the final authorization boundary for API requests and actions.
