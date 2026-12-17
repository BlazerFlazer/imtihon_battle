import type { ApiErrorBody, ApiErrorCode } from '@/lib/shared/auth';
import { asClientLocale, type Locale } from '@/lib/shared/constants';

// Shown before the server can answer at all; everything else arrives translated from the API.
const offline: Record<Locale, { network: string; internal: string }> = {
  uz: {
    network: 'Internet aloqasini tekshiring va qayta urinib koʻring.',
    internal: 'Kutilmagan xatolik. Qayta urinib koʻring.',
  },
  ru: {
    network: 'Проверьте подключение к интернету и попробуйте снова.',
    internal: 'Непредвиденная ошибка. Попробуйте ещё раз.',
  },
  en: {
    network: 'Check your internet connection and try again.',
    internal: 'Something went wrong. Try again.',
  },
};

/** The page language, from <html lang> (set from the address). */
function pageLocale(): Locale {
  return asClientLocale(typeof document === 'undefined' ? null : document.documentElement.lang);
}

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'NETWORK',
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as ApiErrorBody).error?.message === 'string'
  );
}

/** JSON fetch against our own API; failures surface as ApiRequestError with a user-facing message. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  const locale = pageLocale();
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        'X-Locale': locale,
        // FormData sets its own multipart boundary.
        ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError(0, 'NETWORK', offline[locale].network);
  }

  if (response.status === 204) return undefined as T;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (isApiErrorBody(body))
      throw new ApiRequestError(response.status, body.error.code, body.error.message);
    throw new ApiRequestError(response.status, 'INTERNAL', offline[locale].internal);
  }
  return body as T;
}
