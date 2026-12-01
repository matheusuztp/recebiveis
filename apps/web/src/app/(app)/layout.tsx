'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useSyncExternalStore } from 'react';
import { clearToken, getToken, subscribeToToken } from '@/lib/session';

// No servidor o token é desconhecido (undefined); só no navegador vira string ou null.
const getServerToken = () => undefined;

// Área logada: sem token, manda para o login antes de renderizar qualquer página.
export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribeToToken, getToken, getServerToken);

  useEffect(() => {
    if (token === null) router.replace('/login');
  }, [token, router]);

  if (!token) return null;

  return (
    <>
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <Link href="/assignors" className="font-semibold">
            Recebíveis
          </Link>
          <button
            type="button"
            onClick={clearToken}
            className="text-sm text-zinc-600 hover:text-zinc-900"
          >
            Sair
          </button>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">{children}</main>
    </>
  );
}
