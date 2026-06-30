# ── Stage 1: install workspace deps ──────────────────────────────────────────
FROM node:22-alpine AS deps

RUN corepack enable && corepack prepare pnpm@11.1.0 --activate

WORKDIR /workspace

# Copy workspace manifests first (better layer caching)
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/api/package.json    ./packages/api/package.json

RUN pnpm install --frozen-lockfile

# ── Stage 2: build shared + api ──────────────────────────────────────────────
FROM deps AS builder

WORKDIR /workspace

COPY tsconfig.base.json ./
COPY packages/shared/src         ./packages/shared/src
COPY packages/shared/tsconfig.json ./packages/shared/tsconfig.json
COPY packages/api/src            ./packages/api/src
COPY packages/api/tsconfig.json  ./packages/api/tsconfig.json

RUN pnpm --filter @monkey/shared build && \
    pnpm --filter @monkey/api    build

# ── Stage 3: lean production image ───────────────────────────────────────────
FROM node:22-alpine AS runner

RUN corepack enable && corepack prepare pnpm@11.1.0 --activate

WORKDIR /workspace

ENV NODE_ENV=production

# Workspace skeleton (pnpm needs these to resolve symlinks)
COPY pnpm-workspace.yaml package.json .npmrc ./

# shared
COPY --from=builder /workspace/packages/shared/dist         ./packages/shared/dist
COPY --from=builder /workspace/packages/shared/package.json ./packages/shared/package.json

# api
COPY --from=builder /workspace/packages/api/dist            ./packages/api/dist
COPY --from=builder /workspace/packages/api/package.json    ./packages/api/package.json

# node_modules (hoisted + package-level)
COPY --from=deps /workspace/node_modules                    ./node_modules
COPY --from=deps /workspace/packages/api/node_modules      ./packages/api/node_modules
COPY --from=deps /workspace/packages/shared/node_modules   ./packages/shared/node_modules

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "packages/api/dist/index.js"]
