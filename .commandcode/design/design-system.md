# WeCare Design System

## Register

Dual register on one shared system: **Brand** for the landing page, authentication, and access states; **Product** for role dashboards and form workflows. The product surface is calmer and denser than the brand surface, but both use the same paper, evergreen, clay, and typographic tokens.

**Direction:** Warm clinical editorial. A care journal or field notebook rather than a sterile health portal: warm paper canvas, deep evergreen ink, clay accents for attention and status, Newsreader display type, Geist for product UI, and Geist Mono for metadata. The custom WeCare mark is a deep forest rounded tile carrying a cream outline heart crossed by a cream heartbeat line; the inverse variant uses a pale mint tile with dark evergreen line work.

## Color System

All values live in `src/app/globals.css` as OKLCH CSS custom properties and Tailwind v4 theme tokens. Semantic roles are consumed through `bg-background`, `text-foreground`, `bg-card`, `bg-primary`, `border-input`, `ring-ring`, and related utilities.

### Light semantic tokens

| Token | OKLCH | Hex | Role |
| --- | --- | --- | --- |
| `--background` | `oklch(0.965 0.012 92)` | `#f6f3eb` | Warm paper canvas |
| `--foreground` | `oklch(0.205 0.018 160)` | `#101a14` | Primary ink |
| `--card` | `oklch(0.985 0.008 92)` | `#fcfaf4` | Raised paper surface |
| `--popover` | `oklch(0.99 0.006 92)` | `#fdfcf7` | Menu and select surface |
| `--primary` | `oklch(0.36 0.072 165)` | `#074933` | Primary action, logo mark |
| `--primary-foreground` | `oklch(0.97 0.012 90)` | `#f8f5ec` | Text on primary |
| `--secondary` | `oklch(0.93 0.02 155)` | `#deece2` | Sage quiet band, hover fill |
| `--secondary-foreground` | `oklch(0.27 0.045 165)` | `#0d2d21` | Text on secondary |
| `--muted` | `oklch(0.93 0.012 92)` | `#ebe8df` | Loading and disabled fill |
| `--muted-foreground` | `oklch(0.46 0.018 160)` | `#505b55` | Supporting text |
| `--accent` | `oklch(0.92 0.035 55)` | `#f8dfcf` | Warm hover wash |
| `--accent-foreground` | `oklch(0.32 0.075 40)` | `#522312` | Text on accent |
| `--destructive` | `oklch(0.53 0.19 27)` | `#c22826` | Error and access denied |
| `--border` | `oklch(0.86 0.014 95)` | `#d4d1c7` | Hairline separation |
| `--input` | `oklch(0.62 0.022 150)` | `#7d8a7f` | Control boundary at 3:1+ |
| `--ring` | `oklch(0.43 0.08 164)` | `#195d44` | Solid 3px focus ring |

### Dark semantic strategy

Dark mode is an authored second theme, not an inversion: surfaces use green-black lightness steps; text stays warm cream; accent chroma drops slightly.

Theme is toggled through `ThemeProvider` and `ThemeToggle`, persisted under the `wecare-theme` local storage key, and applied before first paint by the inline head script in `src/app/layout.tsx`. Custom brand/clay utility classes (`bg-brand-50`, `bg-clay-50`, accent text and borders) receive dark overrides at the bottom of `src/app/globals.css` through `.dark` `--theme-*` variables so custom components and shadcn/ui primitives share the same dark surfaces. `color-scheme`, reduced-motion scroll behavior, and Sonner toast theming follow the active theme.

