// Notifications microservice: stateless consumer of pub/sub events (no DB,
// no HTTP). Simulates sending emails by logging.
import 'dotenv/config';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app/app.module';

const NATS_URL = process.env.NATS_URL ?? 'nats://localhost:4222';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.NATS,
      options: { servers: [NATS_URL] },
    },
  );
  await app.listen();
  Logger.log(`🚀 notifications-service is listening on NATS (${NATS_URL})`);
}

bootstrap();
