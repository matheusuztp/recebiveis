import { ConfigService } from '@nestjs/config';
import { ClientsModule, type RmqOptions, Transport } from '@nestjs/microservices';
import type { Env } from '../config/env.js';

export const BATCH_QUEUE = 'batches';
export const BATCH_QUEUE_CLIENT = 'BATCH_QUEUE_CLIENT';
export const BATCH_UPLOADED = 'batch.uploaded';

export type BatchUploadedEvent = { batchId: string };

export const rmqOptions = (url: string): RmqOptions['options'] => ({
  urls: [url],
  queue: BATCH_QUEUE,
  queueOptions: { durable: true },
  persistent: true,
});

export const BatchQueueClientModule = ClientsModule.registerAsync([
  {
    name: BATCH_QUEUE_CLIENT,
    inject: [ConfigService],
    useFactory: (config: ConfigService<Env, true>) => ({
      transport: Transport.RMQ,
      options: rmqOptions(config.get('RABBITMQ_URL', { infer: true })),
    }),
  },
]);
