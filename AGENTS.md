# Agent Instructions — hono-nextjs-expo-template

This file is the authoritative instruction set for AI agents (Cursor, Claude, Codex, Gemini, and others) working in this repository. Read it completely before writing any code.

---

## 1. Project Overview

A fullstack pnpm/Turborepo monorepo for geo-tagged field-reporting applications.

### Package layout

| Package | Name | Role |
|---|---|---|
| `packages/shared` | `@app/shared` | Zod schemas, constants — the canonical type source |
| `packages/api` | `@app/api` | HonoJS REST API on port 3000 |
| `packages/web` | `@app/web` | Next.js 15 App Router dashboard on port 3001 |
| `packages/mobile` | `@app/mobile` | Expo SDK 56 React Native app |

### Key technology decisions

- **DrizzleORM** (not Prisma) — all DB access goes through `packages/api/src/db/`
- **Better Auth** (not NextAuth, Auth.js, or Firebase Auth) — auth config lives in `packages/api/src/auth/index.ts`
- **S3-compatible storage** — MinIO in dev, Railway Buckets in prod. Always presigned URLs, never direct public access.
- **Hono** (not Express, Fastify, or tRPC) — all API routes under `/api/v1/` in `packages/api/src/routes/v1/`
- **Zod schemas in `@app/shared`** — the single source of truth for types shared across packages. Define types there first, then import them.

---

## 2. Before You Write Any Code

### Step 1 — Read PLAN.md

Open `PLAN.md` and find the first todo with `status: pending`. That is the current phase. Do not work on any phase that has not been reached yet.

```
Phase 0 (foundation) → Phase 1 (API) → Phase 2/3 (mock-first UI) →
Phase 4 (envs) → Phase 5 (tests) → Phase 6 (live API) → Phase 7 (AI/ML)
```

### Step 2 — Check TODO markers

Run a search for `TODO:` in the codebase to find domain customisation points that must be resolved before Phase 1 begins:
- `packages/shared/src/constants.ts` — rename `SECONDARY_ATTRIBUTE_OPTIONS`
- `packages/shared/src/schemas/report.ts` — rename `secondaryAttribute` field
- `packages/api/src/db/schema.ts` — rename the DB column
- `packages/mobile/app.json` — replace `YOUR_ORG`, `YOUR_APP`, `YOUR_APP_NAME`
- `packages/mobile/app/(tabs)/info.tsx` — replace `YOUR_ORGANIZATION`, `YOUR_EXTERNAL_URL`

### Step 3 — Never skip a phase

If a user asks you to "wire the app to the live API" but Phase 5 tests are still `pending`, refuse and explain the gate. Offer to work on Phase 5 instead.

---

## 3. Phased Development — Non-Negotiable

### The rule

Work progresses through phases in order. **Never start Phase N+1 while Phase N has incomplete todos.**

### Mock-first UI (Phases 2 and 3)

Every screen in the web dashboard and mobile app must be built and reviewed against in-memory mock data **before** any live API call is written.

The mock data is in `packages/mobile/src/mocks/reports.ts`. The mock hook is `useMockPosts.ts`. Both are intentional — do not remove or replace them until Phase 6.

The switch from mock to live is a **single import change** in `app/(tabs)/index.tsx`:
```typescript
// Phase 3: mock
import { useMockPosts as usePosts } from "@/src/mocks/useMockPosts";

// Phase 6: live — change this one line
import { usePosts } from "@/src/hooks/usePosts";
```

This works because both hooks return the same TypeScript shape (`Report[]`), which is guaranteed by the shared Zod schema.

### Phase completion checklist

| Phase | "Done" means |
|---|---|
| 0 | `pnpm install` + `docker compose up` + `pnpm dev` all succeed |
| 1 | All API routes respond, migrations run, auth flows work |
| 2 | All web screens render correctly against mock data |
| 3 | All mobile screens render correctly against mock data |
| 4 | All env vars documented, staging + prod Railway projects wired |
| 5 | All unit tests pass; all E2E tests pass |
| 6 | Live API wired end-to-end; all Phase 5 tests still pass |
| 7 | AI/ML feature works; new tests cover it |

---

## 4. TDD — Red-Green-Refactor — Non-Negotiable

### The workflow

