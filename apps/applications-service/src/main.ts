// Applications microservice: owns the applications DB, handles request-reply
// messages from the gateway, and emits `application.submitted` events.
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
  Logger.log(`🚀 applications-service is listening on NATS (${NATS_URL})`);
}

bootstrap();
