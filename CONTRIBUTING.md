# Contributing to Eden

Thank you for your interest in contributing to **Eden** — a forensic OSINT engine for image and video misinformation detection.

Please review our [Code of Conduct](CODE_OF_CONDUCT.md) before participating. For security vulnerabilities, do **not** open a public issue; follow the private reporting instructions in [SECURITY.md](SECURITY.md).

---

## Repository Structure

```text
Eden/
├── backend/              # Django 4.2 + DRF + Celery pipeline (ingestion, OCR, ASR, verification)
├── frontend/             # React 19 + Vite + Tailwind CSS 4 forensic dashboard & landing UI
├── .github/workflows/    # CI checks (flake8, Django check, Vite build) & GHCR container publishing
├── ARCHITECTURE.md       # Pipeline architecture & multi-tier fallback cascade
├── API_REFERENCE.md      # REST API contracts & payload schemas
├── docker-compose.yml    # Local Redis 7 service
└── render.yaml           # Production deployment blueprint
```

---

## Local Development Setup

### Prerequisites

- **Python** `3.11+`
- **Node.js** `20+` and `npm`
- **FFmpeg** (required on `PATH` for audio demuxing and frame extraction)
- **Redis** `7+` (or Docker to run `docker compose up -d redis`)

### 1. Clone & Configure Environment

```bash
git clone https://github.com/imMohammedSahil/Eden.git
cd Eden
cp .env.example .env
```

Set `GEMINI_API_KEY` and any optional overrides in `.env` (never commit `.env` or credential files).

### 2. Backend (Django + Celery)

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

To run asynchronous Celery tasks locally, start Redis (`docker compose up -d redis`) and launch a worker in a separate terminal:

```bash
cd backend
celery -A core worker --loglevel=info
```

*(For lightweight synchronous testing without a separate worker, set `CELERY_TASK_ALWAYS_EAGER=True`.)*

### 3. Frontend (React + Vite)

```bash
cd frontend
npm ci
npm run dev
```

The Vite dev server starts on `http://localhost:5173`. Built-in example dossiers (`#21`, `#22`, `#25`) are bundled in `frontend/src/data/exampleDossiers.json` and `frontend/public/examples/` so UI work can be tested even without running a live backend ingestion job.

---

## Code Quality & CI Checks

All pull requests against `main` must pass the [Eden CI Pipeline](.github/workflows/ci.yml). Run these locally before pushing:

### Backend Checks

```bash
cd backend
flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
flake8 . --count --exit-zero --max-complexity=10 --max-line-length=127 --statistics
python manage.py check
```

### Frontend Checks

```bash
cd frontend
npm run build
```

### Formatting & Conventions

- Follow `.editorconfig` (UTF-8, 4-space indentation for Python, 2-space indentation for JS/JSX/JSON/YAML).
- Keep functions modular and avoid duplicating API or pipeline logic.
- Preserve existing architecture docs and update [API_REFERENCE.md](API_REFERENCE.md) or [ARCHITECTURE.md](ARCHITECTURE.md) if you change endpoints or pipeline stages.

---

## Branching & Pull Request Workflow

1. **Fork** the repository and create a topic branch from `main`:
   - `feat/<short-description>` — new features or UI capabilities
   - `fix/<short-description>` — bug fixes
   - `perf/<short-description>` — pipeline or rendering optimizations
   - `docs/<short-description>` — documentation updates
   - `ci/<short-description>` / `chore/<short-description>` — tooling, Docker, or maintenance
2. **Use Conventional Commits** where possible (e.g. `feat(api): ...`, `fix(ui): ...`, `docs: ...`, `ci: ...`).
3. **Verify locally** that `python manage.py check`, `flake8`, and `npm run build` pass cleanly.
4. **Open a Pull Request** against `main` using the [PR template](.github/PULL_REQUEST_TEMPLATE.md), noting which pipeline subsystems or UI flows were verified.
