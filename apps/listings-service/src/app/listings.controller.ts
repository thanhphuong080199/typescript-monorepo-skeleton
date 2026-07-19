import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  LISTINGS_PATTERNS,
  type FindListingsQuery,
  type JobListingDto,
} from '@org/contracts';
import type { Company, JobListing } from '@org/listings-data';
import { PrismaService } from './prisma.service';

type ListingWithCompany = JobListing & { company: Company };

@Controller()
export class ListingsController {
  constructor(private readonly prisma: PrismaService) {}

  @MessagePattern(LISTINGS_PATTERNS.findAll)
  async findAll(
    @Payload() query: FindListingsQuery = {},
  ): Promise<JobListingDto[]> {
    const listings = await this.prisma.jobListing.findMany({
      where: {
        published: true,
        ...(query.category ? { category: query.category } : {}),
        ...(typeof query.remote === 'boolean' ? { remote: query.remote } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' } },
                {
                  company: {
                    name: { contains: query.search, mode: 'insensitive' },
                  },
                },
              ],
            }
          : {}),
      },
      include: { company: true },
      orderBy: { postedAt: 'desc' },
    });
    return listings.map(toDto);
  }

  @MessagePattern(LISTINGS_PATTERNS.findBySlug)
  async findBySlug(@Payload() slug: string): Promise<JobListingDto | null> {
    const listing = await this.prisma.jobListing.findUnique({
      where: { slug },
      include: { company: true },
    });
    return listing && listing.published ? toDto(listing) : null;
  }
}

// Map the Prisma entity to the transport DTO (dates → ISO strings) so no
// Prisma types ever cross the NATS boundary.
function toDto(listing: ListingWithCompany): JobListingDto {
  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    description: listing.description,
    location: listing.location,
    employment: listing.employment,
    category: listing.category,
    salaryMin: listing.salaryMin,
    salaryMax: listing.salaryMax,
    remote: listing.remote,
    postedAt: listing.postedAt.toISOString(),
    company: {
      id: listing.company.id,
      name: listing.company.name,
      slug: listing.company.slug,
      website: listing.company.website,
      about: listing.company.about,
    },
  };
}
