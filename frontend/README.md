# ResultSahulat — Frontend

Next.js 16 frontend for the ResultSahulat board exam result finder. Built with React 19, TypeScript, Tailwind CSS v4, and shadcn/ui-style Radix primitives.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 16 (App Router) | React framework with server/client components |
| React 19 | UI library |
| TypeScript | Type safety |
| Tailwind CSS v4 | Utility-first styling |
| Radix UI Primitives | Accessible headless UI (Select, Dialog, Accordion, Carousel, Drawer) |
| Lucide React | Icon library |
| Embla Carousel | Touch-optimized carousel |
| html-to-image | Canvas-based result card PNG export |
| vaul | Drawer primitive (bottom sheet for install prompt) |

## Project Structure

```
app/
├── layout.tsx              Root layout (Navbar, Footer, BackToTop, SEO metadata)
├── page.tsx                Homepage (hero, about, class cards, how-it-works, FAQ)
├── globals.css             Tailwind v4 + neobrutalism theme variables
├── error.tsx               Global error boundary
├── not-found.tsx           404 page
├── sitemap.ts              XML sitemap
├── class{9,10,11,12}/      Per-class result finder pages
└── history/                Search history + cache stats viewer

components/
├── Navbar.tsx              Fixed top nav, mobile drawer, marquee ticker
├── Footer.tsx              Site footer with board links, install branding
├── InstallPrompt.tsx       Footer install branding (logo + Install button)
├── InstallDrawer.tsx       Bottom drawer install prompt (appears after 5s)
├── BackToTop.tsx           Scroll-to-top button
├── ResultFinder.tsx        Core search form, SSE consumer, cache integration
├── ResultsTable.tsx        Sortable table with PDF export
├── IndividualResultCard.tsx Result card with image/PDF export, social sharing
├── PdfTipDialog.tsx        Reusable PDF tip dialog
├── JsonLd.tsx              JSON-LD structured data component
└── ui/                     Radix-based UI primitives

lib/
├── config.ts               Site config (hardcoded defaults)
├── api.ts                  SSE stream consumer, API client
├── cache.ts                localStorage cache + search history
├── types.ts                Shared TypeScript types
├── utils.ts                normalizeResult, calcPercentage, printTableHtml
└── icons.tsx               Lucide icon registry + brand SVG icons
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Homepage with hero, about section, class cards, how-it-works guide, FAQ |
| `/class9` | Class 9 result finder (BSEK, no faculty) |
| `/class10` | Class 10 result finder (BSEK, no faculty) |
| `/class11` | Class 11 result finder (BIEK, with faculty/result type) |
| `/class12` | Class 12 result finder (BIEK, with faculty/result type) |
| `/history` | Search history viewer with cache statistics |
| `/admin` | Admin dashboard with analytics, charts, and subscriber stats |
| `/admin/notifications` | Send push notifications with templates, icons, banner, actions |
| `/admin/activity` | Audit log of all admin actions with pagination |

## Key Features

- **Neobrutalism theme** — bold borders (`border-2 border-border`), hard shadows (`shadow-shadow`), `bg-main` primary actions
- **Search types** — range (bulk), individual, by name, by institute code
- **SSE streaming** — results appear in real-time as they're fetched
- **Client-side caching** — localStorage for roll, range, name, and institute queries
- **Search history** — persistent with one-click re-view
- **Result card** — landscape card with grade, emoji, quote, watermark
- **Image export** — downloads as PNG at 2x pixel ratio
- **PDF export** — opens print dialog to save as PDF
- **Social sharing** — Facebook, X, WhatsApp, LinkedIn, Telegram with clipboard copy
- **Horizontal scroll card** — card maintains landscape layout on mobile
- **PWA install drawer** — bottom sheet prompts install after 5s, hides when installed
- **Footer install branding** — persistent app install banner in footer, auto-hides on installed PWA
- **PWA update prompt** — sonner toast notification when a new service worker is detected, with one-tap Refresh to activate the latest version
- **Admin panel** — password-protected dashboard with analytics charts, subscriber management, push notification composer with templates/advanced settings, and activity audit log

## Environment Variables

Create a `.env.local` file in the frontend directory:

```
NEXT_PUBLIC_API_BASE=http://localhost:8000/api
NEXT_PUBLIC_BASE_URL=https://resultsahulat.vercel.app
NEXT_PUBLIC_FEEDBACK_URL=https://forms.gle/your-form-link
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<your-vapid-public-key>  # Web Push
DATABASE_URL=<postgres-connection-string>               # Neon/Postgres
ADMIN_USERNAME=<admin-login>                            # First login auto-seeds
ADMIN_PASSWORD=<admin-password>                         # Delete after first login
ADMIN_API_KEY=<random-secret>                           # Server-side auth for push
VAPID_PRIVATE_KEY=<your-vapid-private-key>
VAPID_SUBJECT=mailto:admin@example.com
```

## Commands

```bash
bun dev           # Development server on :3000
bun build         # Production build
bun start         # Serve built app
bun lint          # ESLint check
```

## Version

2.3.0
