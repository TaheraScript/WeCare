# Taste

- Never hardcode API base URLs or secrets in source; always read them from environment variables through a typed config module, with no hardcoded fallback URL. Confidence: 0.7
- Prefers the Tailwind CSS v4 + shadcn/ui + Lucide React + Framer Motion stack for UI work: shadcn/ui primitives for standard components, Lucide icons (custom SVG only when no icon exists), and Framer Motion for animations (respecting reduced-motion). Confidence: 0.75
- Wants features wired to the real backend flow (e.g. actual BetterAuth sign-up/sign-in/OAuth), never mocked, stubbed, or "fake" implementations — with real validation errors surfaced from the service, and no Lorem Ipsum or fabricated live data in UI copy. Confidence: 0.7
- Treats client-side auth and role guards as UX only — the backend/server remains the final authorization boundary. Confidence: 0.65
