# CLAUDE.md

Enterprise fullstack TS monorepo skeleton (job board domain). Nx 23 + pnpm,
NestJS 11 microservices over NATS, Next.js 16 web, PostgreSQL + Prisma 7,
DB-per-service. Full architecture and quickstart: see README.md.

## Commands

```sh
pnpm dev              # serve gateway + 3 services + web (needs infra up)
pnpm infra:up         # docker compose: NATS, Postgres x2, pgAdmin
pnpm typecheck        # nx run-many -t typecheck (all projects)
pnpm build            # nx run-many -t build (all projects)
pnpm db:generate      # prisma generate for both data libs (REQUIRED after install)
pnpm db:migrate       # prisma migrate dev, both DBs
pnpm db:seed          # seed both DBs
```

Run Prisma CLI via the owning lib, never at root:
`pnpm --filter @org/listings-data exec prisma <cmd>` (same for applications-data).

## Hard-won gotchas — do not rediscover these

- **ESM libs vs CJS apps.** `libs/*` are `"type": "module"` → relative imports
  MUST end in `.js`. `apps/*` are CommonJS (webpack) → no `.js` extension,
  decorator metadata enabled. PrismaService (`@Injectable`) lives in the service
  apps, NOT the data libs — libs stay framework-agnostic.
- **Prisma 7.** No `url` in `schema.prisma`; the URL lives in each lib's
  `prisma.config.ts` (loads root `.env`). Runtime needs the pg driver adapter:
  `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` — no-arg
  constructor throws. Generated clients (`libs/*/src/generated/prisma`) are
  gitignored → `pnpm db:generate` after every fresh install.
- **`prisma migrate dev` prompts for a migration name** and hangs
  non-interactive shells — always pass `--name <x>`.
- **Webpack externals under pnpm.** Nx's default `externalDependencies: 'all'`
  points webpack-node-externals at the ROOT `node_modules`; pnpm puts app deps
  in each app's own `node_modules`, so webpack bundled `@nestjs/microservices`
  and failed on its optional transports (kafkajs, mqtt, …). Fix lives in
  `apps/*/webpack.config.js`: custom externals fn (every bare import →
  `commonjs`) + `mergeExternals: true`. Keep all four configs identical.
- **pnpm on this machine.** Never set `CI=true` for installs (forces
  frozen-lockfile). New native deps must be added to `allowBuilds` in
  `pnpm-workspace.yaml` or install exits 1.
- **nx serve output**: `--output-style=static` (default via run-many) buffers
  continuous-task logs — use `--output-style=stream` to see service logs.
- **Validation at the edge**: class-validator DTOs live in `apps/gateway/src/app/dto/`,
  NATS patterns + plain TS interfaces in `libs/contracts` (importable by web).
- **Single root `.env`** feeds docker-compose AND all apps (`.env.example` documents it).
