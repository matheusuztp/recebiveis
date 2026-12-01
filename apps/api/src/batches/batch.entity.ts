import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Assignor } from '../assignors/assignor.entity.js';
import { bigintTransformer } from '../database/bigint-transformer.js';

export const BATCH_STATUSES = ['pending', 'processing', 'done', 'failed'] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

@Entity('batches')
export class Batch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'assignor_id', type: 'uuid' })
  assignorId: string;

  @ManyToOne(() => Assignor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assignor_id' })
  assignor?: Assignor;

  @Column({ name: 'file_name' })
  fileName: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: BatchStatus;

  // Conteúdo original do CSV; fica fora das consultas padrão por ser grande.
  @Column({ name: 'raw_content', type: 'text', select: false })
  rawContent: string;

  @Column({ name: 'valid_rows', type: 'int', default: 0 })
  validRows: number;

  @Column({ name: 'invalid_rows', type: 'int', default: 0 })
  invalidRows: number;

  @Column({
    name: 'total_face_value_cents',
    type: 'bigint',
    default: 0,
    transformer: bigintTransformer,
  })
  totalFaceValueCents: number;

  @Column({
    name: 'total_present_value_cents',
    type: 'bigint',
    default: 0,
    transformer: bigintTransformer,
  })
  totalPresentValueCents: number;

  @Column({ name: 'failure_reason', type: 'text', nullable: true })
  failureReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt: Date | null;
}
