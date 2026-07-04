# ResultSahulat — Backend

FastAPI backend for the ResultSahulat board exam result finder. Handles concurrent fetching from BSEK and BIEK board APIs with SSE streaming support.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Python 3.12 | Runtime |
| FastAPI | REST framework with async support |
| Uvicorn | ASGI server |
| Requests | HTTP client for board API calls |
| Pydantic | Request/response validation |
| ThreadPoolExecutor | Concurrent roll-number fetching (up to 100 workers) |

## Project Structure

```
├── main.py                   App entry point, CORS, router registration, health endpoint
├── config.py                 Global constants (SUPPORTED_CLASSES)
├── requirements.txt          Python dependencies
├── .env                      Environment variables (BSEK/BIEK API keys, URLs)
├── .env.example              Environment variable template
├── routers/
│   ├── __init__.py           Aggregates all class routers under /api prefix + /api/health
│   ├── class_router.py       Router factory (Pydantic SearchRequest, SSE streaming, validation)
│   ├── class9.py             Router for Class 9 (BSEK)
│   ├── class10.py            Router for Class 10 (BSEK)
│   ├── class11.py            Router for Class 11 (BIEK)
│   └── class12.py            Router for Class 12 (BIEK)
├── configs/
│   ├── __init__.py           Dynamic config loader (get_class_config)
│   ├── class9_config.py      BSEK — GET API, no faculty, has institute, TOTAL_MARKS=550
│   ├── class10_config.py     BSEK — GET API, no faculty, has institute, TOTAL_MARKS=1100
│   ├── class11_config.py     BIEK — POST API, has faculty, result types, TOTAL_MARKS=550
│   └── class12_config.py     BIEK — POST API, has faculty, result types, TOTAL_MARKS=1100
├── utils/
│   ├── api_handler.py        fetch_result, stream_results (ThreadPoolExecutor), filter_results
│   └── validators.py         Roll range, search query, year, class validation
└── migrations/
    └── 001_site_config.sql   SQLite schema for site_config table (marquee announcements)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check — returns `{"status":"ok"}` |
| `GET` | `/api/get-result-types/{class_num}/{year}` | Available result types (Classes 11 & 12 only) |
| `POST` | `/api/search/class{class_num}` | Search results (SSE streaming response) |

### Search Request Body

```json
{
  "type": "range",
  "query": "",
  "startRoll": "10101",
  "endRoll": "10200",
  "year": "2025",
  "faculty": "sm",
  "resultType": "reg-p2-a-2025"
}
```

- `type`: `range`, `individual`, `name`, or `institute`
- `faculty` & `resultType`: required for Classes 11 & 12 only

### SSE Response Format

```
data: {"type": "result", "data": {"rollNo": "10101", "studentName": "...", ...}}
data: {"type": "result", "data": {...}}
data: {"type": "complete", "results": [...], "count": 42}
data: {"type": "error", "message": "Network error..."}
```

## Upstream Board APIs

### BSEK (Classes 9 & 10)

`GET https://www.boardsahulat.com/api/results/search?rollNo=X&board=bsek&class=N&year=Y`

### BIEK (Classes 11 & 12)

`POST https://api.pksol.com/search` with JSON body `{faculty, value, roll_no, admin}`

## Getting Started

### Prerequisites

- Python 3.12+
- pip

### Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at [http://localhost:8000](http://localhost:8000).  
Interactive API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Configuration

### `config.py`

| Constant | Value | Description |
|----------|-------|-------------|
| `SUPPORTED_CLASSES` | `[9, 10, 11, 12]` | Enabled classes |

Per-class settings (`MAX_WORKERS`, `REQUEST_TIMEOUT`, `TOTAL_MARKS`, `MIN_YEAR`) are defined in each `configs/class{9,10,11,12}_config.py`.

### Per-Class Config (`configs/class{9,10,11,12}_config.py`)

Each class config specifies:
- `API_TYPE` — `"bsek"` or `"biek"` (determines fetcher)
- `BASE_URL` — Upstream board API endpoint
- `TOTAL_MARKS` — Maximum obtainable marks
- `hasFaculty` / `hasInstitute` — UI feature flags
- `FACULTY_OPTIONS` — Faculty mapping (BIEK only)
- `get_result_type_options(year)` — Result type dropdown (BIEK only)
- Board-specific query parameters

## Version

**2.3.0** — supports frontend admin panel, push notification dispatch with Urgency: high / TTL:0 headers, subscriber management

## Deployment

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Can be deployed on any Python ASGI platform (Railway, Render, DigitalOcean, etc.).
