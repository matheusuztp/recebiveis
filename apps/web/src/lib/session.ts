// shortcut: token no localStorage (simples para o MVP); em produção, cookie httpOnly emitido pela API.
const TOKEN_KEY = 'recebiveis.token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const saveToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  // O evento "storage" só dispara sozinho em outras abas; aqui avisamos a aba atual também.
  window.dispatchEvent(new StorageEvent('storage', { key: TOKEN_KEY }));
};

/** Para `useSyncExternalStore`: avisa quando o token muda (nesta ou em outra aba). */
export const subscribeToToken = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};
