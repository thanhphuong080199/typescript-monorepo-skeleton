import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getListing } from '../../../../lib/api';
import { ApplyForm } from './apply-form';

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getListing(slug);
  return { title: job ? `Apply — ${job.title}` : 'Job not found' };
}

// Server component fetches the job (validates the slug), then hands off to the
// client-side form which POSTs straight to the gateway.
export default async function ApplyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const job = await getListing(slug);
  if (!job) notFound();

  return (
    <section>
      <p>
        <Link href={`/jobs/${job.slug}`}>← Back to listing</Link>
      </p>
      <h1>Apply: {job.title}</h1>
      <p className="job-card__meta">
        {job.company.name} · {job.location}
      </p>
      <ApplyForm jobListingId={job.id} jobTitle={job.title} />
    </section>
  );
}
