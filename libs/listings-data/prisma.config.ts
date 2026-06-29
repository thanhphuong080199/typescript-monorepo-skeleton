import { config } from 'dotenv';
import { defineConfig, env } from 'prisma/config';

// Load the single root .env (this file's cwd is the lib dir when run via
// `pnpm --filter @org/listings-data exec prisma ...`).
config({ path: '../../.env' });

// Prisma 7 moved the connection URL out of schema.prisma and into this config
// file (used by the Prisma CLI for `migrate`, `db push`, `studio`, etc.).
// The runtime connection is made by the driver adapter in PrismaService.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('LISTINGS_DATABASE_URL'),
  },
});
