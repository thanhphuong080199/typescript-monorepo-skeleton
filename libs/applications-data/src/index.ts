// Framework-agnostic data-access for the applications service.
// Re-exports the generated Prisma client: the `PrismaClient` class plus all
// model types (Application, ...) and enums (ApplicationStatus, ...).
// The NestJS PrismaService that wires the Postgres driver adapter lives in the
// applications-service app (apps/applications-service/src/app/prisma.service.ts).
export * from './generated/prisma/client.js';
