import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignorsModule } from '../assignors/assignors.module.js';
import { BatchQueueClientModule } from '../queue/queue.js';
import { Receivable } from '../receivables/receivable.entity.js';
import { BatchError } from './batch-error.entity.js';
import { Batch } from './batch.entity.js';
import { BatchesController } from './batches.controller.js';
import { BatchesService } from './batches.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Batch, BatchError, Receivable]),
    BatchQueueClientModule,
    AssignorsModule,
  ],
  controllers: [BatchesController],
  providers: [BatchesService],
})
export class BatchesModule {}
