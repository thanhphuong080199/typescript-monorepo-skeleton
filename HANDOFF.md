# Project Handoff / Progress

> Working notes for building the enterprise fullstack TS monorepo skeleton.
> Safe to delete once the skeleton is finished. Full design lives in the approved
> plan; this file tracks **state + exact next steps**.

## Goal (recap)

Enterprise **job board / marketplace** skeleton:
- **Frontend:** Next.js (App Router) — SSR/SEO
- **Backend:** NestJS microservices — API **gateway** + domain services
- **Transport:** **NATS** (request-reply + pub/sub events)
- **DB:** **DB-per-service**, PostgreSQL + Prisma (one DB per service)
- **DB viewer:** pgAdmin
- **Tooling:** Nx + pnpm

Architecture:
```
Browser → Next.js (web) → NestJS gateway → NATS → { listings-service, applications-service, notifications-service }
                                                      │ pg                 │ pg
                                               listings DB          applications DB
```

## Toolchain (installed & verified)

| Tool | Version |
|------|---------|
| Node | 24.16.0 |
| pnpm | 11.3.0 |
| Nx | 23.0.1 |
| TypeScript | 6.0.3 |
| NestJS | 11 |
| Next.js | 15 (React 19) |
| Prisma | 7.8.0 |

⚠️ **Docker was NOT installed** when this was written. The user plans to install
**Docker Desktop** before resuming → tomorrow we CAN run `docker compose up`, real
migrations/seeds, and full end-to-end verification. (Check `docker --version` first.)

## ✅ Done

1. **Nx workspace scaffolded** into the repo (pnpm). Cleaned of Nx Cloud + AI-tool
   files. Layout: `apps/*` + `libs/*` (see `pnpm-workspace.yaml`).
2. **All 8 projects generated** (import scope `@org/*`):
   - apps: `gateway`, `listings-service`, `applications-service`, `notifications-service`, `web`
   - libs: `contracts`, `listings-data`, `applications-data`
3. **`libs/contracts`** — DONE. NATS patterns/events + transport DTOs:
   `patterns.ts`, `listings.types.ts`, `applications.types.ts`, `index.ts`.
4. **`libs/listings-data` & `libs/applications-data`** — DONE (data-access):
   - `prisma/schema.prisma` (Company+JobListing / Application models)
   - `prisma.config.ts` (Prisma 7 config — connection URL lives here, loads root `.env`)
   - Generated Prisma client at `src/generated/prisma/` (gitignored)
   - `src/index.ts` re-exports the generated `PrismaClient` + types
   - ✅ `listings-data` **typecheck + build PASS**
5. **Dependencies wired** into apps (external + `@org/*` workspace deps). See each
   app's `package.json`.
6. **Config files**: `.env` + `.env.example` (root, single source of truth),
   `.gitignore` (rewritten for Node/Nx/Prisma), `.npmrc`, `nx.json`
   (`sync.applyChanges: true`), `pnpm-workspace.yaml` (`allowBuilds`).

## ✅ Update 2026-07-19 — skeleton COMPLETE & verified end-to-end

All sections below are DONE. Verified on this machine (Docker 29.5.3 installed):
- `nx run-many -t typecheck build` → all 8 projects pass. Required a webpack
  externals fix in `apps/*/webpack.config.js` (pnpm keeps app deps out of root
  `node_modules`, so Nx's default externals missed them and webpack bundled
  `@nestjs/microservices` → failed on optional transports). All bare imports are
  now external + `mergeExternals: true`.
- `docker compose up -d` (NATS + 2× Postgres OK; **pgAdmin image pull kept
  failing** on a large layer — flaky network; retry `docker compose up -d pgadmin` later).
- `prisma migrate dev --name init` + seeds on both DBs (migrations committed under
  `libs/*/prisma/migrations/`). NOTE: `migrate dev` prompts for a name — always pass `--name`.
- Full flow: `GET /api/listings` (HTTP→NATS→Prisma→PG) ✓, `GET /api/listings/:slug` ✓,
  `POST /api/applications` persists + emits `applicationSubmitted` → notifications-service
  logs the email ✓, web SSR `/jobs`, `/jobs/[slug]` (JSON-LD + metadata), apply page,
  sitemap.xml (8 urls), robots.txt ✓.
- README rewritten. Remaining niceties: commit the work, optionally per-app
  Dockerfiles, CI pipeline.

## ⏳ Remaining (in order) — historical, all done

