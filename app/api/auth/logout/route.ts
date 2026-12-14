import { NextResponse } from 'next/server';
import { apiRoute, assertSameOrigin } from '@/lib/api/http';
import { clearWebSession } from '@/lib/auth/session';

export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const response = new NextResponse(null, { status: 204 });
  clearWebSession(response);
  return response;
});
