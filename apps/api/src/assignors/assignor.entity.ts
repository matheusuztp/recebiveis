import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Cedente: a empresa dona dos recebíveis que serão antecipados.
@Entity('assignors')
export class Assignor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  @Column()
  name: string;

  @Column({ length: 14 })
  cnpj: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
