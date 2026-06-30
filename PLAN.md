---
name: YOUR_APP_NAME
overview: >
  Replace this with a one-paragraph description of what you are building.
  Describe the domain problem, the platform (API + web dashboard + mobile app),
  and the target users.
todos:
  - id: phase0-monorepo
    content: "Set up pnpm workspaces + Turborepo; docker-compose.yml for PostgreSQL + MinIO; shared tsconfig; packages/shared Zod schemas + API_VERSION constant"
    status: pending
  - id: phase1-db
    content: "packages/api: DrizzleORM schema — define your domain tables; run drizzle-kit migration"
    status: pending
  - id: phase1-auth
    content: "packages/api: Better Auth — anonymous plugin, emailAndPassword (Plunk email handler), adminPlugin, account linking"
    status: pending
  - id: phase1-storage
    content: "packages/api: storage.ts adapter — @aws-sdk/client-s3 with MinIO endpoint in dev, Railway Bucket in staging/prod; Sharp resize on upload; presigned URL generation on reads"
    status: pending
  - id: phase1-routes
    content: "packages/api: /api/v1/* routes — reports CRUD + workflow (assign/comment/resolve) + SSE stream, statistics, users admin, upload, export (CSV + PDF)"
    status: pending
  - id: phase1-middleware
    content: "packages/api: requireAuth + requireAdmin guards; hono-rate-limiter per-route; CORS for web and mobile origins; Sentry prod-only error handler"
    status: pending
  - id: phase2-web-scaffold
    content: "packages/web: Next.js 15 App Router scaffold; Tailwind v4; Better Auth handler; Sentry (prod only); Umami script in root layout"
    status: pending
  - id: phase2-auth-screens
    content: "packages/web: (auth) group — login, signup, forgot-password pages using Better Auth client"
    status: pending
  - id: phase2-dashboard-mock
    content: "packages/web: all dashboard screens (Home/Map, Statistics, Admin, Profile) built against mock data — fully interactive UI with no backend required"
    status: pending
  - id: phase3-mobile-scaffold
    content: "packages/mobile: Expo SDK 56 scaffold; app.json with env-specific EAS profiles (dev/staging/prod); Sentry prod-only init"
    status: pending
  - id: phase3-mobile-infra
    content: "packages/mobile: api.ts HTTP client; useAuth.ts (Better Auth anonymous + upgrade); usePosts.ts (polling); useLocation.ts; offlineQueue.ts"
    status: pending
  - id: phase3-navigation
    content: "packages/mobile: Expo Router — root _layout.tsx with AuthProvider + SplashScreen + Toast; (tabs)/_layout.tsx; details/[id].tsx"
    status: pending
  - id: phase3-form
    content: "packages/mobile: Form.tsx — expo-location, expo-image-picker, EXIF GPS, resize via expo-image-manipulator before upload, NumberStepper, offline fallback"
    status: pending
  - id: phase3-screens-mock
    content: "packages/mobile: src/mocks/reports.ts with 15+ realistic seed reports; useMockPosts.ts; wire Feed screen to useMockPosts (USE_MOCK flag); Details screen loads full mock report"
    status: pending
  - id: phase4-envs
    content: "Environment management: per-package .env.local / .env.staging / .env.production; root .env.example; EAS eas.json profiles; Railway project setup"
    status: pending
  - id: phase5-tests-unit
    content: "Unit/integration tests: Hono test client for API routes; jest-expo + Testing Library for mobile; React Testing Library for web"
    status: pending
  - id: phase5-tests-e2e
    content: "E2E tests: Detox for mobile (submit/edit/delete/offline flows); Playwright for web (auth, map workflow, filters, export)"
    status: pending
  - id: phase6-api-integration
    content: "Replace mock layer with live API across mobile and web: swap useMockPosts → usePosts; wire Better Auth session tokens end-to-end; test all CRUD + workflow flows; remove all mock imports"
    status: pending
  - id: phase7-ai-detection
    content: "Optional: add AI/ML feature (e.g. image classification, anomaly detection, smart routing) server-side in packages/api"
    status: pending
