import Link from 'next/link';
import { getListings } from '../../lib/api';
import {
  EMPLOYMENT_LABELS,
  formatDate,
  formatSalary,
} from '../../lib/format';

export const metadata = {
  title: 'Open positions',
  description: 'Browse all open job listings.',
};

// SSR list page: filters arrive as query params and are forwarded to the
// gateway (?search=&category=&remote=).
export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search : undefined;
  const category =
    typeof params.category === 'string' ? params.category : undefined;
  const remote =
    params.remote === 'true' ? true : params.remote === 'false' ? false : undefined;

  const listings = await getListings({ search, category, remote });

  return (
    <section>
      <h1>Open positions</h1>

      <form className="filters" method="get">
        <input
          type="search"
          name="search"
          placeholder="Search title or company…"
          defaultValue={search ?? ''}
        />
        <label className="filters__remote">
          <input
            type="checkbox"
            name="remote"
            value="true"
            defaultChecked={remote === true}
          />
          Remote only
        </label>
        <button type="submit" className="button">
          Filter
        </button>
      </form>

      {listings.length === 0 ? (
        <p className="empty">No listings match your filters.</p>
      ) : (
        <ul className="job-list">
          {listings.map((job) => (
            <li key={job.id} className="job-card">
              <Link href={`/jobs/${job.slug}`}>
                <h2>{job.title}</h2>
              </Link>
              <p className="job-card__meta">
                {job.company.name} · {job.location}
                {job.remote ? ' · Remote' : ''} ·{' '}
                {EMPLOYMENT_LABELS[job.employment]}
              </p>
              <p className="job-card__meta">
                {formatSalary(job.salaryMin, job.salaryMax) ?? 'Salary undisclosed'}{' '}
                · Posted {formatDate(job.postedAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
