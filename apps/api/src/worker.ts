import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions, Transport } from '@nestjs/microservices';
import type { Env } from './config/env.js';
import { rmqOptions } from './queue/queue.js';
import { WorkerModule } from './worker.module.js';

const PREFETCH = 5;

const bootstrap = async () => {
  // App "híbrido" sem listen(): só para ler a config antes de conectar na fila.
  const app = await NestFactory.create(WorkerModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      ...rmqOptions(config.get('RABBITMQ_URL', { infer: true })),
      noAck: false,
      prefetchCount: PREFETCH,
    },
  });
  app.enableShutdownHooks();

  await app.startAllMicroservices();
  await app.init();
};

await bootstrap();
