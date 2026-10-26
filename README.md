# E-commerce

A generic e-commerce storefront with an integrated CMS and WhatsApp checkout, organized as a
light monorepo with an independent frontend, backend and infra layer.

```
ecommerce_base/
├── frontend/   # Next.js (App Router) + TypeScript + TailwindCSS + shadcn/ui
├── backend/    # NestJS + Prisma + PostgreSQL + MinIO
├── infra/      # Docker Compose, NGINX (reverse proxy), environment variables
└── docs/       # Architecture, design system and coding conventions (local-only, gitignored)
```

Each app has its own install/build cycle. Production integration happens through
`infra/docker-compose.yml`, which orchestrates Postgres, MinIO, the API, the web app and the
NGINX reverse proxy.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, TailwindCSS, shadcn/ui, Lucide, Framer Motion |
| State/data | TanStack Query, Axios, Formik, Yup |
| Backend | NestJS, TypeScript, Prisma ORM, PostgreSQL |
| Storage | MinIO (S3-compatible) |
| Auth | JWT + refresh token + RBAC (role-based access control) |
| Infrastructure | Docker, Docker Compose, NGINX, VPS deploy |

Node.js 20+, pnpm 9+, Docker and Docker Compose (for the integrated environment).

## Local setup

### 1. Support infrastructure (Postgres + MinIO)

```bash
cd infra
cp .env.example .env
docker compose up -d postgres minio
```

### 2. Backend (API)

```bash
cd backend
cp .env.example .env
pnpm install
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
pnpm start:dev          # http://localhost:3333 (Swagger at /docs)
```

### 3. Frontend (Web)

```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev                # http://localhost:3000
```

### Integrated environment (Docker)

```bash
cd infra
docker compose up --build
```

| Service | URL |
|---|---|
| Web | http://localhost |
| API | http://localhost/api |
| MinIO Console | http://localhost:9001 |

## Scripts

### Backend (`backend/`)

| Script | What it does |
|---|---|
| `pnpm run lint` | ESLint, writes fixes |
| `pnpm run format` | Prettier, writes |
| `pnpm test` | Unit tests (Jest) |
| `pnpm run build` | Compiles to `dist/` (Nest CLI) |
| `pnpm run prisma:generate` | Regenerates the Prisma client |
| `pnpm run prisma:migrate` | New migration in development |
| `pnpm run prisma:deploy` | Applies pending migrations (CI/production) |
| `pnpm run prisma:seed` | Seeds the database |

### Frontend (`frontend/`)

| Script | What it does |
|---|---|
| `pnpm run lint` | `next lint` |
| `pnpm run format` | Prettier, writes |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm run build` | Production build (Next.js) |

## Local CI (git hooks)

```bash
git config core.hooksPath .githooks
```

Enables `pre-commit` (Prettier + ESLint over the staged files, for both `backend/` and
`frontend/`) and `pre-push` (runs the same jobs as `.github/workflows/ci.yml`, via
`scripts/ci-local.sh`, against a clean clone of every commit about to be pushed).

## Documentation

- [`CLAUDE.md`](CLAUDE.md) — architectural conventions and standards (read before writing code)
- [`docs/README.md`](docs/README.md) — full documentation map (`docs/` is local-only, gitignored)

## Deploy

VPS via `infra/docker-compose.yml`, behind NGINX with Let's Encrypt. The `docker` CI job builds
the `backend/Dockerfile` and `frontend/Dockerfile` images (no push) to confirm they still build on
every push.
