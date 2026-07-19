# TypeScript Monorepo Skeleton

An enterprise-grade fullstack TypeScript monorepo **starter** — clone it, rename the
domain, and build. The sample domain is a **job board / marketplace**: an SSR
Next.js site backed by NestJS microservices that communicate over NATS, each
owning its own PostgreSQL database.

## Architecture

```
Browser ──▶ Next.js (web, :4200) ──▶ NestJS gateway (HTTP, :3000)
                                          │
                                        NATS (:4222)
                              ┌───────────┼──────────────────┐
                              ▼           ▼                  ▼
                     listings-service  applications-service  notifications-service
                              │           │        │              ▲
                              ▼           ▼        └── emits ─────┘
                     Postgres :5433   Postgres :5434   (applicationSubmitted event)
```

- **Request-reply:** the gateway translates HTTP into NATS `send()` calls
  (`listings.findAll`, `applications.create`, …) handled by `@MessagePattern` in
  the domain services.
- **Pub/sub:** applications-service `emit()`s an `applicationSubmitted` event
  after persisting; notifications-service consumes it via `@EventPattern`
  (logs a fake email — swap in a real mailer).
- **DB-per-service:** each stateful service has its own Postgres instance and its
  own Prisma schema/client, packaged as a data-access lib.

## Stack

| Concern | Choice |
|---|---|
| Monorepo tooling | Nx 23 + pnpm workspaces (TS project references, `@org/*` scope) |
| Frontend | Next.js 16 (App Router, SSR, JSON-LD, sitemap/robots) |
| Backend | NestJS 11 (HTTP gateway + NATS microservices) |
| Transport | NATS 2 (request-reply + events) |
| Database | PostgreSQL 16, one per service |
| ORM | Prisma 7 (driver adapters, `prisma.config.ts`) |
| DB admin | pgAdmin 4 (docker-compose) |

## Layout

```
apps/
  web/                    Next.js site (jobs list / detail / apply)
  gateway/                HTTP API gateway (validation, CORS, /api prefix)
  listings-service/       NATS microservice — job listings (Postgres :5433)
  applications-service/   NATS microservice — applications (Postgres :5434) + event emit
  notifications-service/  NATS microservice — event consumer, stateless
libs/
  contracts/              Shared NATS patterns + transport DTO interfaces (framework-free)
  listings-data/          Prisma schema/client + seed for the listings DB
  applications-data/      Prisma schema/client + seed for the applications DB
```

## Getting started

Prerequisites: **Node ≥ 24**, **pnpm ≥ 10**, **Docker** (Compose v2).

```sh
cp .env.example .env          # single source of truth for apps AND docker-compose
pnpm install
pnpm db:generate              # generate Prisma clients (they are gitignored)

pnpm infra:up                 # NATS + 2× Postgres + pgAdmin (docker compose up -d)
pnpm db:migrate               # prisma migrate dev for both databases
pnpm db:seed                  # sample companies, listings, applications

pnpm dev                      # gateway + 3 services + web, concurrently
```

Then:

- Web: <http://localhost:4200/jobs> — SSR list; submit an application and watch
  the notifications-service log the "email".
- API: <http://localhost:3000/api/listings>, `POST /api/applications`
- NATS monitor: <http://localhost:8222> · pgAdmin: <http://localhost:5050>

### Ports

| Service | Port |
|---|---|
| web (Next.js) | 4200 |
| gateway (HTTP) | 3000 |
| NATS | 4222 (monitor 8222) |
| Postgres — listings | 5433 |
| Postgres — applications | 5434 |
| pgAdmin | 5050 |

### Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Serve everything (services + web) |
| `pnpm build` / `pnpm typecheck` | Nx run-many across all projects |
| `pnpm infra:up` / `infra:down` | Start/stop docker-compose infra |
| `pnpm db:generate` | `prisma generate` for both data libs |
| `pnpm db:migrate` / `db:seed` | Migrate/seed both databases |
| `pnpm db:listings:studio` | Prisma Studio for one DB (also `db:applications:studio`) |

## Extension points

- **New domain service:** generate with `@nx/nest`, add patterns to
  `libs/contracts`, a data lib if it owns state, a Postgres block in
  `docker-compose.yml`, and controllers in the gateway.
- **New entity:** edit the lib's `prisma/schema.prisma`, `pnpm db:migrate`,
  extend the transport types in `libs/contracts`.
- **Real notifications:** replace the logger in
  `apps/notifications-service/src/app/notifications.controller.ts` with an email
  provider.
- **Auth, tracing, CI:** the gateway is the single HTTP edge — add guards and
  middleware there; NATS headers propagate context between services.

## Conventions worth knowing

- **ESM libs, CJS apps.** `libs/*` are `"type": "module"` — relative imports need
  `.js` extensions. `apps/*` compile to CommonJS via webpack — no extensions,
  decorator metadata on.
- **Prisma 7.** The DB URL lives in each lib's `prisma.config.ts` (not in
  `schema.prisma`); runtime uses the pg driver adapter. Generated clients are
  gitignored → run `pnpm db:generate` after a fresh install. Run Prisma via the
  lib: `pnpm --filter @org/listings-data exec prisma <cmd>`.
- **Validation at the edge.** class-validator DTOs live in the gateway;
  `libs/contracts` stays a plain-interface package the frontend can import.
- **Webpack externals.** The Nest apps bundle only their own source; all bare
  imports stay external and resolve from each app's `node_modules` at runtime
  (see `apps/*/webpack.config.js` — required for pnpm).
- **A single root `.env`** feeds both docker-compose and every app.
