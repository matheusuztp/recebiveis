import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { z } from 'zod';
import { BATCH_UPLOADED } from '../queue/queue.js';
import { BatchProcessor } from './batch-processor.service.js';

const batchUploadedSchema = z.object({ batchId: z.uuid() });

@Controller()
export class BatchConsumer {
  private readonly logger = new Logger(BatchConsumer.name);

  constructor(private readonly processor: BatchProcessor) {}

  // Ack manual: a mensagem só sai da fila depois que o lote foi processado (ou marcado como falho).
  // <string> escolhe a assinatura sem tipagem por evento, que aceita o @Ctx() como 2º parâmetro.
  @EventPattern<string>(BATCH_UPLOADED)
  async handle(@Payload() payload: unknown, @Ctx() context: RmqContext): Promise<void> {
    const channel = context.getChannelRef();
    const message = context.getMessage();

    const event = batchUploadedSchema.safeParse(payload);
    if (!event.success) {
      this.logger.error(`Mensagem inválida descartada: ${JSON.stringify(payload)}`);
      channel.ack(message);
      return;
    }

    try {
      await this.processor.process(event.data.batchId);
      channel.ack(message);
    } catch (error) {
      // Erro de infraestrutura (ex.: banco fora): rejeita sem recolocar na fila para não entrar em loop.
      this.logger.error(`Erro ao consumir o lote ${event.data.batchId}`, error);
      channel.nack(message, false, false);
    }
  }
}
