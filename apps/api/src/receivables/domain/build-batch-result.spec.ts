import { buildBatchResult } from './build-batch-result.js';
import type { ReceivableRow } from './parse-batch-csv.js';

const row = (line: number, documentNumber: string, faceValueCents: number): ReceivableRow => ({
  line,
  documentNumber,
  payerTaxId: '11222333000181',
  faceValueCents,
  dueDate: '2026-12-31',
});

const base = { referenceDate: '2026-12-01', monthlyRate: 0.02 };

describe('buildBatchResult', () => {
  it('prices every valid row and sums the totals', () => {
    const result = buildBatchResult({
      ...base,
      parsed: { rows: [row(2, 'A', 102_000), row(3, 'B', 51_000)], errors: [] },
      alreadySubmitted: new Set(),
    });

    expect(result.receivables.map(({ presentValueCents }) => presentValueCents)).toEqual([
      100_000, 50_000,
    ]);
    expect(result.totals).toEqual({
      validRows: 2,
      invalidRows: 0,
      totalFaceValueCents: 153_000,
      totalPresentValueCents: 150_000,
    });
  });

  it('rejects documents already sent in a previous batch', () => {
    const result = buildBatchResult({
      ...base,
      parsed: { rows: [row(2, 'A', 1_000), row(3, 'B', 1_000)], errors: [] },
      alreadySubmitted: new Set(['A']),
    });

    expect(result.receivables.map(({ documentNumber }) => documentNumber)).toEqual(['B']);
    expect(result.errors).toEqual([
      { line: 2, field: 'numero_documento', message: 'Documento já enviado em outro lote' },
    ]);
  });

  it('counts a row with several errors once and sorts errors by line', () => {
    const result = buildBatchResult({
      ...base,
      parsed: {
        rows: [row(2, 'A', 1_000)],
        errors: [
          { line: 5, field: 'valor', message: 'x' },
          { line: 3, field: 'valor', message: 'x' },
          { line: 3, field: 'vencimento', message: 'x' },
        ],
      },
      alreadySubmitted: new Set(['A']),
    });

    expect(result.errors.map(({ line }) => line)).toEqual([2, 3, 3, 5]);
    expect(result.totals.invalidRows).toBe(3);
    expect(result.totals.validRows).toBe(0);
  });
});
