import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getListing } from '../../../lib/api';
import {
  EMPLOYMENT_LABELS,
  formatDate,
  formatSalary,
} from '../../../lib/format';

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getListing(slug);
  if (!job) return { title: 'Job not found' };
  return {
    title: `${job.title} at ${job.company.name}`,
    description: job.description.slice(0, 160),
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const job = await getListing(slug);
  if (!job) notFound();

  // Structured data for search engines (Google Jobs indexes JobPosting).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.postedAt,
    employmentType: job.employment,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company.name,
      ...(job.company.website ? { sameAs: job.company.website } : {}),
    },
    jobLocation: {
      '@type': 'Place',
      address: job.location,
    },
    ...(job.remote ? { jobLocationType: 'TELECOMMUTE' } : {}),
    ...(job.salaryMin != null || job.salaryMax != null
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: 'USD',
            value: {
              '@type': 'QuantitativeValue',
              ...(job.salaryMin != null ? { minValue: job.salaryMin } : {}),
              ...(job.salaryMax != null ? { maxValue: job.salaryMax } : {}),
              unitText: 'YEAR',
            },
          },
        }
      : {}),
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p>
        <Link href="/jobs">← All jobs</Link>
      </p>
      <h1>{job.title}</h1>
      <p className="job-card__meta">
        {job.company.name} · {job.location}
        {job.remote ? ' · Remote' : ''} · {EMPLOYMENT_LABELS[job.employment]} ·{' '}
        {job.category}
      </p>
      <p className="job-card__meta">
        {formatSalary(job.salaryMin, job.salaryMax) ?? 'Salary undisclosed'} ·
        Posted {formatDate(job.postedAt)}
      </p>

      <section className="job-description">
        <h2>About the role</h2>
        <p>{job.description}</p>
      </section>

      {job.company.about ? (
        <section className="job-description">
          <h2>About {job.company.name}</h2>
          <p>{job.company.about}</p>
          {job.company.website ? (
            <p>
              <a href={job.company.website} rel="noreferrer" target="_blank">
                {job.company.website}
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      <p>
        <Link href={`/jobs/${job.slug}/apply`} className="button">
          Apply for this position
        </Link>
      </p>
    </article>
  );
}
