import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BatchError } from './batches/batch-error.entity.js';
import { Batch } from './batches/batch.entity.js';
import { BatchConsumer } from './batches/batch.consumer.js';
import { BatchProcessor } from './batches/batch-processor.service.js';
import { envSchema } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { Receivable } from './receivables/receivable.entity.js';

// Processo separado da API: só consome a fila, sem expor rotas HTTP.
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    DatabaseModule.forRoot({ runMigrations: false }),
    TypeOrmModule.forFeature([Batch, BatchError, Receivable]),
  ],
  controllers: [BatchConsumer],
  providers: [BatchProcessor],
})
export class WorkerModule {}
