# Conventions

## TypeScript

- Strict mode across all workspaces — no `any`, no `// @ts-ignore` without an explanatory comment
- `const` over `let`, never `var`
- Explicit return types on all functions
- `async/await` only — no `.then()/.catch()` chains

## NestJS (API)

- Controllers are thin: call the service method, return the result — nothing else
- All business logic belongs in the service layer
- Every incoming DTO must use `class-validator` decorators — no raw body access
- Prisma errors (`P2002` unique violation, `P2025` not found) must be caught in the service and re-thrown as NestJS `HttpException`
- One NestJS module per feature — wire dependencies through module `imports`/`exports`, not direct cross-module service imports
- DTOs live in `dto/` inside each module directory

## Next.js (Web)

- Access token lives in Zustand store — intentionally not persisted to `localStorage`
- Silent token refresh is handled once in `app/(app)/layout.tsx` on mount — do not replicate in individual pages
- All API calls go through `lib/api.ts`
- Prefer Server Components; add `'use client'` only when interactivity or browser APIs are required

## Chrome Extension

- Tokens stored in `chrome.storage.local` — no cookies available in extension context
- Refresh token sent as `x-refresh-token` header
- All API calls go through `src/api.ts`
- Token helpers go through `src/storage.ts`

## File Naming

| Type | Convention | Example |
|---|---|---|
| API source file | `kebab-case.ts` | `bookmark.service.ts` |
| Class name | `PascalCase` | `BookmarksService` |
| Variable / function | `camelCase` | `createBookmark` |
| Constant | `UPPER_SNAKE_CASE` | `METADATA_QUEUE` |
| React component | `PascalCase.tsx` | `BookmarkList.tsx` |
| Next.js routes | `page.tsx` / `layout.tsx` | per App Router convention |

## Commit Convention

```
<type>(<scope>): <short description>

Types:  feat | fix | chore | docs | refactor | test | style
Scopes: api | web | extension | types | root
```

Examples:

```
feat(bookmarks): add tag filtering endpoint
fix(auth): handle expired refresh token on rotation
chore(root): update prettier config
```

## Environment Variables

Each app has `.env` (gitignored) and `.env.example` (committed). Never commit `.env`.

| App | Key vars |
|---|---|
| `apps/api` | `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ALLOWED_ORIGINS` |
| `apps/web` | `NEXT_PUBLIC_API_URL` |
| `apps/extension` | `VITE_API_URL` |
