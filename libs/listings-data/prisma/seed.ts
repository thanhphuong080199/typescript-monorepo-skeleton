// Seed data for the listings database. Idempotent (upserts by unique key) so
// it is safe to re-run. Ids are deterministic so the applications seed can
// reference listings across the service boundary (no cross-DB foreign keys).
// Run with: pnpm db:listings:seed  (requires the DB container to be up)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../src/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(here, '..', '..', '..', '.env') });

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.LISTINGS_DATABASE_URL,
  }),
});

const companies: Prisma.CompanyCreateInput[] = [
  {
    id: 'seed-company-acme',
    name: 'Acme Cloud',
    slug: 'acme-cloud',
    website: 'https://acme.example.com',
    about:
      'Acme Cloud builds developer infrastructure used by thousands of teams.',
  },
  {
    id: 'seed-company-northwind',
    name: 'Northwind Labs',
    slug: 'northwind-labs',
    website: 'https://northwind.example.com',
    about: 'Northwind Labs is a product studio focused on data tooling.',
  },
];

const listings: Prisma.JobListingUncheckedCreateInput[] = [
  {
    id: 'seed-job-senior-backend',
    slug: 'senior-backend-engineer-acme',
    title: 'Senior Backend Engineer',
    description:
      'Design and operate the NestJS microservices behind our public APIs.\n\n' +
      'You will own services end to end: data modelling with Prisma and PostgreSQL, messaging over NATS, and observability.',
    location: 'Berlin, Germany',
    employment: 'FULL_TIME',
    category: 'Engineering',
    salaryMin: 85000,
    salaryMax: 110000,
    remote: true,
    companyId: 'seed-company-acme',
  },
  {
    id: 'seed-job-frontend',
    slug: 'frontend-engineer-acme',
    title: 'Frontend Engineer (React/Next.js)',
    description:
      'Build fast, accessible, SEO-friendly interfaces with Next.js App Router and React Server Components.',
    location: 'Berlin, Germany',
    employment: 'FULL_TIME',
    category: 'Engineering',
    salaryMin: 70000,
    salaryMax: 95000,
    remote: true,
    companyId: 'seed-company-acme',
  },
  {
    id: 'seed-job-platform-intern',
    slug: 'platform-engineering-intern-acme',
    title: 'Platform Engineering Intern',
    description:
      'Join the platform team for six months and work on CI pipelines, Nx tooling and developer experience.',
    location: 'Berlin, Germany',
    employment: 'INTERNSHIP',
    category: 'Engineering',
    salaryMin: 24000,
    salaryMax: 30000,
    remote: false,
    companyId: 'seed-company-acme',
  },
  {
    id: 'seed-job-data-engineer',
    slug: 'data-engineer-northwind',
    title: 'Data Engineer',
    description:
      'Own our ELT pipelines and warehouse models. PostgreSQL, dbt and Python experience welcome.',
    location: 'Amsterdam, Netherlands',
    employment: 'FULL_TIME',
    category: 'Data',
    salaryMin: 75000,
    salaryMax: 100000,
    remote: true,
    companyId: 'seed-company-northwind',
  },
  {
    id: 'seed-job-product-designer',
    slug: 'product-designer-northwind',
    title: 'Product Designer',
    description:
      'Shape the UX of our analytics products from research to polished UI, working closely with engineering.',
    location: 'Amsterdam, Netherlands',
    employment: 'PART_TIME',
    category: 'Design',
    salaryMin: null,
    salaryMax: null,
    remote: false,
    companyId: 'seed-company-northwind',
  },
  {
    id: 'seed-job-devops-contract',
    slug: 'devops-consultant-northwind',
    title: 'DevOps Consultant (Contract)',
    description:
      'Six-month contract to migrate our workloads to Kubernetes and harden the deployment pipeline.',
    location: 'Remote',
    employment: 'CONTRACT',
    category: 'Engineering',
    salaryMin: 90000,
    salaryMax: 120000,
    remote: true,
    companyId: 'seed-company-northwind',
  },
];

async function main() {
  for (const company of companies) {
    await prisma.company.upsert({
      where: { slug: company.slug },
      create: company,
      update: company,
    });
  }
  for (const listing of listings) {
    await prisma.jobListing.upsert({
      where: { slug: listing.slug },
      create: listing,
      update: listing,
    });
  }
  console.log(
    `Seeded ${companies.length} companies and ${listings.length} job listings.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