| Token | OKLCH | Hex |
| --- | --- | --- |
| `--background` | `oklch(0.16 0.012 162)` | `#090f0c` |
| `--foreground` | `oklch(0.955 0.01 92)` | `#f2f0e9` |
| `--card` | `oklch(0.21 0.015 162)` | `#121b16` |
| `--popover` | `oklch(0.23 0.016 162)` | `#161f1b` |
| `--primary` | `oklch(0.72 0.09 160)` | `#70b691` |
| `--primary-foreground` | `oklch(0.16 0.012 162)` | `#090f0c` |
| `--secondary` | `oklch(0.27 0.02 158)` | `#1e2a23` |
| `--secondary-foreground` | `oklch(0.955 0.01 92)` | `#f2f0e9` |
| `--muted` | `oklch(0.25 0.015 162)` | `#1b241f` |
| `--muted-foreground` | `oklch(0.72 0.018 150)` | `#9da89f` |
| `--accent` | `oklch(0.3 0.045 45)` | `#41261a` |
| `--accent-foreground` | `oklch(0.955 0.01 92)` | `#f2f0e9` |
| `--destructive` | `oklch(0.66 0.2 27)` | `#f45249` |
| `--border` | `oklch(0.38 0.012 162)` | `#3d4440` |
| `--input` | `oklch(0.6 0.02 150)` | `#78847a` |
| `--ring` | `oklch(0.72 0.09 160)` | `#70b691` |

### Brand and accent scales

- **Brand / evergreen:** `brand-50 #ebf7ee`, `brand-100 #d5eedc`, `brand-200 #b4dcc3`, `brand-300 #8bc3a3`, `brand-400 #5ca380`, `brand-500 #328361`, `brand-600 #196448`, `brand-700 #074933`, `brand-800 #063223`, `brand-900 #052016`, `brand-950 #04130c`.
- **Clay / attention:** `clay-50 #fcf3ee`, `clay-100 #fae2d7`, `clay-200 #f7c9b4`, `clay-300 #f2aa8c`, `clay-400 #e68964`, `clay-500 #d26b46`, `clay-600 #b55334`, `clay-700 #903f29`, `clay-800 #672b1d`, `clay-900 #431b13`.
- **Usage:** 60% paper and card surfaces, 30% evergreen structure and ink, 10% clay for the active underline, next-step status, and primary emphasis. Status is never color alone; every status has text and/or a shape marker.

## Typography

- **Display:** Newsreader via `--font-display` (`font-display`) for brand headlines, auth panel statements, and error-page headings. Weights 500 and 600.
- **Body / UI:** Geist via `--font-sans` (`font-sans`) for navigation, product dashboards, labels, forms, and marketing body copy.
- **Metadata:** Geist Mono via `--font-mono` (`font-mono`) for preview labels, row indices, and counts.

Scale uses Tailwind v4's default `--text-*` theme entries:

| Class | Size | Typical use |
| --- | --- | --- |
| `text-xs` | `0.75rem` | Badges, helper copy, metadata |
| `text-sm` | `0.875rem` | UI labels, navigation, form controls |
| `text-base` | `1rem` | Body paragraphs |
| `text-lg` | `1.125rem` | Row titles, lead-ins |
| `text-2xl` | `1.5rem` | Wordmark |
| `text-3xl` | `1.875rem` | Page headings, footer statement |
| `text-4xl` | `2.25rem` | Section display headings |
| `text-5xl` | `3rem` | Brand display |
| `text-6xl` | `3.75rem` | Large brand display |
| `text-7xl` | `4.5rem` | Desktop hero display |

Heading wraps use `text-balance`; descriptions use `text-pretty`. Body width is capped with `max-w-md`, `max-w-xl`, or `max-w-2xl`. Mono labels stay at `text-xs`; body never goes below `text-xs`.

Product and workflow pages use a shared Geist page-heading pattern: `text-3xl font-semibold tracking-tight text-balance sm:text-4xl` above a `max-w-2xl` description, with `border-b border-border pb-8` (Specialists, Clinics & Departments, Patient/Operator/Admin dashboards, Appointments, Saved Specialists, AI Health Assistant, Profile, Clinical Profile). Marketing pages (Home, About, Contact, How It Works) retain Newsreader display headings at `text-5xl` to `sm:text-6xl`. Section headings inside panels use Geist `text-lg` or `text-xl` semibold.

## Spacing Scale

