import type { BatchStatus } from '@/lib/types';

const STATUS: Record<BatchStatus, { label: string; className: string }> = {
  pending: { label: 'Na fila', className: 'bg-zinc-100 text-zinc-700' },
  processing: { label: 'Processando', className: 'bg-amber-100 text-amber-800' },
  done: { label: 'Concluído', className: 'bg-emerald-100 text-emerald-800' },
  failed: { label: 'Falhou', className: 'bg-red-100 text-red-800' },
};

export const StatusBadge = ({ status }: { status: BatchStatus }) => {
  const { label, className } = STATUS[status];
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>
  );
};

export const isInProgress = (status: BatchStatus) =>
  status === 'pending' || status === 'processing';
