// Transport DTOs for the listings domain. Plain interfaces (no framework deps)
// so both the NestJS services and the Next.js frontend can import them.

export type Employment = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export interface CompanyDto {
  id: string;
  name: string;
  slug: string;
  website?: string | null;
  about?: string | null;
}

export interface JobListingDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string;
  employment: Employment;
  category: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  remote: boolean;
  postedAt: string; // ISO timestamp
  company: CompanyDto;
}

/** Optional filters accepted by `listings.findAll`. */
export interface FindListingsQuery {
  category?: string;
  remote?: boolean;
  search?: string;
}
