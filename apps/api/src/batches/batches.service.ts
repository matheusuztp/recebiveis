import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { lastValueFrom } from 'rxjs';
import type { Repository } from 'typeorm';
import { AssignorsService } from '../assignors/assignors.service.js';
import { BATCH_QUEUE_CLIENT, BATCH_UPLOADED, type BatchUploadedEvent } from '../queue/queue.js';
import { Receivable } from '../receivables/receivable.entity.js';
import { BatchError } from './batch-error.entity.js';
import { Batch } from './batch.entity.js';

export type UploadedCsv = { fileName: string; content: string };

export type BatchSummary = Omit<Batch, 'rawContent'>;

export type BatchDetail = { batch: Batch; receivables: Receivable[]; errors: BatchError[] };

@Injectable()
export class BatchesService {
  constructor(
    @InjectRepository(Batch) private readonly batches: Repository<Batch>,
    @InjectRepository(Receivable) private readonly receivables: Repository<Receivable>,
    @InjectRepository(BatchError) private readonly batchErrors: Repository<BatchError>,
    @Inject(BATCH_QUEUE_CLIENT) private readonly queue: ClientProxy,
    private readonly assignorsService: AssignorsService,
  ) {}

  // Salva o lote como "pending" e só avisa a fila; o processamento pesado acontece no worker.
  async upload(ownerId: string, assignorId: string, file: UploadedCsv): Promise<BatchSummary> {
    await this.assignorsService.findOwned(ownerId, assignorId);

    const { rawContent: _, ...batch } = await this.batches.save(
      this.batches.create({ assignorId, fileName: file.fileName, rawContent: file.content }),
    );

    const event: BatchUploadedEvent = { batchId: batch.id };
    await lastValueFrom(this.queue.emit(BATCH_UPLOADED, event));
    return batch;
  }

  async listByAssignor(ownerId: string, assignorId: string): Promise<Batch[]> {
    await this.assignorsService.findOwned(ownerId, assignorId);
    return this.batches.find({ where: { assignorId }, order: { createdAt: 'DESC' } });
  }

  async findOwned(ownerId: string, id: string): Promise<BatchDetail> {
    const batch = await this.batches.findOne({ where: { id, assignor: { ownerId } } });
    if (!batch) throw new NotFoundException('Lote não encontrado');

    const [receivables, errors] = await Promise.all([
      this.receivables.find({ where: { batchId: id }, order: { line: 'ASC' } }),
      this.batchErrors.find({ where: { batchId: id }, order: { line: 'ASC' } }),
    ]);
    return { batch, receivables, errors };
  }
}
