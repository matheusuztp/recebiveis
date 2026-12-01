'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ResourceView } from '@/components/resource-view';
import { Button, Card, ErrorText, Field } from '@/components/ui';
import { useApiResource } from '@/hooks/use-api-resource';
import { apiFetch, errorMessage } from '@/lib/api';
import { formatTaxId } from '@/lib/format';
import type { Assignor } from '@/lib/types';

export default function AssignorsPage() {
  const { state, reload } = useApiResource<Assignor[]>('/assignors');

  return (
    <>
      <h1 className="text-2xl font-semibold">Cedentes</h1>
      <NewAssignorForm onCreated={reload} />
      <Card>
        <ResourceView state={state}>
          {(assignors) =>
            assignors.length === 0 ? (
              <p className="text-sm text-zinc-500">Nenhum cedente cadastrado ainda.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {assignors.map((assignor) => (
                  <li key={assignor.id}>
                    <Link
                      href={`/assignors/${assignor.id}`}
                      className="flex justify-between py-3 hover:text-zinc-600"
                    >
                      <span className="font-medium">{assignor.name}</span>
                      <span className="text-sm tabular-nums text-zinc-500">
                        {formatTaxId(assignor.cnpj)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          }
        </ResourceView>
      </Card>
    </>
  );
}

const NewAssignorForm = ({ onCreated }: { onCreated: () => void }) => {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/assignors', {
        method: 'POST',
        body: JSON.stringify({ name: form.get('name'), cnpj: form.get('cnpj') }),
      });
      formElement.reset();
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <Field label="Razão social" id="name" name="name" required className="sm:w-72" />
        <Field label="CNPJ" id="cnpj" name="cnpj" required placeholder="00.000.000/0000-00" />
        <Button type="submit" disabled={submitting}>
          Cadastrar
        </Button>
      </form>
      <div className="mt-3">
        <ErrorText>{error}</ErrorText>
      </div>
    </Card>
  );
};