```
RED    — Write a failing test that precisely describes the desired behaviour.
         The test must fail for the right reason (not a syntax error).

GREEN  — Write the minimum code needed to make the test pass.
         Do not add anything that the test does not require.

REFACTOR — Clean up the implementation.
           All tests must remain green after each refactor step.
           Do not add new behaviour in the refactor step.
```

**No feature is "done" without tests. No PR ships untested code.**

### When to write tests

- Before any new route handler
- Before any new hook
- Before any form submission logic
- Before any utility function with business logic
- Before any schema change

### Test tool matrix

| Package | Unit / Integration | E2E |
|---|---|---|
| `api` | Hono `app.request()` client · `vitest` | — |
| `web` | React Testing Library + `next/jest` | Playwright (`packages/web/e2e/`) |
| `mobile` | `jest-expo` + `@testing-library/react-native` | Detox (`packages/mobile/e2e/`) |

### Mocking external services in tests

- **AWS S3**: use `aws-sdk-client-mock` — never make real S3 calls in tests
- **Plunk email**: mock `src/lib/email.ts` — check the mock was called in prod env, not in dev
- **PostgreSQL**: use a test database or in-memory mock — never run tests against the production DB
- **Sentry**: import is conditional on `NODE_ENV === 'production'` — no mock needed

### Running tests

```bash
# Run all unit tests
pnpm test

# Run web E2E (requires dev server on :3001)
cd packages/web && pnpm e2e

# Run a specific test file
cd packages/api && pnpm vitest run src/routes/v1/reports.test.ts
```

---

## 5. Hard Constraints

These are constraints that repeatedly trip up agents without explicit guidance. Violating them causes bugs that are hard to diagnose.

### Schema and types

- **Define Zod schemas in `packages/shared` first**, then import in `api`, `web`, and `mobile`. Never define the same type in two places.
- **Never import from `packages/api/src/db/schema.ts` in `web` or `mobile`**. Use the Zod schemas from `@app/shared` instead.
- **DrizzleORM schema changes require a new migration file.** Run `pnpm db:generate` then commit the generated SQL. Never edit existing migration files.

### Storage (S3 / MinIO)

- **Never call `PutBucketAcl` or `PutObjectAcl`**. Railway Buckets do not support ACL operations and will return `NotImplemented`.
- **Always generate presigned URLs** for reads. The `imageUrl` column stores only the filename, not a full URL. Every GET response that includes an image URL must call `getPresignedUrl(filename)`.
- **`S3_ENDPOINT` controls the storage backend**: if the env var is set, MinIO is used (dev); if it is absent and `BUCKET_ENDPOINT` is set, Railway Bucket is used (staging/prod). The switch is in `packages/api/src/lib/storage.ts` — do not change this logic.

### Middleware registration order

Rate-limiter middleware must be applied **before** auth guards in Hono route registration:
```typescript
// Correct
app.use("/api/v1/reports", rateLimitMiddleware);
app.use("/api/v1/reports", requireAuth);

// Wrong — auth guard runs before rate limiter
app.use("/api/v1/reports", requireAuth);
app.use("/api/v1/reports", rateLimitMiddleware);
```

### Environment files

- Never commit `.env.local`, `.env.staging`, or `.env.production`.
- `.env.example` is the only env file committed to the repo.
- When adding a new env var, update `.env.example` with a description and a safe default.

### Turbo pipeline

- The `test` task in `turbo.json` depends on `^build` — `@app/shared` must build before tests run.
- When adding a new script to a package, check whether it needs to be added to `turbo.json`.
- Never run `turbo run build` with `--force` in CI — use the cache.

### Mobile mock data

- `packages/mobile/src/mocks/reports.ts` is intentional. Do not replace mock imports with live API calls until Phase 6.
- The `USE_MOCK` import pattern in `app/(tabs)/index.tsx` is the designated Phase 6 swap point.
- Mock data coordinates use generic world-city locations — replace them with realistic data for your domain before Phase 3 begins.

### Better Auth

- The `BETTER_AUTH_SECRET` must be the same value in both `packages/api` and `packages/web`.
- `BETTER_AUTH_URL` must be the API base URL (where Hono is running), not the web app URL.
- Anonymous sessions are created automatically on first mobile app launch — do not block this flow.
- Account linking (anonymous → email/password) preserves all existing reports — never delete anonymous sessions before linking.

