import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  LISTINGS_PATTERNS,
  type FindListingsQuery,
  type JobListingDto,
} from '@org/contracts';
import { firstValueFrom } from 'rxjs';
import { NATS_CLIENT } from './nats.constants';

@Controller('listings')
export class ListingsController {
  constructor(@Inject(NATS_CLIENT) private readonly client: ClientProxy) {}

  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('remote') remote?: string,
    @Query('search') search?: string,
  ): Promise<JobListingDto[]> {
    const query: FindListingsQuery = {
      ...(category ? { category } : {}),
      ...(remote === 'true' || remote === 'false'
        ? { remote: remote === 'true' }
        : {}),
      ...(search ? { search } : {}),
    };
    return firstValueFrom(
      this.client.send<JobListingDto[]>(LISTINGS_PATTERNS.findAll, query),
    );
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string): Promise<JobListingDto> {
    const listing = await firstValueFrom(
      this.client.send<JobListingDto | null>(LISTINGS_PATTERNS.findBySlug, slug),
    );
    if (!listing) {
      throw new NotFoundException(`Job listing "${slug}" not found`);
    }
    return listing;
  }
}
