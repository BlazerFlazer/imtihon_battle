'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslations } from 'next-intl';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import type { SessionUser } from '@/lib/shared/auth';

interface ExchangeResponse {
  token: string;
  expiresAt: string;
  user: SessionUser;
  startParam: string | null;
}

export type TmaSessionStatus =
  | { state: 'loading' }
  | { state: 'outside-telegram' }
  | { state: 'error'; message: string }
  | { state: 'ready'; user: SessionUser; startParam: string | null };

interface TmaSessionValue {
  status: TmaSessionStatus;
  /** apiFetch with the Mini App bearer token; re-authenticates once if the token has expired. */
  tmaFetch: <T>(path: string, init?: RequestInit) => Promise<T>;
  retry: () => void;
}

const TmaSessionContext = createContext<TmaSessionValue | null>(null);

async function readInitData(): Promise<string | null> {
  try {
    const { retrieveRawInitData } = await import('@telegram-apps/sdk-react');
    return retrieveRawInitData() || null;
  } catch (error) {
    // Not launched by Telegram (no launch parameters in the URL or session storage).
    if (process.env.NODE_ENV === 'development') console.warn('[tma] no launch parameters', error);
    return null;
  }
}

export function TmaSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<TmaSessionStatus>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const te = useTranslations('errors');
  // Plain strings, so the effects below re-run only when the language itself changes.
  const loginFailed = te('LOGIN_FAILED');
  const signInFirst = te('UNAUTHORIZED');
  const initDataRef = useRef<string | null>(null);
  // Kept in memory only: never in localStorage, so it dies with the Mini App.
  const tokenRef = useRef<{ token: string; expiresAt: number } | null>(null);

  const exchange = useCallback(async (initData: string) => {
    const result = await apiFetch<ExchangeResponse>('/api/auth/telegram/webapp', {
      method: 'POST',
      body: JSON.stringify({ initData, cookie: true }),
    });
    tokenRef.current = { token: result.token, expiresAt: Date.parse(result.expiresAt) };
    return result;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus({ state: 'loading' });
    void (async () => {
      const initData = await readInitData();
      if (cancelled) return;
      if (!initData) {
        setStatus({ state: 'outside-telegram' });
        return;
      }
      initDataRef.current = initData;
      try {
        const result = await exchange(initData);
        if (!cancelled)
          setStatus({ state: 'ready', user: result.user, startParam: result.startParam });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof ApiRequestError ? error.message : loginFailed;
        setStatus({ state: 'error', message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt, exchange, loginFailed]);

  const tmaFetch = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const initData = initDataRef.current;
      const ensureToken = async () => {
        const current = tokenRef.current;
        if (current && current.expiresAt - Date.now() > 30_000) return current.token;
        if (!initData) throw new ApiRequestError(401, 'UNAUTHORIZED', signInFirst);
        await exchange(initData);
        return tokenRef.current!.token;
      };
      const send = async (token: string) =>
        apiFetch<T>(path, {
          ...init,
          headers: { ...init.headers, Authorization: `Bearer ${token}` },
        });

      try {
        return await send(await ensureToken());
      } catch (error) {
        if (!(error instanceof ApiRequestError) || error.status !== 401 || !initData) throw error;
        tokenRef.current = null;
        return send(await ensureToken());
      }
    },
    [exchange, signInFirst],
  );

  const value = useMemo<TmaSessionValue>(
    () => ({ status, tmaFetch, retry: () => setAttempt((n) => n + 1) }),
    [status, tmaFetch],
  );

  return <TmaSessionContext.Provider value={value}>{children}</TmaSessionContext.Provider>;
}

export function useTmaSession(): TmaSessionValue {
  const value = useContext(TmaSessionContext);
  if (!value) throw new Error('useTmaSession must be used inside <TmaSessionProvider>');
  return value;
}
