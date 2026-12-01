import type { ValueTransformer } from 'typeorm';

// O driver do Postgres devolve bigint como string. Centavos cabem com folga em Number (até 2^53).
export const bigintTransformer: ValueTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
