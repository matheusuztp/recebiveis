import { parseBatchCsv } from './parse-batch-csv.js';

const TODAY = '2026-12-01';
const BOM = '\uFEFF';
const HEADER = 'numero_documento;cpf_cnpj_sacado;valor;vencimento';

const csv = (...lines: string[]) => [HEADER, ...lines].join('\n');

describe('parseBatchCsv', () => {
  it('parses valid rows with their line numbers', () => {
    const result = parseBatchCsv(
      csv('DUP-1;11.222.333/0001-81;1.500,00;31/12/2026', 'DUP-2;529.982.247-25;250,50;2027-01-15'),
      TODAY,
    );

    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      {
        line: 2,
        documentNumber: 'DUP-1',
        payerTaxId: '11222333000181',
        faceValueCents: 150_000,
        dueDate: '2026-12-31',
      },
      {
        line: 3,
        documentNumber: 'DUP-2',
        payerTaxId: '52998224725',
        faceValueCents: 25_050,
        dueDate: '2027-01-15',
      },
    ]);
  });

  it('reports every invalid field of a row and keeps the valid rows', () => {
    const result = parseBatchCsv(
      csv('DUP-1;11222333000181;100,00;31/12/2026', ';123;abc;31/02/2026'),
      TODAY,
    );

    expect(result.rows).toHaveLength(1);
    expect(result.errors.map(({ line, field }) => ({ line, field }))).toEqual([
      { line: 3, field: 'numero_documento' },
      { line: 3, field: 'cpf_cnpj_sacado' },
      { line: 3, field: 'valor' },
      { line: 3, field: 'vencimento' },
    ]);
  });

  it('rejects past and too distant due dates', () => {
    const result = parseBatchCsv(
      csv('A;11222333000181;10,00;30/11/2026', 'B;11222333000181;10,00;01/06/2028'),
      TODAY,
    );

    expect(result.rows).toEqual([]);
    expect(result.errors.map(({ line }) => line)).toEqual([2, 3]);
  });

  it('flags a document repeated in the same file', () => {
    const result = parseBatchCsv(
      csv('DUP-1;11222333000181;10,00;31/12/2026', 'DUP-1;11222333000181;20,00;31/12/2026'),
      TODAY,
    );

    expect(result.rows).toHaveLength(1);
    expect(result.errors).toEqual([
      { line: 3, field: 'numero_documento', message: 'Documento repetido no arquivo' },
    ]);
  });

  it('skips blank lines without shifting line numbers', () => {
    const result = parseBatchCsv(
      csv('A;11222333000181;10,00;31/12/2026', '', 'B;11222333000181;oops;31/12/2026'),
      TODAY,
    );

    expect(result.errors.map(({ line }) => line)).toEqual([4]);
  });

  it('accepts a header with different case and a UTF-8 BOM', () => {
    const content =
      BOM + 'NUMERO_DOCUMENTO;CPF_CNPJ_SACADO;Valor;Vencimento\nA;11222333000181;10,00;31/12/2026';

    expect(parseBatchCsv(content, TODAY).rows).toHaveLength(1);
  });

  it('reports missing columns once', () => {
    const result = parseBatchCsv('documento;valor\nA;10,00', TODAY);

    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      {
        line: 1,
        field: 'cabecalho',
        message: 'Colunas obrigatórias ausentes: numero_documento, cpf_cnpj_sacado, vencimento',
      },
    ]);
  });

  it('reports an empty file', () => {
    expect(parseBatchCsv(HEADER, TODAY).errors[0]?.field).toBe('cabecalho');
  });
});
