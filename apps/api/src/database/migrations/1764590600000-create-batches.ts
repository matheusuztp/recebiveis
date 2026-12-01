import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBatches1764590600000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE batches (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        assignor_id uuid NOT NULL REFERENCES assignors(id) ON DELETE CASCADE,
        file_name varchar(255) NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending', 'processing', 'done', 'failed')),
        raw_content text NOT NULL,
        valid_rows int NOT NULL DEFAULT 0,
        invalid_rows int NOT NULL DEFAULT 0,
        total_face_value_cents bigint NOT NULL DEFAULT 0,
        total_present_value_cents bigint NOT NULL DEFAULT 0,
        failure_reason text,
        created_at timestamptz NOT NULL DEFAULT now(),
        processed_at timestamptz
      )
    `);
    await queryRunner.query(
      'CREATE INDEX batches_assignor_idx ON batches (assignor_id, created_at DESC)',
    );

    await queryRunner.query(`
      CREATE TABLE receivables (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        batch_id uuid NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
        assignor_id uuid NOT NULL REFERENCES assignors(id) ON DELETE CASCADE,
        line int NOT NULL,
        document_number varchar(60) NOT NULL,
        payer_tax_id varchar(14) NOT NULL,
        face_value_cents bigint NOT NULL CHECK (face_value_cents > 0),
        present_value_cents bigint NOT NULL,
        discount_cents bigint NOT NULL,
        due_date date NOT NULL,
        days int NOT NULL,
        UNIQUE (assignor_id, document_number)
      )
    `);
    await queryRunner.query('CREATE INDEX receivables_batch_idx ON receivables (batch_id, line)');

    await queryRunner.query(`
      CREATE TABLE batch_errors (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        batch_id uuid NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
        line int NOT NULL,
        field varchar(40) NOT NULL,
        message varchar(255) NOT NULL
      )
    `);
    await queryRunner.query('CREATE INDEX batch_errors_batch_idx ON batch_errors (batch_id, line)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE batch_errors');
    await queryRunner.query('DROP TABLE receivables');
    await queryRunner.query('DROP TABLE batches');
  }
}
