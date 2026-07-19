// Server-side data access: SSR pages call the gateway's REST API.
// (Client components use NEXT_PUBLIC_API_URL instead — see the apply form.)
import type { FindListingsQuery, JobListingDto } from '@org/contracts';

const API_URL = process.env.API_URL ?? 'http://localhost:3000/api';

export async function getListings(
  query: FindListingsQuery = {},
): Promise<JobListingDto[]> {
  const params = new URLSearchParams();
  if (query.category) params.set('category', query.category);
  if (typeof query.remote === 'boolean')
    params.set('remote', String(query.remote));
  if (query.search) params.set('search', query.search);
  const qs = params.size > 0 ? `?${params}` : '';

  const res = await fetch(`${API_URL}/listings${qs}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load listings (${res.status})`);
  return res.json();
}

/** Returns null when the listing does not exist (gateway responds 404). */
export async function getListing(slug: string): Promise<JobListingDto | null> {
  const res = await fetch(`${API_URL}/listings/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load listing (${res.status})`);
  return res.json();
}
