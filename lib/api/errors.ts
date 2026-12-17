import type { ApiErrorCode } from '@/lib/shared/auth';

// The user-facing text for each code lives in messages/*.json under "errors".

export class ApiError extends Error {
  /** True when the thrower gave its own (developer-facing) text instead of the translated one. */
  readonly custom: boolean;

  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message?: string,
    readonly headers?: Record<string, string>,
  ) {
    super(message ?? code);
    this.name = 'ApiError';
    this.custom = message !== undefined;
  }
}

export const unauthorized = () => new ApiError(401, 'UNAUTHORIZED');
export const forbidden = () => new ApiError(403, 'FORBIDDEN');
export const notFound = () => new ApiError(404, 'NOT_FOUND');