isProject: false
---

# YOUR_APP_NAME — Development Plan

> Replace this header and the overview above with your project's name and description.

---

## How to use this file

1. **Update the `overview`** field with your project's purpose.
2. **Mark phases `in_progress`** as you begin them — only one phase should be active at a time.
3. **Mark phases `completed`** once all sub-tasks are done and tests pass.
4. **AI agents** reading this file must start from the first `pending` phase and not jump ahead.

Rename `secondaryAttribute` throughout the codebase to your domain's field **before starting Phase 1**.

---

## Architecture

See [`README.md`](./README.md) for the full architecture diagram and stack overview.

---

## Phase 0 — Monorepo Foundation

Completion criteria:
- `pnpm install` runs without errors
- `docker compose up` starts PostgreSQL and MinIO
- `pnpm dev` starts all three packages in watch mode
- `@app/shared` exports compile without errors
- `pnpm typecheck` passes

**Files at workspace root:**
- `pnpm-workspace.yaml` — declares `packages/*`
- `turbo.json` — pipeline: `build`, `dev`, `lint`, `typecheck`, `db:migrate`, `test`, `e2e`
- `docker-compose.yml` — PostgreSQL 16 (port 5432) + MinIO (ports 9000 / 9001 console)
- `.env.example` — all required vars across all packages
- `tsconfig.base.json` — shared TypeScript config

---

## Phase 1 — Backend API (`packages/api`)

**Stack**: HonoJS · Better Auth · DrizzleORM · `@hono/node-server` · `@hono/zod-validator` · `postgres` · `@aws-sdk/client-s3` · `sharp` · `hono-rate-limiter` · Plunk · Sentry (prod)

Completion criteria:
- `GET /health` returns `200`
- All auth flows work (sign-up, sign-in, anonymous, forgot-password)
- All CRUD routes respond with correct status codes
- Migrations run cleanly
- Storage adapter uploads and generates presigned URLs
- Rate limits enforced on auth + upload routes

### DB schema (`src/db/schema.ts`)

Define your domain tables here. The template ships with `reports`, `comments`, `assignments`, and the Better Auth tables (`user`, `session`, `account`, `verification`).

> **TODO**: Rename or add tables to match your domain. Every schema change needs a new Drizzle migration file — never edit existing migration SQL.

### API Routes (all under `/api/v1/`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/*` | — | Better Auth |
| GET | `/api/v1/reports` | session | List with filters |
| POST | `/api/v1/reports` | session | Create |
| GET | `/api/v1/reports/:id` | session | Single with comments + assignment |
| PATCH | `/api/v1/reports/:id` | session | Update / status transition |
| DELETE | `/api/v1/reports/:id` | admin | Delete |
| GET | `/api/v1/reports/stream` | session | SSE events |
| POST | `/api/v1/reports/:id/comments` | session | Add comment |
| POST | `/api/v1/reports/:id/assign` | admin | Assign |
| GET | `/api/v1/reports/export` | admin | CSV or PDF |
| GET | `/api/v1/statistics` | session | Aggregated stats |
| GET | `/api/v1/users` | admin | User list |
| PATCH | `/api/v1/users/:id/role` | admin | Role change |
| POST | `/api/v1/uploads` | session | Image upload → resize → S3 |

---

## Phase 2 — Web Dashboard (`packages/web`)

**Stack**: Next.js 15 App Router · React 19 · TypeScript · Tailwind CSS v4 · TanStack Table v8 · TanStack Query v5 · react-leaflet v4 · Chart.js v4 · Better Auth client · Playwright (E2E)

Completion criteria:
- All screens render correctly against mock data (`src/mocks/`)
- Auth redirect guards work (unauthenticated → /login, authenticated → /home)
- Map renders all mock reports as status-coloured markers
- Workflow sidebar (acknowledge / assign / resolve) is visible and interactive (mock state only)
- Statistics page renders charts and stat cards
- Admin page shows user table
- Export buttons are present (mock mode shows a toast)

