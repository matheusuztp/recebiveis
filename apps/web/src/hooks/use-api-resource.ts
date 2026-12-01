'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, errorMessage } from '@/lib/api';

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };

/**
 * Busca um recurso da API ao montar e expõe `reload` para buscar de novo.
 * No reload os dados atuais continuam na tela até a nova resposta chegar (sem piscar no polling).
 */
export const useApiResource = <T>(path: string) => {
  const [state, setState] = useState<ResourceState<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    apiFetch<T>(path).then(
      (data) => isCurrent && setState({ status: 'success', data }),
      (error: unknown) => isCurrent && setState({ status: 'error', error: errorMessage(error) }),
    );
    // Descarta a resposta de uma busca antiga que chegue depois de uma mais nova.
    return () => {
      isCurrent = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { state, reload };
};
