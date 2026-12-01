'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { Button, Card, ErrorText, Field } from '@/components/ui';
import { apiFetch, errorMessage } from '@/lib/api';
import { saveToken } from '@/lib/session';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('login');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSubmitting(true);
    setError('');
    try {
      const { accessToken } = await apiFetch<{ accessToken: string }>(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      saveToken(accessToken);
      formElement.reset();
      router.replace('/assignors');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">{isLogin ? 'Entrar' : 'Criar conta'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field
            label="E-mail"
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
          <Field
            label="Senha"
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={submitting}>
            {isLogin ? 'Entrar' : 'Criar conta'}
          </Button>
        </form>
      </Card>
      <button
        type="button"
        onClick={() => setMode(isLogin ? 'register' : 'login')}
        className="text-sm text-zinc-600 underline"
      >
        {isLogin ? 'Não tem conta? Criar conta' : 'Já tem conta? Entrar'}
      </button>
    </main>
  );
}
