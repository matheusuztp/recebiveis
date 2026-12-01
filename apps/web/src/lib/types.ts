// Formato das respostas da API (apps/api).

export type Assignor = {
  id: string;
  name: string;
  cnpj: string;
  createdAt: string;
};

export type BatchStatus = 'pending' | 'processing' | 'done' | 'failed';

export type Batch = {
  id: string;
  assignorId: string;
  fileName: string;
  status: BatchStatus;
  validRows: number;
  invalidRows: number;
  totalFaceValueCents: number;
  totalPresentValueCents: number;
  failureReason: string | null;
  createdAt: string;
  processedAt: string | null;
};

export type Receivable = {
  id: string;
  line: number;
  documentNumber: string;
  payerTaxId: string;
  faceValueCents: number;
  presentValueCents: number;
  discountCents: number;
  dueDate: string;
  days: number;
};

export type BatchRowError = {
  id: string;
  line: number;
  field: string;
  message: string;
};

export type BatchDetail = {
  batch: Batch;
  receivables: Receivable[];
  errors: BatchRowError[];
};
