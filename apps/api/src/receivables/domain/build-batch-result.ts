import { calculateDiscount, type Discount } from './discount.js';
import type { ParsedBatch, ReceivableRow, RowError } from './parse-batch-csv.js';

export type PricedReceivable = ReceivableRow & Discount;

export type BatchTotals = {
  validRows: number;
  invalidRows: number;
  totalFaceValueCents: number;
  totalPresentValueCents: number;
};

export type BatchResult = {
  receivables: PricedReceivable[];
  errors: RowError[];
  totals: BatchTotals;
};

export type BuildBatchResultInput = {
  parsed: ParsedBatch;
  /** Números de documento que o cedente já enviou em lotes anteriores. */
  alreadySubmitted: ReadonlySet<string>;
  referenceDate: string;
  monthlyRate: number;
};

export const buildBatchResult = ({
  parsed,
  alreadySubmitted,
  referenceDate,
  monthlyRate,
}: BuildBatchResultInput): BatchResult => {
  const errors = [...parsed.errors];
  const receivables: PricedReceivable[] = [];

  for (const row of parsed.rows) {
    if (alreadySubmitted.has(row.documentNumber)) {
      errors.push({
        line: row.line,
        field: 'numero_documento',
        message: 'Documento já enviado em outro lote',
      });
      continue;
    }
    const discount = calculateDiscount({
      faceValueCents: row.faceValueCents,
      dueDate: row.dueDate,
      referenceDate,
      monthlyRate,
    });
    receivables.push({ ...row, ...discount });
  }

  errors.sort((a, b) => a.line - b.line);

  return {
    receivables,
    errors,
    totals: {
      validRows: receivables.length,
      invalidRows: new Set(errors.map(({ line }) => line)).size,
      totalFaceValueCents: sum(receivables.map(({ faceValueCents }) => faceValueCents)),
      totalPresentValueCents: sum(receivables.map(({ presentValueCents }) => presentValueCents)),
    },
  };
};

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
