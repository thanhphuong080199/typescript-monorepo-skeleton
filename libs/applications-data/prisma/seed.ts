// Seed data for the applications database. Idempotent (upserts by id).
// jobListingId values reference the deterministic ids created by the
// listings-data seed — a loose reference by id, mirroring how the services
// communicate (no cross-database foreign keys).
// Run with: pnpm db:applications:seed  (requires the DB container to be up)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../src/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(here, '..', '..', '..', '.env') });

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.APPLICATIONS_DATABASE_URL,
  }),
});

const applications: Prisma.ApplicationUncheckedCreateInput[] = [
  {
    id: 'seed-application-1',
    jobListingId: 'seed-job-senior-backend',
    jobTitle: 'Senior Backend Engineer',
    candidateName: 'Ada Lovelace',
    candidateEmail: 'ada@example.com',
    coverLetter:
      'I have a decade of experience with distributed systems and would love to help scale your platform.',
    resumeUrl: 'https://example.com/resumes/ada-lovelace.pdf',
    status: 'REVIEWING',
  },
  {
    id: 'seed-application-2',
    jobListingId: 'seed-job-frontend',
    jobTitle: 'Frontend Engineer (React/Next.js)',
    candidateName: 'Grace Hopper',
    candidateEmail: 'grace@example.com',
    status: 'SUBMITTED',
  },
];

async function main() {
  for (const application of applications) {
    await prisma.application.upsert({
      where: { id: application.id },
      create: application,
      update: application,
    });
  }
  console.log(`Seeded ${applications.length} applications.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
