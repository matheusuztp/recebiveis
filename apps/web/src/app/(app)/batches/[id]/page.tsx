'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ResourceView } from '@/components/resource-view';
import { isInProgress, StatusBadge } from '@/components/status-badge';
import { Card } from '@/components/ui';
import { useApiResource } from '@/hooks/use-api-resource';
import { usePolling } from '@/hooks/use-polling';
import { formatCents, formatIsoDate, formatTaxId } from '@/lib/format';
import type { Batch, BatchDetail, BatchRowError, Receivable } from '@/lib/types';

export default function BatchPage() {
  const { id } = useParams<{ id: string }>();
  const { state, reload } = useApiResource<BatchDetail>(`/batches/${id}`);

  const inProgress = state.status === 'success' && isInProgress(state.data.batch.status);
  usePolling(reload, 1500, inProgress);

  return (
    <ResourceView state={state}>
      {({ batch, receivables, errors }) => (
        <>
          <BatchSummary batch={batch} />
          {batch.failureReason && (
            <Card className="border-red-200 text-sm text-red-800">{batch.failureReason}</Card>
          )}
          {errors.length > 0 && <ErrorsTable errors={errors} />}
          {receivables.length > 0 && <ReceivablesTable receivables={receivables} />}
        </>
      )}
    </ResourceView>
  );
}

const BatchSummary = ({ batch }: { batch: Batch }) => {
  const discount = batch.totalFaceValueCents - batch.totalPresentValueCents;
  return (
    <div className="flex flex-col gap-4">
      <Link href={`/assignors/${batch.assignorId}`} className="text-sm text-zinc-600 underline">
        ← Voltar ao cedente
      </Link>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">{batch.fileName}</h1>
        <StatusBadge status={batch.status} />
      </div>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Recebíveis válidos" value={String(batch.validRows)} />
        <Stat label="Linhas com erro" value={String(batch.invalidRows)} />
        <Stat label="Valor de face" value={formatCents(batch.totalFaceValueCents)} />
        <Stat
          label="Valor presente"
          value={formatCents(batch.totalPresentValueCents)}
          hint={`Deságio de ${formatCents(discount)}`}
        />
      </dl>
    </div>
  );
};

const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-lg border border-zinc-200 bg-white p-4">
    <dt className="text-xs text-zinc-500">{label}</dt>
    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    {hint && <dd className="text-xs tabular-nums text-zinc-500">{hint}</dd>}
  </div>
);

const ErrorsTable = ({ errors }: { errors: BatchRowError[] }) => (
  <Card>
    <h2 className="mb-4 text-lg font-semibold">Erros por linha</h2>
    <table className="w-full text-left text-sm">
      <thead className="text-zinc-500">
        <tr>
          <th className="py-2 font-medium">Linha</th>
          <th className="py-2 font-medium">Campo</th>
          <th className="py-2 font-medium">Problema</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-100">
        {errors.map((error) => (
          <tr key={error.id}>
            <td className="py-2 tabular-nums">{error.line}</td>
            <td className="py-2 font-mono text-xs">{error.field}</td>
            <td className="py-2 text-red-700">{error.message}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </Card>
);

const ReceivablesTable = ({ receivables }: { receivables: Receivable[] }) => (
  <Card>
    <h2 className="mb-4 text-lg font-semibold">Recebíveis aceitos</h2>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-zinc-500">
          <tr>
            <th className="py-2 font-medium">Linha</th>
            <th className="py-2 font-medium">Documento</th>
            <th className="py-2 font-medium">Sacado</th>
            <th className="py-2 font-medium">Vencimento</th>
            <th className="py-2 text-right font-medium">Valor de face</th>
            <th className="py-2 text-right font-medium">Deságio</th>
            <th className="py-2 text-right font-medium">Valor presente</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 tabular-nums">
          {receivables.map((receivable) => (
            <tr key={receivable.id}>
              <td className="py-2">{receivable.line}</td>
              <td className="py-2">{receivable.documentNumber}</td>
              <td className="py-2">{formatTaxId(receivable.payerTaxId)}</td>
              <td className="py-2">
                {formatIsoDate(receivable.dueDate)}{' '}
                <span className="text-zinc-500">({receivable.days} dias)</span>
              </td>
              <td className="py-2 text-right">{formatCents(receivable.faceValueCents)}</td>
              <td className="py-2 text-right">{formatCents(receivable.discountCents)}</td>
              <td className="py-2 text-right font-medium">
                {formatCents(receivable.presentValueCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);
