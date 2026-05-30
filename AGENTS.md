# ResultSahulat — Agent Guide

## Project overview

Full-stack board exam result search for BSEK (Classes 9–10) and BIEK (Classes 11–12).

- **Frontend:** `frontend/` — Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui Radix primitives, bun
- **Backend:** `backend/` — Python 3.12, FastAPI, Uvicorn, SSE streaming via `StreamingResponse`

## Key commands

```bash
# Frontend (from frontend/)
bun dev           # dev server on :3000
bun build         # production build
bun lint          # ESLint (next/core-web-vitals + typescript)
bun start         # serve built app

# Backend (from backend/, .venv must be active)
uvicorn main:app --reload --port 8000
```

Path alias: `@/*` → `frontend/*` (set in `tsconfig.json`).

## Architecture

### Frontend structure

| Path | Purpose |
|------|---------|
| `app/layout.tsx` | Root: Poppins font, Navbar, Footer, BackToTop, SEO metadata |
| `app/page.tsx` | Homepage: hero, about, class cards, how-it-works |
| `app/class{9,10,11,12}/page.tsx` | Per-class result finder pages (thin wrappers around `ResultFinder`) |
| `app/history/page.tsx` | Search history + cache stats viewer |
| `components/ResultFinder.tsx` | Core search form + SSE consumer + cache integration |
| `components/ResultsTable.tsx` | Sortable table with PDF export |
| `components/IndividualResultCard.tsx` | Graded card with image/PDF export, social sharing |
| `lib/api.ts` | SSE stream consumer and API client |
| `lib/cache.ts` | localStorage caching (roll, range, query) + search history |
| `lib/utils.ts` | `normalizeResult()`, `calcPercentage()`, `printTableHtml()` |
| `lib/config.ts` | `getSiteConfig()` — fetches announced years |

### Backend structure

| Path | Purpose |
|------|---------|
| `main.py` | FastAPI app, CORS, router registration |
| `routers/class_router.py` | Router factory — Pydantic `SearchRequest`, SSE `stream_results`, validation |
| `routers/class{9,10,11,12}.py` | Pre-built routers using factory |
| `utils/api_handler.py` | `fetch_result()` (dispatches BSEK/BIEK), `stream_results()` (ThreadPoolExecutor 100 workers), `filter_results()` |
| `configs/class{9,10,11,12}_config.py` | Per-class: `API_TYPE`, `BASE_URL`, `TOTAL_MARKS`, faculty/result type options |

### Search flow

1. Frontend sends `POST /api/search/class{class_num}` with `{type, query, startRoll, endRoll, year, faculty?, resultType?}`
2. Backend validates and streams results as SSE: `data: {"type":"result", "data":{...}}` then `data: {"type":"complete", "results":[...], "count":N}`
3. Frontend `lib/api.ts` consumes the stream, calls `onResult` per item, `onComplete` at the end
4. Results are cached in `localStorage` (roll-by-roll cache + query-to-rollNos mapping)

## Git push verification

Only push to GitHub when the user explicitly asks. NEVER commit, add, or push automatically. Only do so when the user explicitly requests it.

When asked to push, FIRST verify the logged-in git account:

```bash
git config --global user.name
git config --global user.email
```

Expected credentials:
- `user.name` → `ausafulislam`
- `user.email` → `ausafdev@gmail.com`

Only proceed with `git add`, `commit`, and `push` if both match. If they don't match, set them first:

```bash
git config --global user.name "ausafulislam"
git config --global user.email "ausafdev@gmail.com"
```

Then proceed with add, commit, and push.

## Important conventions

- **No tests exist** — do not try to run or add tests unless explicitly asked.
- **Neobrutalism theme** — bold borders (`border-2 border-border`), hard shadows (`shadow-shadow`), `bg-main` for primary actions, `bg-background`/`bg-secondary-background` for surfaces. Colors defined as CSS custom properties in `globals.css`.
- **Icons** use `lucide-react` via a custom registry in `lib/icons.tsx` — import `Icon` from `@/lib/icons` with `name` prop (snake_case strings).
- **shadcn/ui components** are in `components/ui/` — manually edited Radix primitives, NOT regenerated with CLI.
- **`components.json`** at root is for shadcn reference — do NOT run `shadcn add`.
- **Class 9 & 10** = BSEK (GET API, `hasFaculty=false`, `hasInstitute=true`). **Class 11 & 12** = BIEK (POST API, `hasFaculty=true`, `hasInstitute=false`).
- **`.env.local` and `.env` are gitignored.** Use `NEXT_PUBLIC_API_BASE` to override backend URL (defaults to `http://localhost:8000/api`).
- **Do not edit `node_modules/`, `.next/`, `__pycache__/`, `.venv/`.**

## API endpoints

| Method | Path | Notes |
|--------|------|-------|
| `GET` | `/api/health` | Returns `{"status":"ok"}` |
| `GET` | `/api/get-result-types/{class_num}/{year}` | Classes 11 & 12 only |
| `POST` | `/api/search/class{class_num}` | SSE streaming response |

## Upstream APIs (boards)

- **BSEK:** `GET https://www.boardsahulat.com/api/results/search?rollNo=X&board=bsek&class=N&year=Y`
- **BIEK:** `POST https://api.pksol.com/search` with `{faculty, value, roll_no, admin}` JSON body

## Environment variables

```
NEXT_PUBLIC_API_BASE=http://localhost:8000/api   # Backend URL (optional, defaults work locally)
```
