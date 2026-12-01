'use client';

import { useEffect } from 'react';

/** Chama `callback` a cada `intervalMs` enquanto `active` for verdadeiro. */
export const usePolling = (callback: () => void, intervalMs: number, active: boolean) => {
  useEffect(() => {
    if (!active) return;
    const id = setInterval(callback, intervalMs);
    return () => clearInterval(id);
  }, [callback, intervalMs, active]);
};