Tailwind v4 `--spacing` base is `0.25rem`. Components use the standard spacings: `1` (0.25rem), `2` (0.5rem), `2.5` (0.625rem), `3` (0.75rem), `3.5` (0.875rem), `4` (1rem), `5` (1.25rem), `6` (1.5rem), `7` (1.75rem), `8` (2rem), `10` (2.5rem), `12` (3rem), `14` (3.5rem), `16` (4rem), `20` (5rem), `24` (6rem). Section padding runs from `py-14` to `py-28`; page gutters use `px-4 sm:px-6`; content containers use `max-w-md`, `max-w-2xl`, `max-w-4xl`, `max-w-6xl`, and `max-w-7xl`.

## Component Tokens

- **Radius:** `--radius-control` `0.5rem` for buttons, inputs, chips, nav links, and badges; `--radius-panel` `1rem` for panels and menus; `--radius-stage` `1.5rem` for the hero care board and auth frame. No global pill-radius house style; full rounding is reserved for small status dots.
- **Borders:** 1px `border-border` for layout separation; 1px `border-input` for interactive control boundaries. Flat surfaces carry the interface; shadows are not applied to repeated items.
- **Elevation:** `--shadow-lift` for the hero care-board artifact and auth frame only; `--shadow-pop` for dropdown menus, select content, and popovers. Everything else is flat.
- **Focus:** `outline-none` plus a visible 3px solid `ring-ring` (7:1 foreground/background contrast in light mode). Applied to buttons, links, nav rows, mobile menu items, and role action rows. Inputs also turn their border to `border-ring`.
- **Input sizing:** `h-11` (44px) text inputs and selects; `SelectTrigger` uses `text-base md:text-sm` and `h-11` for both sizes; `SelectItem` uses `min-h-11`; `Textarea` uses `min-h-28` with the same border, radius, and focus treatment; `Button` default, small, and all icon sizes are at least 44px; large is `h-12`. Filter pills and clinical tabs use `h-11`/`min-h-11`; navigation rows and dropdown items are at least `min-h-11`.
- **Skip link:** the root layout provides a focus-visible "Skip to main content" link targeting `<main id="main-content" tabIndex={-1}>`.
- **Form readability:** inputs, selects, and textareas use 16px text under `md` to prevent iOS auto-zoom, full-opacity muted placeholders, and `placeholder` is never used as a label.

## Button System

Defined in `src/components/ui/button.tsx` with `rounded-control` and `font-semibold`.

- **Primary (`default`):** `bg-primary text-primary-foreground`, hover `bg-brand-800`; used for one dominant action per view.
- **Outline:** `border-input bg-card text-foreground`, hover `border-brand-300 bg-brand-50 text-brand-900`; secondary action and Google sign-in.
- **Secondary:** `bg-secondary text-secondary-foreground`, hover stronger sage.
- **Ghost:** no resting fill, hover `bg-brand-50 text-brand-900`; tertiary actions and icon toggles.
- **Destructive:** `bg-destructive text-white`; destructive menu action or error action.
- **Link:** `text-brand-800`, hover clay, underline offset 4.

Sizes: `default` `h-11 px-5`; `sm` `h-11 px-4`; `lg` `h-12 px-6`; `icon` `size-11`; `icon-sm` `size-11`; `icon-lg` `size-12`. Compact 32px variants were removed so every button meets the 44px minimum target.

## States and Surfaces

