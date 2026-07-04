# ResultSahulat — Result Finder

A full-stack web application for searching and viewing board examination results from **BSEK** (Board of Secondary Education Karachi) and **BIEK** (Board of Intermediate Education Karachi). Students can look up their results by roll number range, individual roll number, student name, or institute code for Classes 9, 10, 11, and 12.

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui-style Radix components
- **Backend:** FastAPI (Python 3.12), asynchronous streaming, concurrent HTTP workers
- **Live:** [https://resultsahulat.vercel.app](https://resultsahulat.vercel.app)

---

## Features

- **Search by roll number range** — fetch hundreds of results at once with concurrent streaming
- **Search by individual roll number** — instant single-result lookup
- **Search by student name** — filter results by name
- **Search by institute code** — filter by institute (BSEK classes only)
- **Faculty & result type filters** — for BIEK (Classes 11 & 12): Pre-Medical, Pre-Engineering, Science General, Commerce, Humanities; Regular/Private Part I/II
- **Real-time streaming** — results appear as they are fetched using SSE via the backend
- **Client-side caching** — previously fetched results stored in `localStorage` for instant repeat lookups
- **Search history** — persistent log of all searches with one-click re-view of cached results
- **Result card view** — polished individual result card with landscape layout, grade messages, watermark, and PDF/image export
- **Sortable table view** — sort by marks, name, roll number, or percentage
- **PDF export** — print any result table or individual card as PDF
- **Image export** — save individual result card as PNG with high DPI
- **Social sharing** — share results on Facebook, X, WhatsApp, LinkedIn, Telegram with clipboard copy
- **Responsive design** — mobile-first with carousels, horizontal scroll on card
- **PWA install drawer** — bottom sheet prompts install after 5s on every visit until installed, with Install and Maybe Later buttons
- **Footer install branding** — persistent app install banner in footer with logo, title, and Install button; auto-hides on installed PWA
- **SEO optimized** — Open Graph, Twitter Card, JSON-LD FAQPage structured data, sitemap
- **Accessibility** — semantic HTML, ARIA labels, keyboard-navigable dropdowns
- **Admin panel** — password-protected dashboard at `/admin` with analytics (total/active/expired subscribers, daily growth chart, notification history), push notification composer with templates, icons, banner image, action buttons, tag, requireInteraction, silent mode, and full activity audit log with pagination
- **Web push notifications** — full Notification API support: icon (192×192), badge (96×96 monochrome), banner image, action buttons (View/Dismiss), tag/renotify, requireInteraction, silent, vibrate pattern, timestamp, click-url navigation
- **PWA update prompt** — automatic detection of new service worker on deploy, sonner toast with one-tap Refresh to activate the latest version immediately
- **Service worker** — v5 with push event handling, notification click/dismiss analytics, GET-only caching strategy, message listener for skip-waiting coordination, immediate SW updates

---

## Project Structure

```
ResultSahulat/
├── backend/                      # FastAPI backend
│   ├── main.py                   # App entry point, CORS, router registration
│   ├── config.py                 # Global constants: SUPPORTED_CLASSES
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # BSEK/BIEK API keys, URLs
│   ├── .env.example              # Environment variable template
│   ├── routers/
│   │   ├── __init__.py           # Aggregates class routers under /api prefix
│   │   ├── class_router.py       # Router factory (Pydantic models, SSE streaming)
│   │   ├── class{9,10,11,12}.py  # One-liner factory calls per class
│   ├── configs/
│   │   ├── __init__.py           # Dynamic config loader (get_class_config)
│   │   └── class{9,10,11,12}_config.py  # Per-class: API type, marks, faculty, etc.
│   ├── utils/
│   │   ├── api_handler.py        # fetch_result, stream_results (ThreadPoolExecutor), filter_results
│   │   └── validators.py         # Roll range, search query, year, class validation
│   └── migrations/
│       └── 001_site_config.sql   # SQLite schema for site_config table
│
├── frontend/                     # Next.js 16 frontend
│   ├── app/
│   │   ├── layout.tsx            # Root layout (Navbar, Footer, BackToTop, PwaProvider, SEO)
│   │   ├── (main)/page.tsx       # Homepage (hero, about, class cards, how-it-works, FAQ)
│   │   ├── globals.css           # Tailwind CSS v4 + neobrutalism theme
│   │   ├── error.tsx             # Global error boundary
│   │   ├── not-found.tsx         # 404 page
│   │   ├── sitemap.ts            # XML sitemap
│   │   ├── manifest.ts           # PWA manifest
│   │   ├── actions.ts            # Server actions (push notifications, DB queries)
│   │   ├── middleware.ts         # Admin auth middleware
│   │   ├── class{9,10,11,12}/    # Per-class result finder pages
│   │   ├── history/              # Search history + cache stats viewer
│   │   └── admin/                # Admin panel (dashboard, subscribers, notifications, activity, gazettes, announcements)
│   ├── components/
│   │   ├── Navbar.tsx            # Fixed top nav, mobile drawer, animated marquee
│   │   ├── Footer.tsx            # Footer with links, board URLs, push manager
│   │   ├── InstallPrompt.tsx     # Footer install branding (logo + Install button)
│   │   ├── InstallDrawer.tsx     # Bottom drawer install prompt (5s delay)
│   │   ├── UpdatePrompt.tsx      # PWA service worker update toast
│   │   ├── PushNotificationManager.tsx  # Subscribe/unsubscribe push
│   │   ├── BackToTop.tsx         # Scroll-to-top button
│   │   ├── ResultFinder.tsx      # Core search form + SSE consumer + cache
│   │   ├── ResultsTable.tsx      # Sortable table with PDF export
│   │   ├── IndividualResultCard.tsx  # Result card with grade, export, sharing
│   │   ├── PdfTipDialog.tsx      # Reusable PDF tip dialog
│   │   ├── JsonLd.tsx            # JSON-LD structured data
│   │   ├── AppSidebar.tsx        # Admin sidebar navigation
│   │   ├── Container.tsx         # Admin layout container
│   │   └── ui/                   # 26 Radix-based UI primitives
│   ├── lib/
│   │   ├── config.ts             # Site config (hardcoded defaults)
│   │   ├── api.ts                # SSE consumer + getResultTypes
│   │   ├── cache.ts              # localStorage caching (roll, range, query) + search history
│   │   ├── types.ts              # Shared TypeScript types
│   │   ├── utils.ts              # cn, normalizeResult, calcPercentage
│   │   ├── icons.tsx             # Lucide icon registry + brand SVG icons
│   │   ├── pwa.tsx               # PWA context provider
│   │   ├── notifications.ts      # Push subscription helper
│   │   └── site-config.ts        # Static site config (year bounds, restrictions)
│   └── public/
│       └── sw.js                 # Service worker (push events, caching)
│
├── .gitignore
├── components.json               # shadcn/ui reference (do NOT run shadcn add)
├── AGENTS.md                     # Agent instructions
└── README.md
```

---

## Tech Stack

### Backend

| Technology | Purpose |
|-----------|---------|
| Python 3.12 | Runtime |
| FastAPI | REST framework with async support |
| Uvicorn | ASGI server |
| Requests | HTTP client for board API calls |
| Pydantic | Request/response validation |
| ThreadPoolExecutor | Concurrent roll-number fetching (up to 100 workers) |

### Frontend

| Technology | Purpose |
|-----------|---------|
| Next.js 16 (App Router) | React framework |
| React 19 | UI library |
| TypeScript | Type safety |
| Tailwind CSS v4 | Utility-first styling |
| Radix UI Primitives | Accessible headless UI |
| Lucide React | Icon library |
| Embla Carousel | Touch-optimized carousel |
| html-to-image | Canvas-based image export |
| vaul | Drawer primitive (bottom sheet for PWA install prompt) |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/get-result-types/{class_num}/{year}` | Result types (Classes 11 & 12) |
| `POST` | `/api/search/class{class_num}` | Search results (SSE streaming) |

### Search Request Body

```json
{
  "type": "range | name | institute | individual",
  "query": "",
  "startRoll": "10101",
  "endRoll": "10200",
  "year": "2025",
  "faculty": "sm",
  "resultType": "reg-p2-a-2025"
}
```

### Search Response (SSE)

```
data: {"type": "result", "data": { ... }}
data: {"type": "complete", "results": [...], "count": 42}
data: {"type": "error", "message": "..."}
```

---

## Getting Started

### Prerequisites

- Node.js 20+ and **bun**
- Python 3.12+ and **pip**
- PostgreSQL (Neon) — required for admin auth, push subscriptions, notifications log, activity audit

### Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API available at [http://localhost:8000](http://localhost:8000).  
Interactive docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend Setup

```bash
cd frontend
bun install
bun dev
```

App available at [http://localhost:3000](http://localhost:3000).

The frontend connects to `http://localhost:8000` by default.  
Override with `NEXT_PUBLIC_API_BASE` in `frontend/.env.local`.

### Environment Variables

#### Frontend (`frontend/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_BASE` | `http://localhost:8000/api` | Backend API URL |
| `NEXT_PUBLIC_BASE_URL` | `https://resultsahulat.vercel.app` | Site URL for SEO |
| `NEXT_PUBLIC_FEEDBACK_URL` | Google Form link | Feedback form URL |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | — | Web Push VAPID public key |
| `DATABASE_URL` | — | PostgreSQL connection string (Neon) |
| `ADMIN_USERNAME` | — | Admin login username (auto-seeded) |
| `ADMIN_PASSWORD` | — | Admin login password (delete after first login) |
| `ADMIN_API_KEY` | — | Server-side auth for push dispatch |
| `VAPID_PRIVATE_KEY` | — | Web Push VAPID private key |
| `VAPID_SUBJECT` | `mailto:ausafdev@gmail.com` | VAPID contact email |

#### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `BSEK_API_TYPE` | `bsek` — board identifier |
| `BSEK_PASSWORD` | API password for BSEK board |
| `BSEK_API_URL` | BSEK endpoint URL |
| `BIEK_API_TYPE` | `biek` — board identifier |
| `BIEK_ADMIN` | Admin key for BIEK API |
| `BIEK_API_URL` | BIEK endpoint URL |

---

## Build & Deploy

### Frontend

```bash
cd frontend
bun build
bun start
```

### Backend

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Database Schema

The backend includes a migration at `backend/migrations/001_site_config.sql` for the site_config table. For admin features (push notifications, auth), run the following in your Neon SQL editor:

- `push_subscriptions` — stores Web Push subscription endpoints with status tracking
- `notification_log` — history of sent notifications with sent/failed/cleaned counts
- `admin_users` — bcrypt-hashed admin credentials (auto-seeded from env on first login)
- `admin_activity` — audit log of all admin actions

The frontend is designed for **Vercel** deployment.  
The backend can be deployed on any Python ASGI platform.

---

## Version

**2.3.0** — PWA update prompt via sonner toast, heads-up notifications (Urgency: high, TTL:0, vibrate), dynamic badge URL in admin form, SW v5 with message listener

---

## License

This project is for educational and informational purposes. Data is sourced from publicly available board APIs. Not affiliated with or endorsed by BSEK or BIEK.
