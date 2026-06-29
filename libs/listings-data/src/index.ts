// Framework-agnostic data-access for the listings service.
// Re-exports the generated Prisma client: the `PrismaClient` class plus all
// model types (Company, JobListing, ...) and enums (Employment, ...).
// The NestJS PrismaService that wires the Postgres driver adapter lives in the
// listings-service app (apps/listings-service/src/app/prisma.service.ts).
export * from './generated/prisma/client.js';
