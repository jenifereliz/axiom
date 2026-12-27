# Axiom

Self-verifying document intelligence and secure collaboration platform.  
See [docs/Axiom_-_Project_Specification.pdf](docs/Axiom_-_Project_Specification.pdf) for the full project specification.

## Repository Structure

```text
axiom/
├── docs/                  # Project specification and reference docs
├── frontend/              # React + TypeScript + Vite app
│   └── src/
│       ├── pages/         # Page components (Sign in, Register, Upload, etc.)
│       ├── components/    # Reusable UI components (navbar, sidebar, cards, etc.)
│       ├── services/      # API helpers (mock data first, FastAPI later)
│       └── types/         # Shared TypeScript interfaces/types
└── backend/               # Python + FastAPI API server
    └── app/
        └── main.py        # FastAPI entrypoint (/api/health)
```

## Quick Start

### 1. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`. Requests to `/api/*` are automatically proxied to `http://localhost:8000` (see `frontend/vite.config.ts`).

Optional copy for env overrides:

```bash
cp .env.example .env
```

Useful scripts:
- `npm run dev` — start local dev server
- `npm run build` — type-check with TypeScript and build for production
- `npm run lint` — run ESLint

> **TypeScript note:** Strict mode is enabled in `frontend/tsconfig.app.json`. Unused imports or variables will cause `npm run build` to fail, so run `npm run build` before pushing.

### 2. Backend

> **Python version note:** The starter API works on recent Python versions, but when adding OCR/ML/PDF libraries from the spec (`paddleocr`, `opencv-python`, `torch`/Table Transformer, `scikit-learn`, `PyMuPDF`), prefer **Python 3.11 or 3.12** inside your virtual environment for reliable wheel support.

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Runs at `http://localhost:8000`. Check `http://localhost:8000/api/health` (or interactive docs at `http://localhost:8000/docs`).

## Starter Setup Notes

- **Routing & data fetching:** `frontend/src/main.tsx` already wraps `<App />` in `BrowserRouter` (`react-router-dom`) and `QueryClientProvider` (`@tanstack/react-query`).
- **Light / dark theme:** `frontend/src/index.css` defines CSS variables for both light and dark modes. You can override the OS preference anytime via:
  ```js
  document.documentElement.dataset.theme = 'dark' // or 'light'
  ```
- **API helper:** `frontend/src/services/api.ts` provides a small `apiFetch` helper pointing at `/api`.
- **Icons (optional):** If you want icons for folders, files, and settings, run `npm install lucide-react` inside `frontend/`.

## Initial Frontend Pages (Suggested Route Map)

| Page | Suggested Route | Spec Reference |
|---|---|---|
| Sign In | `/login` | #1 Sign In and Register |
| Registration | `/register` | #1 Sign In and Register |
| Overview / Home (docs done, recent docs, Go-to-Workspace) | `/` | #2 Home (Workspace Overview)* |
| Upload (multi-file upload + progress bar) | `/upload` | #3 Upload |
| Workspace (folders, files, access management) | `/workspace` | Extends spec #2, #14, #17 |
| Settings (profile, password, currency, units, theme) | `/settings` | #19 Settings |

\* Keeping the main overview at `/` leaves `/documents/:id/dashboard` available for the per-document Plotly analytics dashboard (#9) later.

## Git Workflow

1. Pull latest changes before starting: `git pull origin main`
2. Create a branch for your feature (optional but recommended): `git checkout -b feat/login-page`
3. Make sure you are **not** committing `node_modules/`, `.venv/`, or `.env` (already ignored in `.gitignore`).
4. Commit and push:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push -u origin <branch-name>
   ```