### 1. Microservices business logic
- **listings-service** (`apps/listings-service/src/`):
  - `app/prisma.service.ts`: `@Injectable PrismaService extends PrismaClient` (from
    `@org/listings-data`), construct `new PrismaPg({ connectionString: process.env.LISTINGS_DATABASE_URL })`,
    `onModuleInit`→`$connect`, `onModuleDestroy`→`$disconnect`.
  - `app/listings.controller.ts`: `@MessagePattern(LISTINGS_PATTERNS.findAll / findBySlug)` → query Prisma.
  - `main.ts`: replace `NestFactory.create` with `createMicroservice(AppModule, { transport: Transport.NATS, options: { servers: [process.env.NATS_URL] } })`; `import 'dotenv/config'` at top.
- **applications-service**: same PrismaService pattern; `@MessagePattern(APPLICATIONS_PATTERNS.create)` persists, then `client.emit(EVENTS.applicationSubmitted, evt)` via an injected NATS `ClientProxy`.
- **notifications-service**: `@EventPattern(EVENTS.applicationSubmitted)` → log "email sent" (stateless, no DB). NATS microservice.

### 2. Gateway (`apps/gateway/src/`)
- `main.ts`: keep HTTP; add `app.enableCors()`, `app.setGlobalPrefix('api')`,
  `app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))`, `import 'dotenv/config'`.
- `app.module.ts`: `ClientsModule.registerAsync` (or register) a NATS client (name e.g. `NATS_CLIENT`).
- Controllers: `listings.controller.ts` (`GET /api/listings`, `GET /api/listings/:slug` → `client.send(...)`),
  `applications.controller.ts` (`POST /api/applications` → `client.send(...)`), plus health.
- `dto/create-application.dto.ts`: class-validator DTO (decorators live **here**, not in contracts).

### 3. Web (`apps/web/src/app/`)
- `jobs/page.tsx` (SSR list, fetch `${process.env.API_URL}/listings`).
- `jobs/[slug]/page.tsx` (SSR detail + `generateMetadata` + JSON-LD `JobPosting`).
- `jobs/[slug]/apply/page.tsx` (client form → `POST /applications`).
- `sitemap.ts`, `robots.ts`.

### 4. Infra & docs
- `docker-compose.yml`: `nats:2-alpine` (4222/8222), `postgres:16-alpine` ×2
  (`postgres-listings` host **5433**, `postgres-applications` host **5434**), `dpage/pgadmin4` (5050).
  Use env from `.env`. Optional per-app `Dockerfile.*` behind a `full` profile.
- Root `package.json` scripts: `db:listings:migrate`, `db:applications:migrate`,
  `db:listings:seed`, `db:applications:seed`, `db:*:generate`, `db:*:studio`, `dev`.
- **Seed scripts** for each data lib (`prisma/seed.ts`) — needs running DB.
- **README.md** rewrite (architecture, setup, run, ports, extension points).

### 5. Verify (after Docker is installed)
- `docker compose up -d` → NATS + 2 Postgres + pgAdmin
- `pnpm db:listings:migrate && pnpm db:applications:migrate` (+ seeds)
- `nx run-many -t serve` → gateway :3000, web :4200
- `GET http://localhost:3000/api/listings` (HTTP→NATS→DB)
- `http://localhost:4200/jobs` (SSR), submit application (event → notifications log)
- `nx run-many -t typecheck build`

## ⚠️ Gotchas / conventions (READ before continuing)

- **ESM libs vs CJS apps.** `libs/*` are ESM (`"type": "module"`) → relative imports
  **must** use `.js` extensions. `apps/*` are CommonJS (webpack bundle) → no `.js`
  extensions needed, decorators/metadata enabled. Don't mix this up.
- **Prisma 7 specifics.** No `url` in `schema.prisma`; it lives in `prisma.config.ts`.
  Runtime connection uses the **pg driver adapter** (`new PrismaClient({ adapter })`) —
  `new PrismaClient()` with no args throws. Generated client is **gitignored**, so run
  `prisma generate` after every fresh `pnpm install`.
- **Run prisma via the lib** (it's installed there, not at root):
  `pnpm --filter @org/listings-data exec prisma <cmd>`
  `pnpm --filter @org/applications-data exec prisma <cmd>`
- **pnpm quirks on this machine:**
  - Do **NOT** set `CI=true` for installs (forces frozen-lockfile → fails after generators add deps).
  - New native deps must be added to `allowBuilds` in `pnpm-workspace.yaml` or installs exit 1.
  - `.npmrc` has `confirm-modules-purge=false` (avoids no-TTY prompt).
- **Nx sync** is automatic (`sync.applyChanges: true`); project references self-heal on task runs.
- **PrismaService lives in each service app**, not in the data lib (keeps NestJS
  decorators in CJS, libs framework-agnostic).

## Handy commands

```powershell
# from repo root
pnpm install
pnpm --filter @org/listings-data exec prisma generate
pnpm --filter @org/applications-data exec prisma generate
pnpm exec nx run-many -t typecheck
pnpm exec nx build @org/gateway
pnpm exec nx serve @org/web
pnpm exec nx graph        # visualize project dependencies
```
