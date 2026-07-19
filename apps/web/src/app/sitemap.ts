import type { MetadataRoute } from 'next';
import { getListings } from '../lib/api';

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:4200';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // If the API is down, still emit the static routes.
  const listings = await getListings().catch(() => []);

  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: 'hourly', priority: 0.9 },
    ...listings.map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: new Date(job.postedAt),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
  ];
}
