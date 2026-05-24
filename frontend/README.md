# ResultSahulat — Frontend

Next.js 16 frontend for the ResultSahulat board exam result finder. Built with React 19, TypeScript, Tailwind CSS v4, and shadcn/ui-style Radix primitives.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 16 (App Router) | React framework with server/client components |
| React 19 | UI library |
| TypeScript | Type safety |
| Tailwind CSS v4 | Utility-first styling |
| Radix UI Primitives | Accessible headless UI (Select, Dialog, Accordion, Carousel) |
| Lucide React | Icon library |
| Embla Carousel | Touch-optimized carousel |
| html-to-image | Canvas-based result card PNG export |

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
├── Footer.tsx              Site footer with board links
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

## Environment Variables

Create a `.env.local` file in the frontend directory:

```
NEXT_PUBLIC_API_BASE=http://localhost:8000/api
NEXT_PUBLIC_BASE_URL=https://resultsahulat.vercel.app
NEXT_PUBLIC_FEEDBACK_URL=https://forms.gle/your-form-link
```

## Commands

```bash
pnpm dev          # Development server on :3000
pnpm build        # Production build
pnpm start        # Serve built app
pnpm lint         # ESLint check
```

## Version

2.0.0
