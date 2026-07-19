import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  APPLICATIONS_PATTERNS,
  type ApplicationDto,
} from '@org/contracts';
import { firstValueFrom } from 'rxjs';
import { CreateApplicationDto } from './dto/create-application.dto';
import { NATS_CLIENT } from './nats.constants';

@Controller('applications')
export class ApplicationsController {
  constructor(@Inject(NATS_CLIENT) private readonly client: ClientProxy) {}

  @Post()
  async create(@Body() dto: CreateApplicationDto): Promise<ApplicationDto> {
    return firstValueFrom(
      this.client.send<ApplicationDto>(APPLICATIONS_PATTERNS.create, dto),
    );
  }
}
