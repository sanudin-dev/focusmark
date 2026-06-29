# Setup & Commands

## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker (PostgreSQL + Redis)

## First-time Setup

```bash
docker compose up -d

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/extension/.env.example apps/extension/.env

pnpm install
pnpm --filter api prisma migrate dev
```

## Development

| Command | What it starts |
|---|---|
| `pnpm dev` | All apps in parallel |
| `pnpm --filter api dev` | API only (port 3001) |
| `pnpm --filter web dev` | Web only (port 3000) |
| `pnpm --filter extension dev` | Extension watch build |

## Build

| Command | Output |
|---|---|
| `pnpm --filter api build` | `apps/api/dist/` |
| `pnpm --filter web build` | `apps/web/.next/` |
| `pnpm --filter extension build` | `apps/extension/dist/` |

## Lint & Format

```bash
pnpm lint                              # all workspaces via Turborepo
pnpm --filter <workspace> lint         # single workspace
pnpm --filter <workspace> lint:fix     # auto-fix
pnpm --filter <workspace> format       # Prettier
```

## Type Check

```bash
pnpm --filter api build          # tsc via NestJS build
pnpm --filter web type-check     # tsc --noEmit
pnpm --filter extension build    # tsc via Vite build
```

## Tests

```bash
pnpm --filter api test        # unit tests (Jest)
pnpm --filter api test:e2e    # end-to-end (Jest + Supertest)
```

## Verification Checklist

Run these after every change before marking a task complete:

1. Type check the affected workspace
2. Lint the affected workspace
3. Run `pnpm --filter api test` if API business logic changed
4. If `prisma/schema.prisma` changed:
   ```bash
   pnpm --filter api prisma generate
   pnpm --filter api prisma migrate dev --name <describe_change>
   ```
5. If `packages/types` changed, rebuild dependents:
   ```bash
   pnpm --filter api build
   pnpm --filter web type-check
   ```

Never mark a task done with type errors or lint failures outstanding.
