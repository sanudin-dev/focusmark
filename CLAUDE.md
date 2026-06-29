# CLAUDE.md — focusmark

This file is the source of truth for AI agents (Claude Code, Cursor, Windsurf, etc.) working in this repository. Read this before touching any file.

---

## What is focusmark?

A personal productivity platform with two core features:

1. **Daily Focus** — pick max 3 tasks to complete today. Resets automatically every midnight UTC.
2. **Bookmark Manager** — save URLs with auto-fetched metadata, organized in folders/collections, accessible from any device or browser.

Additional features (phased):
- Streak counter & weekly summary
- Full-text search for bookmarks
- Chrome extension for one-click bookmarking from any browser
- URL shortener (future, requires custom short domain)

---

## Monorepo Structure

```
focusmark/
├── apps/
│   ├── api/              ← NestJS backend (primary)
│   ├── web/              ← Next.js 16 frontend (App Router)
│   └── extension/        ← Chrome Extension (Manifest V3, TypeScript)
├── packages/
│   ├── types/            ← Shared TypeScript types & Zod schemas
│   ├── constants/        ← Shared validation limits & magic numbers
│   └── utils/            ← Shared utility functions (countdown, tag parsing)
├── CLAUDE.md             ← You are here
├── turbo.json
└── package.json          ← Root (pnpm workspaces)
```

Package manager: **pnpm**
Monorepo tooling: **Turborepo**

---

## Tech Stack

### Backend (`apps/api`)
| Layer | Choice |
|---|---|
| Framework | NestJS (latest) + TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (access + refresh token) |
| Validation | class-validator + class-transformer |
| Scheduled jobs | @nestjs/schedule |
| Job queue | BullMQ + Redis (Phase 3 — async metadata fetching) |
| Rate limiting | @nestjs/throttler |
| API Docs | @nestjs/swagger (auto-generated, disabled in production) |
| Testing | Jest + Supertest |

### Frontend (`apps/web`)
| Layer | Choice |
|---|---|
| Framework | Next.js 16.2.6 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand (client) + TanStack Query (server) |
| Forms | React Hook Form + Zod |

### Chrome Extension (`apps/extension`)
| Layer | Choice |
|---|---|
| Manifest | V3 |
| Language | TypeScript |
| Build | Vite |
| Popup | React + Tailwind CSS |

### Shared (`packages/types`)
- TypeScript interfaces mirroring Prisma models
- Zod schemas for request/response validation (shared between api and web)

### Infrastructure
| Concern | Tool |
|---|---|
| Local dev | Docker Compose (PostgreSQL + Redis) |
| Backend deploy | Railway |
| Frontend deploy | Vercel |
| Env management | dotenv + .env.example per app |

**Redis purpose:** BullMQ job queue for async bookmark metadata fetching (Phase 3) + rate limiting store.

---

## Database Schema (Prisma)

Located at `apps/api/prisma/schema.prisma`.

### Core models:

