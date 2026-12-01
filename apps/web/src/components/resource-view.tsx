import type { ReactNode } from 'react';
import type { ResourceState } from '@/hooks/use-api-resource';
import { ErrorText } from './ui';

type ResourceViewProps<T> = {
  state: ResourceState<T>;
  children: (data: T) => ReactNode;
};

/** Mostra carregando / erro e só renderiza `children` quando os dados chegaram. */
export const ResourceView = <T,>({ state, children }: ResourceViewProps<T>) => {
  switch (state.status) {
    case 'loading':
      return <p className="text-sm text-zinc-500">Carregando…</p>;
    case 'error':
      return <ErrorText>{state.error}</ErrorText>;
    case 'success':
      return children(state.data);
  }
};
