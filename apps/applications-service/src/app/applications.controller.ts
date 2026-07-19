import { Controller, Inject } from '@nestjs/common';
import { ClientProxy, MessagePattern, Payload } from '@nestjs/microservices';
import {
  APPLICATIONS_PATTERNS,
  EVENTS,
  type ApplicationDto,
  type ApplicationSubmittedEvent,
  type CreateApplicationInput,
} from '@org/contracts';
import type { Application } from '@org/applications-data';
import { NATS_CLIENT } from './nats.constants';
import { PrismaService } from './prisma.service';

@Controller()
export class ApplicationsController {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(NATS_CLIENT) private readonly client: ClientProxy,
  ) {}

  @MessagePattern(APPLICATIONS_PATTERNS.create)
  async create(
    @Payload() input: CreateApplicationInput,
  ): Promise<ApplicationDto> {
    const application = await this.prisma.application.create({
      data: {
        jobListingId: input.jobListingId,
        jobTitle: input.jobTitle,
        candidateName: input.candidateName,
        candidateEmail: input.candidateEmail,
        coverLetter: input.coverLetter ?? null,
        resumeUrl: input.resumeUrl ?? null,
      },
    });

    // Fire-and-forget pub/sub: interested services (notifications today,
    // analytics tomorrow) react without this service knowing about them.
    const event: ApplicationSubmittedEvent = {
      applicationId: application.id,
      jobListingId: application.jobListingId,
      jobTitle: application.jobTitle,
      candidateName: application.candidateName,
      candidateEmail: application.candidateEmail,
      submittedAt: application.createdAt.toISOString(),
    };
    this.client.emit(EVENTS.applicationSubmitted, event);

    return toDto(application);
  }

  @MessagePattern(APPLICATIONS_PATTERNS.findByJob)
  async findByJob(@Payload() jobListingId: string): Promise<ApplicationDto[]> {
    const applications = await this.prisma.application.findMany({
      where: { jobListingId },
      orderBy: { createdAt: 'desc' },
    });
    return applications.map(toDto);
  }
}

function toDto(application: Application): ApplicationDto {
  return {
    id: application.id,
    jobListingId: application.jobListingId,
    jobTitle: application.jobTitle,
    candidateName: application.candidateName,
    candidateEmail: application.candidateEmail,
    status: application.status,
    createdAt: application.createdAt.toISOString(),
  };
}
