import type { ApiErrorBody, ApiErrorCode } from '@/lib/shared/auth';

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
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        // FormData sets its own multipart boundary.
        ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError(
      0,
      'NETWORK',
      'Internet aloqasini tekshiring va qayta urinib koʻring.',
    );
  }

  if (response.status === 204) return undefined as T;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (isApiErrorBody(body))
      throw new ApiRequestError(response.status, body.error.code, body.error.message);
    throw new ApiRequestError(
      response.status,
      'INTERNAL',
      'Kutilmagan xatolik. Qayta urinib koʻring.',
    );
  }
  return body as T;
}
