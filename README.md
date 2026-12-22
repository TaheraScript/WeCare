# WeCare Client

Frontend client for the WeCare platform, built with:

- [Next.js](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file from the template and adjust values if needed:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the development server    |
| `npm run build`     | Create a production build       |
| `npm run start`     | Start the production server     |
| `npm run lint`      | Run ESLint                      |
| `npm run typecheck` | Run TypeScript type checking    |

## Project Structure

```text
.
├── public/                 # Static assets
└── src/
    ├── app/                # App Router: layouts, pages, global styles
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/         # Reusable UI components
    ├── hooks/              # Custom React hooks
    ├── lib/                # Shared utilities and configuration
    │   └── env.ts          # Typed environment variables
    └── types/              # Shared TypeScript types
```

## Environment Variables

Public variables exposed to the browser are prefixed with `NEXT_PUBLIC_`. See [`.env.example`](./.env.example) for the available variables:

| Variable               | Description                    |
| ---------------------- | ------------------------------ |
| `NEXT_PUBLIC_APP_NAME` | Application display name       |
| `NEXT_PUBLIC_APP_URL`  | Public URL of the application  |
| `NEXT_PUBLIC_API_URL`  | Base URL of the backend API    |
