import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, type Repository } from 'typeorm';
import type { Env } from '../config/env.js';
import { buildBatchResult } from '../receivables/domain/build-batch-result.js';
import { todayInSaoPaulo } from '../receivables/domain/dates.js';
import { parseBatchCsv } from '../receivables/domain/parse-batch-csv.js';
import { Receivable } from '../receivables/receivable.entity.js';
import { BatchError } from './batch-error.entity.js';
import { Batch } from './batch.entity.js';

@Injectable()
export class BatchProcessor {
  private readonly logger = new Logger(BatchProcessor.name);

  constructor(
    @InjectRepository(Batch) private readonly batches: Repository<Batch>,
    @InjectRepository(Receivable) private readonly receivables: Repository<Receivable>,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async process(batchId: string): Promise<void> {
    // "Reivindica" o lote de forma atômica: se a mesma mensagem chegar duas vezes, só uma processa.
    const claim = await this.batches.update(
      { id: batchId, status: 'pending' },
      { status: 'processing' },
    );
    if (!claim.affected) {
      this.logger.warn(`Lote ${batchId} não está pendente; mensagem ignorada`);
      return;
    }

    try {
      await this.processClaimed(batchId);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao processar o lote ${batchId}: ${reason}`);
      await this.batches.update(
        { id: batchId },
        { status: 'failed', failureReason: reason, processedAt: new Date() },
      );
    }
  }

  private async processClaimed(batchId: string): Promise<void> {
    const batch = await this.batches.findOneOrFail({
      where: { id: batchId },
      select: { id: true, assignorId: true, rawContent: true },
    });

    const referenceDate = todayInSaoPaulo();
    const parsed = parseBatchCsv(batch.rawContent, referenceDate);
    const alreadySubmitted = await this.findSubmittedDocuments(
      batch.assignorId,
      parsed.rows.map(({ documentNumber }) => documentNumber),
    );
    const result = buildBatchResult({
      parsed,
      alreadySubmitted,
      referenceDate,
      monthlyRate: this.config.get('MONTHLY_DISCOUNT_RATE', { infer: true }),
    });

    // Recebíveis, erros e status entram juntos ou nada entra.
    await this.dataSource.transaction(async (manager) => {
      if (result.receivables.length > 0) {
        await manager.insert(
          Receivable,
          result.receivables.map((receivable) => ({
            ...receivable,
            batchId,
            assignorId: batch.assignorId,
          })),
        );
      }
      if (result.errors.length > 0) {
        await manager.insert(
          BatchError,
          result.errors.map((error) => ({ ...error, batchId })),
        );
      }
      await manager.update(
        Batch,
        { id: batchId },
        { ...result.totals, status: 'done', processedAt: new Date() },
      );
    });

    this.logger.log(
      `Lote ${batchId}: ${result.totals.validRows} válidos, ${result.totals.invalidRows} com erro`,
    );
  }

  private async findSubmittedDocuments(
    assignorId: string,
    documentNumbers: string[],
  ): Promise<Set<string>> {
    if (documentNumbers.length === 0) return new Set();

    const existing = await this.receivables.find({
      where: { assignorId, documentNumber: In(documentNumbers) },
      select: { documentNumber: true },
    });
    return new Set(existing.map(({ documentNumber }) => documentNumber));
  }
}
