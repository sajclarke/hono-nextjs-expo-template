# hono-nextjs-expo-template

A production-ready fullstack monorepo starter for geo-tagged field-reporting applications. Ships a Hono API, a Next.js 15 dashboard with a live map, and an Expo mobile app — all sharing typed schemas and wired to the same PostgreSQL database.

Built and proven on a real government field-reporting platform. Open-sourced as a reusable template.

---

## Stack

| Layer | Technology |
|---|---|
| Package manager | pnpm 11 (workspaces) |
| Build orchestration | Turborepo 2 |
| Language | TypeScript 5.8+ (strict) |
| API | Hono 4 · `@hono/node-server` · `@hono/zod-validator` |
| Database | PostgreSQL 16 · DrizzleORM |
| Auth | Better Auth (anonymous + email/password + admin plugin) |
| Storage | S3-compatible — MinIO (dev) · Railway Buckets (prod) |
| Web | Next.js 15 App Router · React 19 · Tailwind CSS v4 |
| Web data | TanStack Query v5 · TanStack Table v8 · Leaflet · Chart.js v4 |
| Mobile | Expo SDK 56 · Expo Router · React Native 0.85 |
| Shared types | `@app/shared` — Zod schemas + constants |
| Email | Plunk (transactional) |
| Observability | Sentry (prod) · Umami analytics (web) |
| Deployment | Railway (API) · Vercel (web) · EAS (mobile) |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       pnpm Workspace Root                        │
│         turbo.json orchestrates build / dev / test / e2e        │
└─────────────────────────────────────────────────────────────────┘
         │               │               │
  @app/shared       @app/api         @app/web / @app/mobile
  (Zod schemas)   (Hono v1)          (consumers)
