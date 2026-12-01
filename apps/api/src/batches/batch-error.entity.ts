import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Erro de validação de uma linha do CSV, apontando o campo.
@Entity('batch_errors')
export class BatchError {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'batch_id', type: 'uuid' })
  batchId: string;

  @Column({ type: 'int' })
  line: number;

  @Column()
  field: string;

  @Column()
  message: string;
}
