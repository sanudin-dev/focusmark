# Database

## Schema Location

`apps/api/prisma/schema.prisma`

## Migration Rules

- Never use `prisma db push` — always `prisma migrate dev` (dev) or `prisma migrate deploy` (prod)
- Never write raw SQL migration files — let Prisma generate them
- After any schema change:
  ```bash
  pnpm --filter api prisma generate
  pnpm --filter api prisma migrate dev --name <describe_change>
  ```

## Date / Time Rules

- All timestamps are UTC — never store local time
- `Focus.date` is `@db.Date` (date-only, no time component) representing a UTC calendar day
- The frontend derives local display time from `Date` in the browser — no timezone is stored on the User model

## Models

### User
Primary identity. `passwordHash` must never appear in any API response.

### RefreshToken
Stores bcrypt hashes of issued refresh tokens. Enables server-side revocation. Cascade-deletes when the user is deleted.

### Focus
One record per task per day. The `date` field is a UTC calendar date. Max 3 active focuses per user per day — enforced in `FocusService`, not at the DB level.

### Folder
Groups bookmarks. Deleting a folder sets `Bookmark.folderId` to `null` (SetNull).

### Bookmark
Core content entity. `tags` is a PostgreSQL string array with a GIN index for efficient filtering. `folderId` is optional.

### ShortLink
Maps a unique `slug` to a `targetUrl` with click tracking.