```prisma
model User {
  id             String         @id @default(cuid())
  email          String         @unique
  passwordHash   String
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  focuses        Focus[]
  folders        Folder[]
  bookmarks      Bookmark[]
  shortLinks     ShortLink[]
  refreshTokens  RefreshToken[]
}

model RefreshToken {
  id        String   @id @default(cuid())
  userId    String
  tokenHash String   @unique  // bcrypt hash of the actual token
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Focus {
  id        String   @id @default(cuid())
  userId    String
  title     String
  done      Boolean  @default(false)
  date      DateTime @db.Date  // date-only (no time), always UTC — represents which calendar day this focus belongs to
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Folder {
  id        String     @id @default(cuid())
  userId    String
  name      String
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  bookmarks Bookmark[]
}

model Bookmark {
  id          String   @id @default(cuid())
  userId      String
  folderId    String?
  url         String
  title       String?
  description String?
  favicon     String?
  tags        String[] // PostgreSQL array — use GIN index for tag filtering
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  folder      Folder?  @relation(fields: [folderId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([tags], type: Gin)
}

model ShortLink {
  id        String   @id @default(cuid())
  userId    String
  slug      String   @unique
  targetUrl String
  clicks    Int      @default(0)
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## NestJS Module Structure (`apps/api/src`)

```
src/
├── auth/           ← JWT login, register, refresh token rotation
├── focus/          ← Daily focus CRUD + scheduled midnight UTC reset
├── bookmarks/      ← Bookmark CRUD + metadata fetching (async via BullMQ in Phase 3)
├── folders/        ← Folder CRUD
├── short-links/    ← URL shortener
├── search/         ← Full-text search across bookmarks
├── prisma/         ← PrismaModule (global)
├── common/
│   ├── guards/     ← JwtAuthGuard
│   ├── decorators/ ← @CurrentUser()
│   ├── interceptors/
│   └── filters/    ← Global exception filter
└── main.ts
```

---

## API Conventions

- REST — `kebab-case` routes: `/short-links`, `/bookmarks`
- All routes (except auth) protected by `JwtAuthGuard`
- Standard response envelope:
  ```json
  { "data": ..., "meta": ... }
  ```
- Error response:
  ```json
  { "statusCode": 400, "message": "...", "error": "Bad Request" }
  ```
- Pagination: `?page=1&limit=20`
- Swagger available at `/api/docs` in development only — disabled in production via `NODE_ENV` guard in `main.ts`
- CORS must be explicitly configured in `main.ts` using `ALLOWED_ORIGINS` env var (needed for web app + Chrome extension)

---

## Auth Flow

1. `POST /auth/register` — hash password with bcrypt, issue access + refresh token, store hashed refresh token in `RefreshToken` table
2. `POST /auth/login` — validate credentials, issue tokens, store hashed refresh token
3. `POST /auth/refresh` — validate token hash against DB, delete old record, issue new tokens (rotation)
4. `POST /auth/logout` — delete refresh token record from DB
5. Access token: short-lived (15 min), sent in `Authorization: Bearer` header
6. Refresh token: long-lived (7 days), stored in httpOnly cookie; server-side record enables revocation

> **Email verification:** skipped for v1 — this is a personal tool. Add later if needed.

---

## Focus Reset Behavior

- Focuses reset daily at **midnight UTC**
- The scheduled job runs once at 00:00 UTC via `@nestjs/schedule`
- The frontend UI should display the reset time converted to the user's local timezone (e.g., "Resets in 4h 12m") — derive this client-side from `Date` in the browser, no timezone stored on the User model

---

## Coding Conventions

### General
- **TypeScript strict mode** — no `any`, no implicit returns
- Prefer `const` over `let`; never `var`
- Always use explicit return types on functions
- Use `async/await` — no raw Promise chains

### NestJS specific
- One module per feature — never put logic in `app.module.ts`
- DTOs live in `dto/` inside each module — always validated with `class-validator`
- Services contain all business logic — controllers are thin (only call service, return result)
- Use `@CurrentUser()` decorator to get authenticated user — never trust body/params for userId
- Prisma errors should be caught and mapped to HTTP exceptions in service layer

### Naming
- Files: `kebab-case.ts` (e.g. `bookmark.service.ts`)
- Classes: `PascalCase`
- Variables/functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Database fields: `camelCase` in Prisma, maps to `snake_case` in PostgreSQL via `@@map`

### Git
- Branch: `feat/`, `fix/`, `chore/` prefix
- Commit: conventional commits — `feat(bookmarks): add metadata auto-fetch`
- Never commit `.env` — always use `.env.example`

---

## Environment Variables

Each app has its own `.env` (gitignored) and `.env.example` (committed).

### `apps/api/.env.example`
```env
DATABASE_URL=postgresql://user:password@localhost:5432/focusmark
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=change_me
JWT_REFRESH_SECRET=change_me
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000
```

### `apps/web/.env.example`
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Local Development

```bash
# Install dependencies
pnpm install

# Start PostgreSQL + Redis (Docker)
docker compose up -d

# Run migrations
pnpm --filter api prisma migrate dev

# Start all apps in parallel
pnpm dev

# Start specific app only
pnpm --filter api dev
pnpm --filter web dev
```

Swagger docs: `http://localhost:3001/api/docs`
Web app: `http://localhost:3000`

---

## Development Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Auth + Daily Focus core | ✅ Complete |
| 2 | Bookmark Manager + Folders | ✅ Complete |
| 3 | Metadata auto-fetch (async BullMQ) + Full-text search | ✅ Complete |
| 4 | Chrome Extension | ✅ Complete |
| 5 | URL Shortener | ✅ Complete |

---

## What NOT to do

- Do not add business logic in controllers
- Do not use `any` type — use proper DTOs and interfaces from `packages/types`
- Do not hardcode secrets — always use env variables
- Do not skip DTO validation — every incoming request must go through a validated DTO
- Do not generate migrations manually — always use `prisma migrate dev`
- Do not expose `passwordHash` in any response — use response DTOs to strip sensitive fields
- Do not trust `userId` from request body — always get it from the JWT via `@CurrentUser()`
- Do not fetch bookmark metadata synchronously in the request handler — use BullMQ job queue (Phase 3)
- Do not enable Swagger in production — gate it behind `NODE_ENV !== 'production'` in `main.ts`
