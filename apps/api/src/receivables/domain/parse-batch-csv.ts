import { parse } from 'csv-parse/sync';
import { isValidCpfOrCnpj, onlyDigits } from '../../shared/tax-id.js';
import { daysBetween, parseDueDate } from './dates.js';
import { parseBrlToCents } from './money.js';

export const CSV_COLUMNS = ['numero_documento', 'cpf_cnpj_sacado', 'valor', 'vencimento'] as const;

const MAX_DAYS_TO_DUE = 365;

export type ReceivableRow = {
  line: number;
  documentNumber: string;
  payerTaxId: string;
  faceValueCents: number;
  dueDate: string;
};

export type RowError = {
  line: number;
  field: string;
  message: string;
};

export type ParsedBatch = {
  rows: ReceivableRow[];
  errors: RowError[];
};

type CsvRecord = { record: Record<string, string>; info: { lines: number } };

/**
 * Lê o CSV (separador ";", primeira linha = cabeçalho) e valida linha a linha.
 * Linhas válidas e erros voltam separados: um erro numa linha não derruba o lote inteiro.
 */
export const parseBatchCsv = (content: string, referenceDate: string): ParsedBatch => {
  let records: CsvRecord[];
  try {
    records = parse<CsvRecord>(content, {
      delimiter: ';',
      columns: (header: string[]) => header.map((name) => name.trim().toLowerCase()),
      bom: true,
      trim: true,
      skip_empty_lines: true,
      info: true,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Arquivo CSV inválido';
    return { rows: [], errors: [{ line: 1, field: 'arquivo', message }] };
  }

  const firstRecord = records[0]?.record;
  const missing = firstRecord ? CSV_COLUMNS.filter((column) => !(column in firstRecord)) : [];
  if (!firstRecord || missing.length > 0) {
    const message = firstRecord
      ? `Colunas obrigatórias ausentes: ${missing.join(', ')}`
      : 'Arquivo sem linhas de recebíveis';
    return { rows: [], errors: [{ line: 1, field: 'cabecalho', message }] };
  }

  const rows: ReceivableRow[] = [];
  const errors: RowError[] = [];
  const seenDocuments = new Set<string>();

  for (const { record, info } of records) {
    const result = validateRow(record, info.lines, referenceDate);
    if (!result.ok) {
      errors.push(...result.errors);
      continue;
    }
    if (seenDocuments.has(result.row.documentNumber)) {
      errors.push({
        line: info.lines,
        field: 'numero_documento',
        message: 'Documento repetido no arquivo',
      });
      continue;
    }
    seenDocuments.add(result.row.documentNumber);
    rows.push(result.row);
  }

  return { rows, errors };
};

type RowResult = { ok: true; row: ReceivableRow } | { ok: false; errors: RowError[] };

const validateRow = (
  record: Record<string, string>,
  line: number,
  referenceDate: string,
): RowResult => {
  const errors: RowError[] = [];
  const fail = (field: string, message: string) => errors.push({ line, field, message });

  const documentNumber = record.numero_documento ?? '';
  if (documentNumber.length === 0 || documentNumber.length > 60) {
    fail('numero_documento', 'Informe o número do documento (até 60 caracteres)');
  }

  const payerTaxId = onlyDigits(record.cpf_cnpj_sacado ?? '');
  if (!isValidCpfOrCnpj(payerTaxId)) fail('cpf_cnpj_sacado', 'CPF/CNPJ do sacado inválido');

  const faceValueCents = parseBrlToCents(record.valor ?? '');
  if (faceValueCents === undefined || faceValueCents <= 0) {
    fail('valor', 'Valor inválido (ex.: 1.234,56)');
  }

  const dueDate = parseDueDate(record.vencimento ?? '');
  if (!dueDate) {
    fail('vencimento', 'Data inválida (ex.: 31/12/2026)');
  } else {
    const days = daysBetween(referenceDate, dueDate);
    if (days <= 0) fail('vencimento', 'O vencimento precisa ser uma data futura');
    if (days > MAX_DAYS_TO_DUE) fail('vencimento', `Vencimento acima de ${MAX_DAYS_TO_DUE} dias`);
  }

  if (errors.length > 0 || faceValueCents === undefined || !dueDate) {
    return { ok: false, errors };
  }
  return { ok: true, row: { line, documentNumber, payerTaxId, faceValueCents, dueDate } };
};
