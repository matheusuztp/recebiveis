import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { bigintTransformer } from '../database/bigint-transformer.js';

// Duplicata aceita num lote, já com o deságio calculado.
@Entity('receivables')
export class Receivable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'batch_id', type: 'uuid' })
  batchId: string;

  @Column({ name: 'assignor_id', type: 'uuid' })
  assignorId: string;

  @Column({ type: 'int' })
  line: number;

  @Column({ name: 'document_number' })
  documentNumber: string;

  @Column({ name: 'payer_tax_id' })
  payerTaxId: string;

  @Column({ name: 'face_value_cents', type: 'bigint', transformer: bigintTransformer })
  faceValueCents: number;

  @Column({ name: 'present_value_cents', type: 'bigint', transformer: bigintTransformer })
  presentValueCents: number;

  @Column({ name: 'discount_cents', type: 'bigint', transformer: bigintTransformer })
  discountCents: number;

  @Column({ name: 'due_date', type: 'date' })
  dueDate: string;

  @Column({ type: 'int' })
  days: number;
}
