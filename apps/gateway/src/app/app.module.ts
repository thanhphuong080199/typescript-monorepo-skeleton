import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ApplicationsController } from './applications.controller';
import { HealthController } from './health.controller';
import { ListingsController } from './listings.controller';
import { NATS_CLIENT } from './nats.constants';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: NATS_CLIENT,
        transport: Transport.NATS,
        options: { servers: [process.env.NATS_URL ?? 'nats://localhost:4222'] },
      },
    ]),
  ],
  controllers: [HealthController, ListingsController, ApplicationsController],
})
export class AppModule {}
