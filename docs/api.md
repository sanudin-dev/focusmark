# API Reference

## Base URL

| Environment | URL |
|---|---|
| Local | `http://localhost:3001` |
| Production | Railway-deployed URL (see `NEXT_PUBLIC_API_URL` env var) |

## Authentication

All routes except `POST /auth/*` and `GET /s/:slug` require:

```
Authorization: Bearer <access_token>
```

## Response Envelopes

### Success

```json
{ "data": <payload>, "meta": { "total": 100, "page": 1, "limit": 20 } }
```

### Error

```json
{ "statusCode": 400, "message": "Validation failed", "error": "Bad Request" }
```

## Pagination

Query params: `?page=1&limit=20`

## Routes

### Auth

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create account, returns tokens |
| POST | `/auth/login` | Login, returns tokens |
| POST | `/auth/refresh` | Rotate refresh token, returns new tokens |
| POST | `/auth/logout` | Invalidate refresh token |

### Focus

| Method | Route | Description |
|---|---|---|
| GET | `/focus` | Today's focuses (UTC date) |
| POST | `/focus` | Add focus (max 3/day) |
| PATCH | `/focus/:id` | Update title or done status |
| DELETE | `/focus/:id` | Delete focus |

### Bookmarks

| Method | Route | Description |
|---|---|---|
| GET | `/bookmarks` | List bookmarks (paginated, filterable by folderId/search) |
| POST | `/bookmarks` | Save bookmark (metadata fetched async via BullMQ) |
| PATCH | `/bookmarks/:id` | Update bookmark |
| DELETE | `/bookmarks/:id` | Delete bookmark |

### Folders

| Method | Route | Description |
|---|---|---|
| GET | `/folders` | List folders |
| POST | `/folders` | Create folder |
| PATCH | `/folders/:id` | Rename folder |
| DELETE | `/folders/:id` | Delete folder (bookmarks set to no folder) |

### Search

| Method | Route | Description |
|---|---|---|
| GET | `/search?q=<query>` | Full-text search across bookmarks |

### Short Links

| Method | Route | Description |
|---|---|---|
| GET | `/short-links` | List short links |
| POST | `/short-links` | Create short link |
| DELETE | `/short-links/:id` | Delete short link |
| GET | `/s/:slug` | Public redirect (no auth required) |

## Swagger

Available at `http://localhost:3001/api/docs` in development only.  
Disabled in production via `NODE_ENV !== 'production'` guard in `main.ts`.
