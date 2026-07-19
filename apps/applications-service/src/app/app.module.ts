import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ApplicationsController } from './applications.controller';
import { NATS_CLIENT } from './nats.constants';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    // Outbound NATS client: this service both *handles* messages (as a NATS
    // microservice, see main.ts) and *emits* events through this client.
    ClientsModule.register([
      {
        name: NATS_CLIENT,
        transport: Transport.NATS,
        options: { servers: [process.env.NATS_URL ?? 'nats://localhost:4222'] },
      },
    ]),
  ],
  controllers: [ApplicationsController],
  providers: [PrismaService],
})
export class AppModule {}
