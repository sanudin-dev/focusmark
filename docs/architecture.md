# Architecture

## Monorepo Structure

```
focusmark/
├── apps/
│   ├── api/              ← NestJS backend
│   ├── web/              ← Next.js 16 frontend (App Router)
│   └── extension/        ← Chrome Extension (Manifest V3)
├── packages/
│   └── types/            ← Shared TypeScript interfaces + Zod schemas
├── docs/                 ← Agent documentation (you are here)
├── AGENTS.md             ← Agent entry point
├── CLAUDE.md             ← Claude Code entry point
├── turbo.json
└── package.json          ← pnpm workspaces root
```

## Module Ownership Map

### API (`apps/api/src/`)

| Module | Owns |
|---|---|
| `auth/` | Register, login, token refresh, logout |
| `focus/` | Focus CRUD + midnight UTC reset scheduler |
| `bookmarks/` | Bookmark CRUD + async metadata processor |
| `folders/` | Folder CRUD |
| `short-links/` | Short link creation + public redirect |
| `search/` | Full-text search across bookmarks |
| `prisma/` | Global `PrismaModule` — do not duplicate |
| `common/guards/` | `JwtAuthGuard` |
| `common/decorators/` | `@CurrentUser()` |
| `common/strategies/` | JWT strategy |

### Web (`apps/web/`)

| Path | Owns |
|---|---|
| `app/(auth)/` | Login and register pages (unauthenticated) |
| `app/(app)/` | Protected app pages (require valid token) |
| `app/(app)/layout.tsx` | Silent token refresh on mount — do not duplicate elsewhere |
| `lib/api.ts` | All API calls — components must not call `fetch` directly |
| `lib/auth-store.ts` | Zustand store for access token (memory only) |

### Extension (`apps/extension/src/`)

| File | Owns |
|---|---|
| `api.ts` | All API calls — components must not call `fetch` directly |
| `storage.ts` | `chrome.storage.local` helpers for token persistence |
| `App.tsx` | Root component, tab routing (save / list) |
| `components/LoginForm.tsx` | Auth UI |
| `components/BookmarkForm.tsx` | Save bookmark UI |
| `components/BookmarkList.tsx` | Paginated bookmark list UI |

## Tech Stack

### Backend

| Layer | Choice |
|---|---|
| Framework | NestJS + TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Job queue | BullMQ + Redis |
| Auth | JWT (access + refresh token rotation) |
| Validation | class-validator + class-transformer |
| Scheduled jobs | @nestjs/schedule |
| Rate limiting | @nestjs/throttler |
| API Docs | @nestjs/swagger (dev only) |

### Frontend

| Layer | Choice |
|---|---|
| Framework | Next.js 16.2.6 (App Router) |
| Styling | Tailwind CSS v4 |
| State | Zustand (client) + TanStack Query (server) |
| Forms | React Hook Form + Zod |

### Extension

| Layer | Choice |
|---|---|
| Manifest | V3 |
| Build | Vite |
| UI | React + Tailwind CSS |
