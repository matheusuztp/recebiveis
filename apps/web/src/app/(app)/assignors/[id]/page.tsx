'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { ResourceView } from '@/components/resource-view';
import { isInProgress, StatusBadge } from '@/components/status-badge';
import { Button, Card, ErrorText } from '@/components/ui';
import { useApiResource } from '@/hooks/use-api-resource';
import { usePolling } from '@/hooks/use-polling';
import { apiFetch, errorMessage } from '@/lib/api';
import { formatCents, formatDateTime, formatTaxId } from '@/lib/format';
import type { Assignor, Batch } from '@/lib/types';

export default function AssignorPage() {
  const { id } = useParams<{ id: string }>();
  const assignor = useApiResource<Assignor>(`/assignors/${id}`);
  const batches = useApiResource<Batch[]>(`/assignors/${id}/batches`);

  const hasBatchInProgress =
    batches.state.status === 'success' &&
    batches.state.data.some(({ status }) => isInProgress(status));
  usePolling(batches.reload, 1500, hasBatchInProgress);

  return (
    <>
      <ResourceView state={assignor.state}>
        {({ name, cnpj }) => (
          <div>
            <h1 className="text-2xl font-semibold">{name}</h1>
            <p className="text-sm tabular-nums text-zinc-500">{formatTaxId(cnpj)}</p>
          </div>
        )}
      </ResourceView>

      <UploadForm assignorId={id} onUploaded={batches.reload} />

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Lotes</h2>
        <ResourceView state={batches.state}>
          {(list) =>
            list.length === 0 ? (
              <p className="text-sm text-zinc-500">Nenhum lote enviado ainda.</p>
            ) : (
              <BatchTable batches={list} />
            )
          }
        </ResourceView>
      </Card>
    </>
  );
}

const UploadForm = ({ assignorId, onUploaded }: { assignorId: string; onUploaded: () => void }) => {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSubmitting(true);
    setError('');
    try {
      await apiFetch(`/assignors/${assignorId}/batches`, {
        method: 'POST',
        body: new FormData(formElement),
      });
      formElement.reset();
      onUploaded();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <h2 className="mb-1 text-lg font-semibold">Enviar lote</h2>
      <p className="mb-4 text-sm text-zinc-500">
        CSV separado por &quot;;&quot; com as colunas numero_documento, cpf_cnpj_sacado, valor e
        vencimento.{' '}
        <a href="/exemplo-lote.csv" download className="underline">
          Baixar exemplo
        </a>
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          aria-label="Arquivo CSV"
          className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-2"
        />
        <Button type="submit" disabled={submitting}>
          Enviar
        </Button>
      </form>
      <div className="mt-3">
        <ErrorText>{error}</ErrorText>
      </div>
    </Card>
  );
};

const BatchTable = ({ batches }: { batches: Batch[] }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="text-zinc-500">
        <tr>
          <th className="py-2 font-medium">Arquivo</th>
          <th className="py-2 font-medium">Enviado em</th>
          <th className="py-2 font-medium">Status</th>
          <th className="py-2 text-right font-medium">Válidos / erros</th>
          <th className="py-2 text-right font-medium">Valor presente</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-100">
        {batches.map((batch) => (
          <tr key={batch.id}>
            <td className="py-2">
              <Link href={`/batches/${batch.id}`} className="font-medium underline">
                {batch.fileName}
              </Link>
            </td>
            <td className="py-2 tabular-nums">{formatDateTime(batch.createdAt)}</td>
            <td className="py-2">
              <StatusBadge status={batch.status} />
            </td>
            <td className="py-2 text-right tabular-nums">
              {batch.validRows} / {batch.invalidRows}
            </td>
            <td className="py-2 text-right tabular-nums">
              {formatCents(batch.totalPresentValueCents)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
