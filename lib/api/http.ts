import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import type { z } from 'zod';
import type { ApiErrorBody } from '@/lib/shared/auth';
import { ApiError } from './errors';

const MAX_JSON_BYTES = 16 * 1024;

export function errorResponse(error: ApiError): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    { error: { code: error.code, message: error.message } },
    { status: error.status, headers: { 'Cache-Control': 'no-store', ...error.headers } },
  );
}

type Handler<Ctx> = (request: NextRequest, context: Ctx) => Promise<Response>;

/** Wraps a route handler: typed API errors become JSON, anything unexpected becomes a logged 500. */
export function apiRoute<Ctx>(handler: Handler<Ctx>): Handler<Ctx> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ApiError) return errorResponse(error);
      console.error(`[api] ${request.method} ${request.nextUrl.pathname}`, error);
      return errorResponse(new ApiError(500, 'INTERNAL'));
    }
  };
}

export async function readJson<Schema extends z.ZodType>(
  request: NextRequest,
  schema: Schema,
): Promise<z.output<Schema>> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw new ApiError(415, 'BAD_REQUEST', 'Content-Type must be application/json');
  }
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES)
    throw new ApiError(413, 'BAD_REQUEST', 'Request body is too large');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ApiError(400, 'BAD_REQUEST');
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new ApiError(400, 'BAD_REQUEST');
  return parsed.data;
}

/**
 * CSRF guard for cookie-authenticated mutations: browsers always send Origin on cross-site POSTs,
 * so a foreign Origin is refused. Bearer-token (Mini App) requests are not exposed to CSRF.
 */
export function assertSameOrigin(request: NextRequest): void {
  const origin = request.headers.get('origin');
  if (!origin) return;
  const allowed = new Set([request.nextUrl.origin]);
  if (process.env.NEXT_PUBLIC_APP_URL) allowed.add(new URL(process.env.NEXT_PUBLIC_APP_URL).origin);
  if (!allowed.has(origin)) throw new ApiError(403, 'FORBIDDEN');
}

/** Client IP as seen by Vercel's edge (first X-Forwarded-For hop). */
export function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'unknown';
}

export function noStoreJson<T>(body: T, init?: ResponseInit): NextResponse<T> {
  const response = NextResponse.json(body, init);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