```

```mermaid
flowchart TB
  subgraph monorepo [pnpm Workspace]
    subgraph api [packages/api — HonoJS]
      BA[Better Auth]
      DR[DrizzleORM]
      HO[Routes v1 + SSE]
      ST[Storage Adapter]
      RL[Rate Limiter]
      PL[Plunk Email]
    end
    subgraph web [packages/web — Next.js 15]
      RSC[App Router]
      TQ[TanStack Query]
      LF[Leaflet Map + Workflow]
      CJ[Chart.js v4]
    end
    subgraph mobile [packages/mobile — Expo SDK 56]
      ER[Expo Router]
      MK[Mock layer → live API]
      OQ[offlineQueue]
    end
    subgraph shared [packages/shared]
      ZS[Zod Schemas]
      AV[API_VERSION]
    end
  end
  PG[(PostgreSQL)]
  MN[MinIO — dev]
  RBK[Railway Bucket — prod]

  api --> DR --> PG
  api --> ST
  ST -->|dev| MN
  ST -->|prod| RBK
  web -->|fetch /api/v1/*| api
  mobile -->|fetch /api/v1/*| api
  shared --> api
  shared --> web
  shared --> mobile
```

---

## Packages

| Package | Purpose | Port |
|---|---|---|
| `packages/api` | HonoJS REST API + SSE stream + file uploads | 3000 |
| `packages/web` | Next.js dashboard — map, table, statistics, admin | 3001 |
| `packages/mobile` | Expo React Native app — submit and view reports | — |
| `packages/shared` | Zod schemas + type exports + constants | — |

---

## Quick Start

### 1. Prerequisites

- Node.js >= 20
- pnpm >= 11 (`npm i -g pnpm`)
- Docker Desktop

### 2. Start local infrastructure

```bash
docker compose up -d
```

This starts:
- PostgreSQL 16 on `:5432`
- MinIO (S3-compatible storage) on `:9000` / `:9001` (console)

### 3. Install dependencies

```bash
pnpm install
```

### 4. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local — defaults work for local Docker out of the box
```

### 5. Run database migrations

```bash
pnpm db:migrate
```

### 6. Start all services

```bash
pnpm dev
```

- API: http://localhost:3000
- Web dashboard: http://localhost:3001
- Mobile: run `pnpm start` inside `packages/mobile` then scan the QR code

---

## Key Commands

```bash
pnpm dev          # Start all packages in watch mode
pnpm build        # Build all packages
pnpm typecheck    # Type-check all packages
pnpm lint         # Lint all packages
pnpm test         # Unit + integration tests (once configured per PLAN.md)
pnpm e2e          # Playwright E2E tests (web)
pnpm db:migrate   # Run pending DrizzleORM migrations
pnpm db:studio    # Open Drizzle Studio (visual DB browser)
```

---

## Development Approach

This template enforces two practices baked into `AGENTS.md` and `.cursor/rules/`:

### Phased Development

Work progresses through numbered phases. Never begin a phase before its predecessor is complete. The phases are tracked in [`PLAN.md`](./PLAN.md):

```
Phase 0 → monorepo foundation
Phase 1 → backend API (DB, auth, routes, storage)
Phase 2 → web dashboard (mock-first)
Phase 3 → mobile app (mock-first)
Phase 4 → environment management
Phase 5 → tests (unit + E2E)  ← gate before live integration
Phase 6 → live API integration (swap mock layer)
Phase 7 → optional AI/ML feature
```

### Mock-First UI Development

Every screen is built and fully reviewed against in-memory mock data (`src/mocks/`) **before** any live API call is wired. The Phase 6 swap is a single import change because both the mock hook and the real hook return the same typed shape.

### TDD — Red-Green-Refactor

Every feature follows: write a failing test → write minimum code to pass → refactor. No feature ships without tests. See `.cursor/rules/tdd.mdc`.

---

## Environment Variables

See [`.env.example`](./.env.example) for the full annotated list.

Key variables:

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | api | PostgreSQL connection (pooled) |
| `BETTER_AUTH_SECRET` | api + web | 32-char shared secret |
| `BETTER_AUTH_URL` | api + web | Public API base URL |
| `S3_ENDPOINT` | api | Set for MinIO dev; omit for Railway Bucket prod |
| `BUCKET_NAME` | api | Storage bucket name |
| `PLUNK_API_KEY` | api | Transactional email; omit in dev |
| `NEXT_PUBLIC_API_URL` | web | API base URL seen by browser |
| `EXPO_PUBLIC_API_URL` | mobile | API base URL seen by mobile app |

---

## Deployment

| Service | Provider | Config |
|---|---|---|
| API | Railway | `packages/api/Dockerfile` · health check at `/health` |
| Database (prod) | Neon PostgreSQL | `DATABASE_URL` (pooled) + `DATABASE_URL_UNPOOLED` (migrations) |
| Storage (prod) | Railway Buckets | S3-compatible; env vars auto-injected |
| Web dashboard | Vercel | `packages/web/vercel.json` |
| Mobile | EAS Build + Submit | `packages/mobile/eas.json` |

See the [Railway setup](https://railway.app), [Vercel docs](https://vercel.com/docs), and [EAS docs](https://docs.expo.dev/eas/) for deployment steps.

---

## Adapting to Your Domain

This template ships with generic placeholder names throughout. Search for `YOUR_` to find every customisation point:

### 1. Core identifiers — replace first

| Placeholder | What to set | File(s) |
|---|---|---|
| `YOUR_APP_NAME` | Your app's display name | `app.json`, `info.tsx`, `email.ts` |
| `YOUR_ORG` | Your organisation's reverse-DNS prefix | `app.json` (bundle ID) |
| `YOUR_APP` | Your app's identifier slug | `app.json` (bundle ID) |
| `YOUR_APP_SLUG` | URL-safe app slug | `app.json` |
| `YOUR_ORGANIZATION` | Full organisation name for privacy policy | `info.tsx` |
| `YOUR_API_DOMAIN` | Production API domain | `.env.example`, `eas.json` |
| `YOUR_EXTERNAL_URL` | Info screen external link | `info.tsx` |
| `YOUR_EAS_PROJECT_ID` | EAS project UUID | `app.json` |

### 2. Domain entity — rename the secondary attribute field

The `secondaryAttribute` field in the schema (and `SECONDARY_ATTRIBUTE_OPTIONS` in constants) is a placeholder for a binary/enum field specific to your domain. Examples:

- Wildlife tracking: rename to `juvenilesSeen` with options `["Yes", "No"]`
- Infrastructure inspection: rename to `requiresUrgentAction` with options `["Yes", "No"]`
- Incident reporting: rename to `injuriesReported` with options `["Yes", "No"]`

Files to update:
1. `packages/shared/src/constants.ts` — rename the constant and its values
2. `packages/shared/src/schemas/report.ts` — rename the field
3. `packages/api/src/db/schema.ts` — rename the DB column + add a new Drizzle migration
4. `packages/mobile/src/components/Card.tsx` — update the display label
5. `packages/mobile/src/components/Form.tsx` — update the form field label

### 3. Mock data — replace seed reports

`packages/mobile/src/mocks/reports.ts` contains 15 seed reports with placeholder world-city coordinates. Replace them with realistic data for your region and domain.

### 4. Database name

`docker-compose.yml` uses `appdb` / `app` / `app` as the DB name/user/password. Change these if needed and update `DATABASE_URL` in `.env.local`.

### 5. Colours

`packages/mobile/src/styles.ts` and Tailwind config contain the brand colours. Update `colors.primary` and the splash/icon background colour in `app.json`.

---

## API Routes

All routes under `/api/v1/`:

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/*` | — | Better Auth (all auth ops) |
| GET | `/api/v1/reports` | session | List with filters (status, date, search, page) |
| POST | `/api/v1/reports` | session | Create; emails all admins |
| GET | `/api/v1/reports/:id` | session | Single report with comments + assignment |
| PATCH | `/api/v1/reports/:id` | session | Update fields or status transition |
| DELETE | `/api/v1/reports/:id` | admin | Delete |
| GET | `/api/v1/reports/stream` | session | SSE stream of live events |
| POST | `/api/v1/reports/:id/comments` | session | Add comment |
| POST | `/api/v1/reports/:id/assign` | admin | Assign to admin user |
| GET | `/api/v1/reports/export` | admin | `?format=csv` or `?format=pdf` |
| GET | `/api/v1/statistics` | session | Counts by status + daily trend |
| GET | `/api/v1/users` | admin | List users |
| PATCH | `/api/v1/users/:id/role` | admin | Promote / demote |
| POST | `/api/v1/uploads` | session | Image upload → resize → S3 |

---

## Testing

Tests are scaffolded in `PLAN.md` Phase 5. The framework choices are:

| Package | Framework |
|---|---|
| `api` | Hono `.request()` test client · `vitest` |
| `web` | React Testing Library + `next/jest` · Playwright (E2E) |
| `mobile` | `jest-expo` + `@testing-library/react-native` · Detox (E2E) |

Web E2E tests are already written in `packages/web/e2e/`. Run them with:

```bash
cd packages/web && pnpm e2e
```

---

## Project Structure

```
hono-nextjs-expo-template/
├── docker-compose.yml          PostgreSQL + MinIO for local dev
├── turbo.json                  Turborepo pipeline
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .env.example                All env vars annotated
├── PLAN.md                     Phased development tracker — edit this
├── AGENTS.md                   AI agent instructions
├── .cursor/rules/              Cursor-native TDD + phase rules
└── packages/
    ├── shared/                 Zod schemas + constants (@app/shared)
    ├── api/                    HonoJS backend (@app/api)
    ├── web/                    Next.js dashboard (@app/web)
    └── mobile/                 Expo app (@app/mobile)
```

---

## Contributing

Issues and PRs welcome. When contributing:

1. Read `AGENTS.md` before writing code
2. Follow the TDD rule: test first, then implementation
3. Update `PLAN.md` when completing or adding phases
