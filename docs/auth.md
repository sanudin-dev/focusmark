# Auth Architecture

## Token Design

| Token | Lifetime | Transport (web) | Transport (extension) |
|---|---|---|---|
| Access token | 15 minutes | `Authorization: Bearer` header | `Authorization: Bearer` header |
| Refresh token | 7 days | httpOnly cookie | `x-refresh-token` header |

The server stores a bcrypt hash of the refresh token in the `RefreshToken` table. This enables server-side revocation without exposing the raw token.

Every `/auth/refresh` call deletes the old `RefreshToken` record and issues a new pair (rotation).

## Flow

1. `POST /auth/register` — hash password (bcrypt), issue access + refresh token, store hashed refresh token
2. `POST /auth/login` — validate credentials, issue tokens, store hashed refresh token
3. `POST /auth/refresh` — validate hash against DB, delete old record, issue new tokens
4. `POST /auth/logout` — delete refresh token record from DB

## Web App

- Access token stored in Zustand (`lib/auth-store.ts`) — memory only, intentionally not persisted to `localStorage`
- On page load, `app/(app)/layout.tsx` calls `/auth/refresh` silently (cookie sent automatically) to restore the session
- If refresh fails, redirect to `/login`

## Chrome Extension

- No httpOnly cookies available in extension context
- Tokens stored in `chrome.storage.local` via `src/storage.ts`
- Refresh token sent as `x-refresh-token` header on every refresh call

## Security Invariants

These must never be violated:

- Never read `userId` from request body or params — always use `@CurrentUser()` decorator
- Never expose `passwordHash` in any response DTO
- Never store the raw refresh token — only its bcrypt hash
- Never issue tokens without storing the hash in `RefreshToken` table
