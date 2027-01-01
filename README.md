# Lovable Lab Tools

A split-screen developer productivity workspace combining a live HTTPS project preview with time tracking, categorised notes, local document template generators, and Supabase-backed project management and sharing.

---

## Features

- **Live Project Preview (`/`):** Load any `https://` site (or `http://localhost` / `127.0.0.1` for local development) in a sandboxed iframe alongside a collapsible tools sidebar.
- **Time Tools:** Drift-free countdown Timer, Stopwatch, and Alarm with completion chimes and toast notifications.
- **Structured Notes:** Create, categorise (`Bug`, `Feature`, `Flow`, `Idea`, `General`), edit, delete, and export notes to JSON (`localStorage`, cleared automatically on sign-out).
- **Local Template Generators:** Deterministic local scaffolding for Product Requirements Documents (PRD), Supabase SQL schemas with RLS policies, and Knowledge Base files with copy and download support.
- **Authentication & Projects (`/auth`, `/projects`):** Email/password authentication (12+ character policy, password reset, and Terms/Privacy consent), saved projects, and collaborator sharing (`View` / `Edit` access).
- **GDPR & Legal Controls (`/profile`, `/privacy`, `/terms`, `/cookies`):** Self-service JSON data export (Article 15) and owned-project/local-data deletion (Article 17).
- **Theme Persistence:** Light and dark mode saved across all routes.

---

## Architecture Overview

- **Frontend:** React 18, TypeScript, Vite 5, React Router 6, TanStack Query, Tailwind CSS, shadcn/ui (`@radix-ui/*`)
- **Backend:** Supabase (Authentication, PostgreSQL with Row-Level Security, RPC `get_project_access`)
- **Hosting & CI:** Netlify (`netlify.toml` SPA fallback + CSP/HSTS/security headers) and GitHub Actions (`.github/workflows/ci.yml`)

### Key Directories

```text
src/
├── components/
│   ├── projects/        # ProjectFormDialog, ProjectShareDialog
│   ├── tools/           # TimeTools, NotesTools, GeneratorTools
│   ├── ui/              # shadcn/ui primitives & SplitPanel
│   ├── ErrorBoundary.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── ProjectPreview.tsx
│   ├── Sidebar.tsx
│   └── UserMenu.tsx
├── contexts/            # AuthContext, ThemeContext
├── hooks/               # useProjects, useTools, useToast
├── integrations/supabase/
├── pages/               # Index, Auth, Projects, Teams, Profile, LegalPages, NotFound
├── services/            # projectService (Supabase CRUD & GDPR export)
└── utils/               # urlValidation, projectAccess
tests/                   # Node native test runner unit tests
```

---

## Getting Started

### Prerequisites

- **Node.js 20+** (Node 22 LTS recommended) and **npm**
- **Git**
- A **Supabase** project for authentication and database persistence

### Local Setup

1. Clone the repository and enter the project folder:
   ```sh
   git clone <YOUR_GIT_URL>
   cd lovable-lab-tools
   ```

2. Install dependencies:
   ```sh
   npm install
   ```

3. Create a `.env` file in the project root from `.env_example` with your public Supabase client keys (never put `SUPABASE_SERVICE_ROLE_KEY` in client `.env` files):
   ```env
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-public-anon-key"
   ```

4. Start the development server:
   ```sh
   npm run dev
   ```

5. Open `http://localhost:8080/` in your browser.

---

## Development & Quality Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server on port `8080` |
| `npm run type-check` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run unit tests (`node --test tests/*.test.mjs`) |
| `npm run build` | Build production bundle into `dist/` with route & vendor chunk splitting |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Usage Examples

- **Previewing a local app:** Start your target app locally (e.g. `http://localhost:5173`), paste that URL into the **Project Preview** bar in Lovable Lab Tools, and click **Load**.
- **Saving & sharing a project:** Sign in at `/auth`, click **Save Project** in the preview header, add a title, description, and tool tags, then manage collaborator `View` or `Edit` access from `/projects`.
- **Pre-push quality check:**
  ```sh
  npm run type-check
  npm run lint
  npm test
  npm run build
  ```

---

## Security & Deployment

- **Security Headers & Routing:** `netlify.toml` configures SPA fallback (`/* -> /index.html` with HTTP 200), HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and a Content Security Policy scoped to `'self'` and `https://*.supabase.co`.
- **Secrets Hygiene:** `.env*`, `docs/`, and `docs/SECRETS.md` are excluded from Git via `.gitignore`. Keep server-side credentials strictly in Supabase or hosting environment variables.
- **CI Pipeline:** `.github/workflows/ci.yml` runs `type-check`, `lint`, `build`, `test`, and `npm audit --audit-level=high` on pushes and pull requests to `main`.

---

## License

This project is licensed under the MIT License.