### Route layout

```
app/
  (auth)/      login · signup · forgot-password
  (dashboard)/ home (map + table) · statistics · admin · profile
  api/auth/    Better Auth handler
```

---

## Phase 3 — Mobile App (`packages/mobile`)

**Stack**: Expo SDK 56 · Expo Router · Better Auth client · expo-location · expo-image-picker · expo-image-manipulator · Sentry (prod) · Detox (E2E)

Completion criteria:
- App launches and shows the Feed screen with mock data
- Tapping a card opens the Details screen with all fields visible
- The Add Report FAB opens the image picker then the form sheet
- Form submits successfully in mock mode (no network call)
- Offline badge shows when disconnected
- All screens are fully interactive against `MOCK_REPORTS`

### Mock-first rule

`packages/mobile/src/mocks/reports.ts` provides the seed data. `useMockPosts.ts` is a drop-in replacement for `usePosts`. Switch with a single import change in `app/(tabs)/index.tsx`. Do not touch this flag until Phase 6.

---

## Phase 4 — Environment Management

Completion criteria:
- `.env.local` works for local dev (Docker PostgreSQL + MinIO)
- Railway staging project wired: api service + Postgres + Bucket
- Vercel project linked to `packages/web`
- EAS project configured with dev / staging / production profiles
- All secrets documented in `.env.example`

---

## Phase 5 — Tests

> **Gate**: Phase 5 must be complete before Phase 6 (live API integration) begins.

### Unit / Integration

**API** (`packages/api`)
- Hono test client (`app.request()`) for each route group
- `reports.test.ts` — CRUD, filters, status transitions, SSE emission
- `auth.test.ts` — anonymous session, email upgrade, role middleware
- `uploads.test.ts` — Sharp resize called, presigned URL generated on read
- `email.test.ts` — Plunk called in prod, not in dev

**Mobile** (`packages/mobile`)
- `jest-expo` + `@testing-library/react-native`
- `offlineQueue.test.ts` — enqueue + flush
- `Form.test.tsx` — image resize called before upload; validation gates

**Web** (`packages/web`)
- React Testing Library
- Auth gate redirect behaviour
- `useReports` hook — SSE invalidation

### E2E

**Mobile — Detox** (`packages/mobile/e2e/`)
- `submit-report.e2e.ts`
- `edit-report.e2e.ts`
- `delete-report.e2e.ts`
- `offline-queue.e2e.ts`

**Web — Playwright** (`packages/web/e2e/`)
- `auth.e2e.ts` ✓ (already written)
- `map-workflow.e2e.ts` ✓
- `filters.e2e.ts` ✓
- `export.e2e.ts` ✓
- `admin.e2e.ts` ✓

---

## Phase 6 — Live API Integration

> **Gate**: All Phase 5 tests must be passing before starting this phase.

Completion criteria:
- `USE_MOCK` / mock import removed from `app/(tabs)/index.tsx`
- `usePosts` (real fetch) replaces `useMockPosts` in Feed screen
- All web dashboard screens fetch from live API
- Better Auth session tokens flow end-to-end (anonymous → sign-up → upgrade)
- Offline queue syncs to live API on reconnect
- SSE stream updates the web map in real time
- CSV and PDF export downloads work
- All Phase 5 tests still pass

---

## Phase 7 — Optional AI / ML Feature

Completion criteria (example: image classification):
- Cloud vision API called server-side on upload (parallel with S3 upload)
- `detectionConfidence` + `detectionLabels` columns added via new Drizzle migration
- API returns `detection` object in upload response
- Mobile shows a confidence badge (green / yellow / red)
- Badge does not block submission
- Unit test: vision API called on upload; not called when no image

> **Note**: This phase is always last. Never introduce ML dependencies in earlier phases.