### Image uploads

- Mobile: `expo-image-manipulator` resizes to max 1200px width before upload. This reduces 4–8 MB photos to ~300–600 KB.
- API: `sharp` resizes to max 1400px as a server-side safety net.
- Upload progress is tracked via `XMLHttpRequest` in `packages/mobile/src/components/Form.tsx`. Do not switch to `fetch` for uploads — `fetch` does not support upload progress events.

---

## 6. Code Conventions

### Adding a new API route

1. Define the request/response Zod schemas in `packages/shared/src/schemas/` first.
2. Export the new schemas from `packages/shared/src/schemas/index.ts`.
3. Rebuild shared: `cd packages/shared && pnpm build`.
4. Write the route handler test in `packages/api/src/routes/v1/your-resource.test.ts` (RED).
5. Implement the handler (GREEN).
6. Wire it into `packages/api/src/routes/v1/index.ts`.
7. Apply rate limiter before auth guard.

### Adding a new mobile screen

1. Create the screen file in `packages/mobile/app/`.
2. Build it fully against mock data.
3. Write a `jest-expo` test for the screen (RED → GREEN).
4. Write a Detox E2E test for the key user flow.
5. Do not connect to the live API until Phase 6.

### Adding a new web page

1. Create the page in `packages/web/app/(dashboard)/your-page/page.tsx`.
2. Build it against mock data imported from `src/mocks/`.
3. Write a React Testing Library test (RED → GREEN).
4. Add Playwright E2E tests for key flows.

### Database schema changes

1. Update `packages/api/src/db/schema.ts`.
2. Update the corresponding Zod schema in `packages/shared/src/schemas/`.
3. Run `pnpm db:generate` to generate the migration.
4. Review the generated SQL in `packages/api/drizzle/`.
5. Run `pnpm db:migrate` to apply.
6. Update any affected tests.

---

## 7. Common Pitfalls

| Pitfall | Correct approach |
|---|---|
| Calling `getSignedUrl` without a TTL | Always pass `ttlSeconds` (default 86400 = 24h) |
| Importing DB types directly into web/mobile | Use `@app/shared` Zod schemas |
| Setting `BETTER_AUTH_URL` to the web app URL | Must point to the API (port 3000) |
| Editing generated Drizzle migration SQL | Generate a new migration file instead |
| Removing mock data before Phase 6 | Mock data stays until the Phase 6 swap |
| Adding AI/ML deps before Phase 7 | Phase 7 is always last |
| Skipping tests because "it's just a small change" | Write the test first, always |
| Using `fetch` for file uploads | Use `XMLHttpRequest` to track progress |
| Adding `PutObjectAcl` for Railway Buckets | Railway Buckets have no ACL support |
| Starting live API integration while tests are `pending` | Complete Phase 5 first |

---

## 8. TODO Markers

`// TODO:` comments mark where domain customisation is needed. Resolve all of them before Phase 1 begins:

```bash
# Find all TODO markers
grep -r "TODO:" packages/ --include="*.ts" --include="*.tsx" --include="*.json"
```

Key TODO locations:
- `packages/shared/src/constants.ts` — `SECONDARY_ATTRIBUTE_OPTIONS`
- `packages/shared/src/schemas/report.ts` — `secondaryAttribute` field
- `packages/api/src/db/schema.ts` — `secondary_attribute` column
- `packages/mobile/app.json` — bundle ID, app name, slug
- `packages/mobile/app/(tabs)/info.tsx` — org name, external URL
- `packages/mobile/src/mocks/reports.ts` — seed data coordinates and location names

---

## 9. Deployment Checklist

Before deploying to staging or production:

- [ ] All Phase 5 tests pass locally
- [ ] `pnpm build` succeeds with no TypeScript errors
- [ ] All `TODO:` markers resolved
- [ ] `.env.example` updated with any new vars
- [ ] New Drizzle migration files committed
- [ ] Sentry DSN set in Railway / Vercel env vars (prod only)
- [ ] `PLUNK_API_KEY` set in Railway env vars (prod only)
- [ ] EAS build profile selected correctly (`development` / `staging` / `production`)
