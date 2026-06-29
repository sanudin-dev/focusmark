# AGENTS.md — focusmark

Entry point for autonomous agents (Codex, Devin, Copilot Workspace, and similar).

> For Claude Code specifically, see also [CLAUDE.md](CLAUDE.md).

---

## What is this project?

A personal productivity platform combining a daily focus tracker and a bookmark manager, with a web app and Chrome extension. See [README.md](README.md) for a full feature overview.

**Package manager:** pnpm — always use `pnpm`, never `npm` or `yarn`.  
**Monorepo:** Turborepo (`turbo.json`) with three apps and one shared package.

---

## Documentation

| Doc | Contents |
|---|---|
| [docs/setup.md](docs/setup.md) | Environment setup, all workspace commands, verification checklist |
| [docs/architecture.md](docs/architecture.md) | Monorepo structure, module ownership map, tech stack |
| [docs/api.md](docs/api.md) | API routes, response envelopes, pagination, Swagger |
| [docs/auth.md](docs/auth.md) | Token design, auth flow, web vs extension differences |
| [docs/database.md](docs/database.md) | Schema overview, migration rules, date/time rules |
| [docs/conventions.md](docs/conventions.md) | Coding rules, file naming, commit convention, env vars |

---

## Hard Rules

Things agents must never do, regardless of context:

- Do not use `npm` or `yarn` — use `pnpm`
- Do not commit `.env` files — only `.env.example` is tracked
- Do not use `any` type — use proper types from `packages/types` or Prisma
- Do not trust `userId` from request body/params — always use `@CurrentUser()` decorator
- Do not expose `passwordHash` in any response DTO
- Do not skip DTO validation on new API endpoints
- Do not run `prisma db push` — always use `prisma migrate dev`
- Do not enable Swagger in production
- Do not fetch bookmark metadata synchronously — enqueue a BullMQ job
- Do not add business logic in NestJS controllers
