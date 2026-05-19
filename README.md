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
- **Real-time streaming** — results appear as they are fetched using SSE (Server-Sent Events) via the backend
- **Client-side caching** — previously fetched results are stored in `localStorage` for instant repeat lookups (individual roll, range, name, institute queries)
- **Search history** — persistent log of all searches with one-click re-view of cached results
- **Result card view** — polished individual result card with motivational grade messages, emoji reactions, and inspirational quotes
- **Sortable table view** — sort by marks (asc/desc), name (A-Z/Z-A), roll number, or percentage
- **PDF export** — print any result table or individual card as PDF
- **Image export** — save individual result card as PNG
- **Social sharing** — share results on Facebook, X (Twitter), WhatsApp, LinkedIn, Telegram
- **Responsive design** — mobile-first layout with carousels on small screens
- **SEO optimized** — Open Graph, Twitter Card, JSON-LD structured metadata, sitemap
- **Accessibility** — semantic HTML, ARIA labels, keyboard-navigable dropdowns

---

## Project Structure

```
ResultSahulat/
├── backend/                      # FastAPI backend
│   ├── main.py                   # App entry point, CORS, router registration
│   ├── config.py                 # Global constants: supported classes, years, timeouts
│   ├── requirements.txt          # Python dependencies
│   ├── routers/
│   │   ├── __init__.py           # Aggregates all class routers under /api prefix
│   │   ├── class_router.py       # Router factory: creates CRUD per class (Pydantic models, SSE streaming)
│   │   ├── class9.py             # Instantiated router for Class 9
│   │   ├── class10.py            # Instantiated router for Class 10
│   │   ├── class11.py            # Instantiated router for Class 11
│   │   └── class12.py            # Instantiated router for Class 12
│   ├── configs/
│   │   ├── __init__.py           # Dynamic config loader (get_class_config)
│   │   ├── class9_config.py      # BSEK config: API type, URL, total marks, board params
│   │   ├── class10_config.py     # BSEK config for Matric
│   │   ├── class11_config.py     # BIEK config: faculty options, result types, Part I
│   │   └── class12_config.py     # BIEK config for Part II
│   └── utils/
│       ├── __init__.py
│       ├── api_handler.py        # fetch_result, stream_results (ThreadPoolExecutor), filter_results, BSEK/BIEK fetchers
│       └── validators.py         # Roll range, search query, year, class validation
│
├── frontend/                     # Next.js 16 frontend
│   ├── app/
│   │   ├── layout.tsx            # Root layout: Poppins font, Navbar, Footer, BackToTop, metadata
│   │   ├── page.tsx              # Homepage: hero, about section, class cards, how-it-works guide
│   │   ├── globals.css           # Tailwind CSS v4 + custom properties (neobrutalism theme)
│   │   ├── error.tsx             # Global error boundary (client component)
│   │   ├── not-found.tsx         # 404 page
│   │   ├── class9/page.tsx       # Class 9 result finder (BSEK, no faculty)
│   │   ├── class10/page.tsx      # Class 10 result finder (BSEK, no faculty)
│   │   ├── class11/page.tsx      # Class 11 result finder (BIEK, with faculty/result type)
│   │   ├── class12/page.tsx      # Class 12 result finder (BIEK, with faculty/result type)
│   │   └── history/page.tsx      # Search history viewer with cache stats
│   ├── components/
│   │   ├── Navbar.tsx            # Fixed top nav with mobile drawer, dropdown, marquee ticker
│   │   ├── Footer.tsx            # Footer with links, board URLs, social/contact
│   │   ├── BackToTop.tsx         # Scroll-to-top floating button
│   │   ├── ResultFinder.tsx      # Core search form: type selector, inputs, streaming logic, cache integration
│   │   ├── ResultsTable.tsx      # Sortable table view with PDF export
│   │   ├── IndividualResultCard.tsx  # Single result with grade info, image export, social share, print
│   │   └── ui/                   # Reusable UI primitives (shadcn/ui style, Radix-based)
│   │       ├── alert-dialog.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── carousel.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── table.tsx
│   └── lib/
│       ├── config.ts             # Site config fetching (announced years, result availability)
│       ├── api.ts                # API client: searchResultsStream (SSE consumer), getResultTypes
│       ├── cache.ts              # localStorage cache: individual, range, query-based caching + search history
│       ├── types.ts              # Shared TypeScript types (SearchResult, ClassConfig, etc.)
│       ├── utils.ts              # normalizeResult, calcPercentage, printTableHtml, cn
│       └── icons.tsx             # Lucide icon registry + brand SVG icons (Facebook, Twitter, etc.)
│
├── .gitignore
└── README.md
```

