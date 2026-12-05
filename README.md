![Eden — Beyond the Headline](.github/assets/eden-hero-banner.png)

# Eden

**Forensic OSINT engine for image and video misinformation detection.**

**Live Deployment:** https://eden-frontend-pkzx.onrender.com

Eden ingests Instagram Reels, image posts, and local media uploads, extracts visual text and spoken transcripts via OpenCV, EasyOCR, FFmpeg, and Whisper, grounds factual assertions against live web search results, and synthesizes structured evidentiary dossiers through a multi-tier LLM cascade orchestrated with Django, Celery, and React.

[Architecture](#1-system-architecture) | [Ingestion and Processing](#2-ingestion-and-media-processing) | [Reasoning Cascade](#3-reasoning-and-grounding-cascade) | [Data Model and API](#4-data-model-and-rest-api) | [Frontend and Built-in Dossiers](#5-frontend-and-built-in-dossiers) | [Containers and Local Setup](#6-containers-and-local-setup) | [Repository Layout](#7-repository-layout)

---

## Stack Overview

| Layer | Technologies |
|---|---|
| Backend API | Python 3.11, Django 4.2, Django REST Framework 3.17, Gunicorn |
| Async Orchestration | Celery 5.6, Redis 7, background pipeline runner |
| Ingestion | `yt-dlp`, `instaloader`, `playwright` (headless fallback), chunked multipart upload |
| Media Processing | `opencv-python`, `ffmpeg`, `openai-whisper`, `easyocr`, remote Vision OCR fallback |
| AI and Verification | `google-genai` (Gemini Flash cascade), Hugging Face Inference (`Llama-3-8B` / `Mistral-7B`), offline heuristic engine, Pydantic v2 |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Framer Motion, GSAP |
| Containers and CI | Docker (`backend/Dockerfile`, `frontend/Dockerfile`), GHCR (`eden-backend`, `eden-frontend`), GitHub Actions, Render (`render.yaml`) |

---

## 1. System Architecture

```mermaid
flowchart TD
    U(["Client / Analyst"]) -->|URL or Multipart Upload| API["Django REST API (backend/api/)"]
    API -->|Create AnalysisJob| DB[("SQLite (dev) / PostgreSQL (prod)")]
    API -->|Enqueue or Dispatch| QUEUE["Celery + Redis / Async Pipeline"]

    subgraph PIPE["Forensic Processing Pipeline"]
        ING["Ingestion Service\nyt-dlp -> Instaloader -> Playwright"] -->|MediaAsset| STORE["Local Media Storage"]
        ING --> MODE{"analysis_mode"}
        MODE -->|text / frame / image| OCR["OCR Stage\nOpenCV Keyframes + EasyOCR / Vision API"]
        MODE -->|audio| ASR["ASR Stage\nFFmpeg 16kHz WAV + Whisper"]
        OCR --> SEARCH["Bounded Web Grounding\nDuckDuckGo HTML -> Yahoo Fallback"]
        ASR --> SEARCH
        SEARCH -->|Snippets + Citations| REASON["Reasoning Orchestrator\nPydantic ReportModel Validation"]
    end

    REASON -->|Persist AnalysisReport + ClaimRecords| DB
    UI["React 19 Dossier UI (frontend/)"] -->|Poll /api/jobs/id/status/| API
    API -->|Return Report JSON| UI
    UI -.->|Offline / Fresh Clone Fallback| EXAMPLES["Bundled Example Dossiers (#21, #22, #25)"]
```

### Design Constraints

- **Non-blocking job lifecycle:** Submission endpoints (`POST /api/jobs/`, `POST /api/upload/`) persist an `AnalysisJob` record, dispatch the pipeline off the request thread, and return immediately. The React client polls `/api/jobs/{id}/status/` until completion.
- **Adversarial media retrieval:** Social media ingestion uses a layered fallback chain (`yt-dlp` -> `instaloader` -> headless `playwright`) so rate limits or session blocks degrade retrieval latency rather than availability.
- **Memory-bounded OCR:** On constrained containers (e.g. 512 MB RAM), Eden routes preprocessed keyframes to a remote Vision API instead of loading local EasyOCR/PyTorch weights into resident memory.
- **Zero-backend demo resilience:** Dossiers `#21`, `#22`, and `#25` (including video and thumbnail assets) are bundled directly in `frontend/src/data/exampleDossiers.json` and `frontend/public/examples/` so fresh clones and static deployments render complete forensic dossiers out of the box.

---

## 2. Ingestion and Media Processing

### Supported Inputs

| Source | Accepted Formats / Targets | Notes |
|---|---|---|
| Remote URL (`URL`) | Instagram Reels, Instagram image/carousel posts, video URLs | Normalized and sanitized before retrieval; MD5 hash cache prevents duplicate runs |
| Direct Upload (`UPLOAD`) | `.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`, `.jpg`, `.jpeg`, `.png`, `.webp` | Streamed in chunks up to `500 MB` (`UPLOAD_MAX_FILE_SIZE_BYTES`) |

### Mode-Selective Extraction

| `analysis_mode` | `AnalysisType` | Extraction Stages |
|---|---|---|
| `text` | `TEXT` | Keyframe / image extraction via OpenCV, preprocessing (deskew + contrast normalization), OCR via EasyOCR or remote Vision |
| `audio` | `AUDIO` | Audio stream demuxing via FFmpeg to 16 kHz mono WAV, timestamped speech transcription via OpenAI Whisper |

For video inputs in frame/text mode, Eden samples keyframes using a duration-aware interval to bound CPU overhead:

```text
interval_seconds = max(2, floor(duration_seconds / 6))
```

---

## 3. Reasoning and Grounding Cascade

### Multi-Tier Fallback State Machine

```mermaid
stateDiagram-v2
    [*] --> Primary
    Primary: Gemini 2.5 Flash / 2.0 Flash
    Primary --> Secondary: HTTP 429 / 503 / Timeout
    Secondary: Gemini Flash-Lite / Fallback Tier
    Secondary --> Tertiary: Quota Exhausted
    Tertiary: Hugging Face (Llama-3-8B / Mistral-7B)
    Tertiary --> Offline: Network Unreachable
    Offline: Offline Forensic Heuristic Engine
    Primary --> Validate: Raw JSON Output
    Secondary --> Validate: Raw JSON Output
    Tertiary --> Validate: Raw JSON Output
    Offline --> Validate: Deterministic Struct
    Validate: Pydantic Schema Check (ReportModel / ClaimModel)
    Validate --> [*]: Validated Dossier Persisted
    Validate --> Secondary: Schema Validation Failure
```

### Bounded Parallel Web Grounding

Extracted claims are verified against live search results using a bounded thread pool (`ThreadPoolExecutor(max_workers=3)`) before the final report is synthesized:

1. Optimize up to 6-word keyword queries per claim (`search_query`).
2. Execute primary retrieval against DuckDuckGo HTML with URL sanitization.
3. Automatically fall back to Yahoo Search on rate limits or anti-bot challenges.

### Claim Classification Taxonomy

| Label | Definition |
|---|---|
| `VERIFIED_LIKELY_TRUE` | Corroborated by independent, credible retrieved sources |
| `PLAUSIBLE` | Consistent with available evidence without full independent confirmation |
| `UNVERIFIED` | Insufficient external grounding evidence retrieved |
| `OPINION_OR_SATIRE` | Subjective commentary, framing, or satire rather than a falsifiable fact |
| `MISLEADING_CONTEXT` | Factually accurate element presented with deceptive framing or omission |
| `LIKELY_FALSE` | Directly contradicted by retrieved evidence |
| `HIGH_RISK` | False or unsubstantiated claim carrying material real-world harm |

---

## 4. Data Model and REST API

### Entity Relationship Diagram

```mermaid
erDiagram
    AnalysisJob ||--o{ MediaAsset : owns
    AnalysisJob ||--o| AnalysisReport : produces
    AnalysisJob ||--o{ ClaimRecord : contains

    AnalysisJob {
        int id PK
        string instagram_url
        string original_filename
        string ingestion_source
        string analysis_type
        string status
        text processing_phase
        text error_message
        datetime created_at
    }
    MediaAsset {
        int id PK
        int job_id FK
        string asset_type
        string file_path
        bigint file_size
        string processing_status
        json metadata
    }
    AnalysisReport {
        int id PK
        json report_data
        datetime created_at
    }
    ClaimRecord {
        int id PK
        int job_id FK
        text claim_text
        string detection_source
        string classification_label
        float confidence_score
        text contextual_reasoning
    }
```

### Job Lifecycle States

```text
PENDING -> DOWNLOADING -> PROCESSING -> ANALYZING -> GENERATING_REPORT -> COMPLETED | FAILED
```

### REST Endpoints (`backend/api/urls.py`, `backend/core/urls.py`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/healthz` | Lightweight root liveness probe for Render / container orchestration |
| `GET` | `/api/health/` | API service health status and timestamp |
| `GET` | `/api/jobs/` | List recorded `AnalysisJob` entries |
| `POST` | `/api/jobs/` | Submit an Instagram/video URL for asynchronous analysis |
| `GET` | `/api/jobs/{id}/` | Retrieve full `AnalysisJob` payload with nested report, claims, and media assets |
| `GET` | `/api/jobs/{id}/status/` | Poll job `status`, `processing_phase`, `error_message`, and `risk_score` |
| `POST` | `/api/upload/` | Upload a local video or image (`multipart/form-data`) for analysis |

#### Example: `POST /api/jobs/`

```json
{
  "instagram_url": "https://www.instagram.com/reel/...",
  "analysis_mode": "audio"
}
```

#### Example: `GET /api/jobs/{id}/status/`

```json
{
  "id": 25,
  "status": "ANALYZING",
  "processing_phase": "Verifying extracted claims against live web sources",
  "error_message": "",
  "instagram_url": "https://www.instagram.com/...",
  "original_filename": "",
  "risk_score": null
}
```

#### Example: `POST /api/upload/`

```text
Content-Type: multipart/form-data
file: <binary (.mp4 | .mov | .avi | .mkv | .webm | .jpg | .jpeg | .png | .webp)>
analysis_mode: "text" | "audio"
```

---

## 5. Frontend and Built-in Dossiers

### Client Routing and Fallback Flow

```mermaid
flowchart LR
    R0["/ (LandingPage)"] --> R1["/app (EdenHome)"]
    R1 -->|Submit URL or Upload| API["Backend API"]
    R1 -->|Open Case| R2["/operation/:id (ReportDashboard)"]
    R1 --> R3["/operations (OperationsDirectory)"]
    R1 --> R4["/library (ResearchLibrary)"]
    R1 --> R5["/pipeline (PipelinePreview)"]
    R2 -->|Fetch Job| API
    API -.->|Backend Offline or Missing ID| BUNDLE["exampleDossiers.json (#21, #22, #25)"]
    BUNDLE --> R2
```

### Key Frontend Modules (`frontend/src/`)

| Module | Responsibility |
|---|---|
| `components/home/LandingPage.jsx` | Intro sequence, ambient Web Audio controller, entry into `/app` |
| `components/home/EdenHome.jsx` | Ingestion console, horizontal **BEYOND THE FRAME** feature showcase, dossier launcher |
| `components/ReportDashboard.jsx` | Bento dossier view: risk gauge, summary, claim cards, verdict breakdown, OCR block, timeline |
| `components/IntelNetworkGraph.jsx` | Interactive claim-to-evidence relationship graph |
| `components/AudioWaveVisualizer.jsx` | Waveform/spectrogram playback and transcript anchoring |
| `components/CustomCursor.jsx` | Global `#FF551A` 8-point starburst cursor using `mix-blend-mode: difference` |
| `data/exampleDossiers.json` | Bundled reference dossiers (`#21` video + thumbnail, `#22` image, `#25` image) |
| `hooks/useOperationHistory.js` | Merges live API history with `localStorage` and built-in example dossiers |

---

## 6. Containers and Local Setup

### Pre-built Container Packages (GHCR)

Docker images are published automatically from `main` and release tags via [.github/workflows/docker-publish.yml](.github/workflows/docker-publish.yml):

| Service | Registry Image | Dockerfile |
|---|---|---|
| Backend | `ghcr.io/immohammedsahil/eden-backend:latest` | [backend/Dockerfile](backend/Dockerfile) |
| Frontend | `ghcr.io/immohammedsahil/eden-frontend:latest` | [frontend/Dockerfile](frontend/Dockerfile) |

```bash
docker pull ghcr.io/immohammedsahil/eden-backend:latest
docker pull ghcr.io/immohammedsahil/eden-frontend:latest
```

### Local Development

#### Prerequisites

| Dependency | Version / Notes |
|---|---|
| Python | `3.11+` |
| Node.js | `20+` |
| FFmpeg | Available on `PATH` for audio demuxing |
| Redis | `7+` (`docker compose up -d redis` via [docker-compose.yml](docker-compose.yml)) |

#### 1. Configure Environment

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Primary Google Gemini API key |
| `SECRET_KEY` | Django cryptographic secret key |
| `DEBUG` | `True` for local dev, `False` for production |
| `CELERY_BROKER_URL` | Redis broker URI (default `redis://localhost:6379/0`) |
| `HUGGINGFACE_API_KEY` | Optional tertiary LLM fallback token |
| `DATABASE_URL` | Optional PostgreSQL DSN (defaults to SQLite locally) |

#### 2. Start Services

```bash
# Terminal 1 — Redis broker
docker compose up -d redis

# Terminal 2 — Django REST API
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Terminal 3 — Celery worker
cd backend
python -m celery -A core worker --loglevel=info --pool=solo   # omit --pool=solo on Linux/macOS

# Terminal 4 — React frontend
cd frontend
npm ci
npm run dev
```

### Verification Commands

```bash
# Backend lint & Django checks
cd backend
flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
python manage.py check

# Frontend production build & lint
cd frontend
npm run build
npm run lint
```

---

## 7. Repository Layout

```text
Eden/
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       ├── ci.yml                 # Flake8, Django system check, Vite build
│       └── docker-publish.yml     # GHCR image builds (eden-backend, eden-frontend)
├── backend/
│   ├── analysis/                  # Gemini / Hugging Face / offline heuristic providers
│   ├── api/                       # DRF ViewSets, upload endpoint, serializers, URL routing
│   ├── config/                    # Optional Instagram session cookie store
│   ├── core/                      # Django settings, Celery app, CORS, root URLs
│   ├── core_app/                  # AnalysisJob, MediaAsset, AnalysisReport, ClaimRecord models
│   ├── ingestion/                 # yt-dlp / Instaloader / Playwright retrieval + MD5 cache
│   ├── processing/                # OpenCV frame sampling, EasyOCR / Vision OCR, Whisper ASR
│   ├── reports/                   # Report assembly helpers
│   ├── build.sh                   # Render build & migration script
│   ├── Dockerfile                 # Python 3.11 + FFmpeg + Gunicorn image
│   └── requirements.txt
├── frontend/
│   ├── public/examples/           # Static media assets for built-in Dossiers #21, #22, #25
│   ├── src/
│   │   ├── components/            # Landing, Home, ReportDashboard, graphs, cursor, HUD
│   │   ├── data/                  # exampleDossiers.json
│   │   ├── hooks/                 # useOperationHistory, useMediaQuery
│   │   ├── services/              # REST API client + risk scoring
│   │   └── utils/                 # GSAP scroll helpers
│   ├── Dockerfile                 # Node 20 build + Nginx SPA server
│   └── package.json
├── API_REFERENCE.md
├── ARCHITECTURE.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE                        # MIT License
├── SECURITY.md
├── docker-compose.yml
└── render.yaml
```

---

## License

Released under the [MIT License](LICENSE). See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines and [SECURITY.md](SECURITY.md) for vulnerability reporting.
