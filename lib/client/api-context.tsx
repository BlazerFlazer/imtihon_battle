'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { apiFetch } from './api';

type ApiFetch = <T>(path: string, init?: RequestInit) => Promise<T>;

const ApiFetchContext = createContext<ApiFetch>(apiFetch);

/**
 * Lets shared screens call the API without knowing the client: the website uses the session
 * cookie (default), the Mini App provides a fetch that adds its bearer token.
 */
export function ApiFetchProvider({ value, children }: { value: ApiFetch; children: ReactNode }) {
  return <ApiFetchContext.Provider value={value}>{children}</ApiFetchContext.Provider>;
}

export function useApiFetch(): ApiFetch {
  return useContext(ApiFetchContext);
}