---

## Tech Stack

### Backend

| Technology | Purpose |
|-----------|---------|
| **Python 3.12** | Runtime |
| **FastAPI** | REST framework with async support |
| **Uvicorn** | ASGI server |
| **Requests** | HTTP client for board API calls |
| **Pydantic** | Request/response validation |
| **ThreadPoolExecutor** | Concurrent roll-number fetching (up to 100 workers) |

### Frontend

| Technology | Purpose |
|-----------|---------|
| **Next.js 16** (App Router) | React framework with server/client components |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **Radix UI Primitives** | Accessible headless UI (Select, Dialog, Accordion, Carousel, etc.) |
| **Lucide React** | Icon library |
| **Embla Carousel** | Touch-optimized carousel |
| **html-to-image** | Canvas-based result card image export |
| **React Hook Form + Zod** | Form validation |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/get-result-types/{class_num}/{year}` | Fetch available result types (Classes 11 & 12) |
| `POST` | `/api/search/class{class_num}` | Search results (SSE streaming response) |

### Search Request Body

```json
{
  "type": "range | name | institute | individual",
  "query": "",
  "startRoll": "10101",
  "endRoll": "10200",
  "year": "2026",
  "faculty": "sm",
  "resultType": "reg-p2-a-2026"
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

- **Node.js** 20+ and **pnpm** (or npm/yarn)
- **Python** 3.12+ and **pip**

### Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate    # Windows
# source .venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at [http://localhost:8000](http://localhost:8000).  
Interactive API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend Setup

```bash
cd frontend
pnpm install
pnpm dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

By default, the frontend connects to `http://localhost:8000` for the API.  
Override with the `NEXT_PUBLIC_API_BASE` environment variable.

---

## Configuration

### `backend/config.py`

- `SUPPORTED_CLASSES` — which classes are enabled (default `[9, 10, 11, 12]`)
- `AVAILABLE_YEARS` — dynamically computed from current year
- `MAX_WORKERS` — concurrent API request threads (default `100`)
- `REQUEST_TIMEOUT` — per-request timeout in seconds (default `15`)

### Per-Class Config (`backend/configs/class{9,10,11,12}_config.py`)

Each class config specifies:
- `API_TYPE` — `"bsek"` or `"biek"` (determines which fetcher to use)
- `BASE_URL` — upstream board API endpoint
- `TOTAL_MARKS` — maximum obtainable marks
- `FACULTY_OPTIONS` — faculty mapping (BIEK only)
- `get_result_type_options(year)` — generates result type dropdown options (BIEK only)
- `BSEK_PARAMS` / `BIEK_PARAMS` — fixed query parameters for the upstream API

### Frontend Config (`frontend/lib/config.ts`)

- `getSiteConfig()` — fetches `/api/config` (or uses defaults) to determine which years are announced
- `getDefaultYear()` / `getAnnouncedYears()` — helpers used by the search form

---

## Build & Deploy

### Frontend Production Build

```bash
cd frontend
pnpm build
pnpm start
```

### Deploying

The frontend is designed to be deployed on **Vercel** (or any Node.js hosting).  
The backend can be deployed on any Python ASGI platform (Railway, Render, DigitalOcean, etc.).

Make sure to set `NEXT_PUBLIC_API_BASE` in the frontend environment to point to your deployed backend URL.

---

## License

This project is for educational and informational purposes. Data is sourced from publicly available board APIs. Not affiliated with or endorsed by BSEK or BIEK.
