import { clearToken, getToken } from './session';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const apiFetch = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });

  // Token expirado: limpar a sessão faz o layout da área logada redirecionar para o login.
  if (response.status === 401 && token) clearToken();
  if (!response.ok) throw new ApiError(response.status, await readErrorMessage(response));

  // shortcut: confia no formato da API sem validar em runtime; validar com Zod se a API for de terceiros.
  return response.json();
};

// A API devolve `message` como texto ou lista de textos (erros de validação).
const readErrorMessage = async (response: Response): Promise<string> => {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body;
    if (Array.isArray(message)) return message.join('\n');
    if (typeof message === 'string') return message;
  }
  return `Erro ${response.status}`;
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Erro inesperado';