- **Brand landing:** asymmetric animated hero with specialty and city search, dark brand search overview panel, real API-backed featured verified specialists, six-department directory grid, dark four-step care path, live trust metrics banner, and an API-backed specialist testimonial slider.
- **Specialist directory:** URL-synced search, specialty, medical condition, department, location, fee-range, verification, and sorting filters with backend pagination, real verification-status doctor cards, loading/error/retry/empty states, and links to detail and booking.
- **Specialist detail and booking:** profile detail panel with verification status, credentials, conditions, and availability, plus a patient-only booking view using live slots, consultation mode/fee, reason field, and confirmation feedback.
- **Auth:** split frame with a solid evergreen panel, numbered highlights, paper form column, inline validation, loading labels, and visible error alerts.
- **Product dashboards:** flat paper page, role identity chip, numbered workspace rows with dividers, one bordered next-action panel, and one dark access note. No uniform feature-card grid.
- **Patient dashboard:** upcoming/completed appointment cards, inline cancellation confirmation, payment history with backend receipts and invoice download, prescriptions, consultation records, and saved-specialist shortcut.
- **Operator dashboard:** analytics summary and monthly volume chart, filterable appointment queue with progress actions, selected-patient record panel with keyboard-operable clinical tabs, and slot management.
- **Admin dashboard:** global statistics with ranked specialties, doctor-application review with document links and verification toggle, user role/suspension controls, department/specialty management, and filterable transaction audit table.
- **Saved specialists:** patient-only saved-list workspace with loading skeletons, retryable error state, empty state, equal-height cards, profile/booking links, and removal controls; save toggles also appear on listing cards and detail pages.
- **AI Health Assistant:** responsive chat-style form with backend response card, urgency and warning-sign panels, department/specialist recommendations, persistent medical disclaimer, Framer Motion loading/response transitions, reduced-motion support, and keyboard-operable sample prompts.
- **Payments and invoices:** Stripe Checkout initiation from booking and appointment actions; return pages verify status from WeCare-Server; paid rows expose backend receipts and downloadable PDF consultation invoices built from verified payment and doctor records.
- **Theme:** stored light/dark toggle with no-flash initialization, theme-aware toasts, and dark utility overrides across custom components.
- **Profile settings:** responsive two-column layout with an editable personal-information panel, read-only email field, ImgBB-backed profile photo uploader with preview and status messages, and a dark account-access panel showing role and status.
- **About:** editorial vision and mission split panel, numbered advisory coverage list, honest partner-center onboarding state, and a clinical-standards ledger list.
- **Contact:** support ticket form with validation and API feedback, hotline and emergency guidance panels, and an env-configured interactive map embed.
- **Access states:** 403 state with a clear required role, own-dashboard link, home link, and logout; session-check loading uses a named status message; verification errors expose retry and login recovery.
- **Navigation:** solid paper sticky header (no backdrop blur), clay active underline, rectangular account chip, shadcn dropdown menu with 44px rows, and Framer Motion mobile drawer with reduced-motion handling.

## Motion

- **CSS easing:** `--ease-settle: cubic-bezier(0.22, 1, 0.36, 1)` used by `ease-settle` on buttons, inputs, selects, links, and row hovers; transitions run at `duration-200`.
- **Framer Motion:** `EASE_SETTLE` matches the CSS curve in the hero entrance. Hero headline/copy stagger is 0 to 0.24s, the care-board panel enters at 0.65s; mobile navigation enters/exits in 0.24s. All motion respects `useReducedMotion`.
- **No blanket scroll reveals:** section content is static; only the hero, AI assistant states, testimonial slide swaps, and mobile drawer animate. The testimonial carousel includes an explicit Pause/Resume button in addition to hover/focus pausing, and all Framer Motion components honor `useReducedMotion`. CSS scroll behavior and decorative pulse animations stop under `prefers-reduced-motion: reduce`.

## Anti-References

This design must not look or feel like:

- A generic white-and-teal health SaaS template with uniform icon cards.
- A glassmorphic sticky header or frosted blurred panels.
- Purple, blue, or violet gradient washes or neon glows.
- A centered hero with a pill badge, two pill buttons, and floating stat cards.
- A uniform 3-column feature tile grid or nested cards.
- Pill-shaped buttons, inputs, and badges everywhere.
- Heavy theatrical shadows on repeated items.
- Uppercase eyebrow labels above every heading or emoji UI copy.

## Not Yet Tokenized

- Hero, capability, step, and dashboard column tracks use arbitrary CSS grid templates (`grid-cols-[2.5rem_1fr]`, `grid-cols-[1.02fr_0.98fr]`, and related) because they are layout-specific tracks rather than spacing tokens.
- `mask-fade-bottom` uses a structural mask gradient in the utility layer; it is not a palette or decorative color gradient.
- Radix/shadcn primitive internals retain a few library-level sizing constants (`min-w-[8rem]`, menu content available-height variables).
