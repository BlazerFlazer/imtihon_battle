import { NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteAccount } from '@/lib/account/delete';
import { apiRoute, assertSameOrigin, readJson } from '@/lib/api/http';
import { clearWebSession, requireUser } from '@/lib/auth/session';

const bodySchema = z.object({ confirm: z.literal(true) });

/** Deletes the signed-in account and signs this browser out. */
export const DELETE = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await readJson(request, bodySchema);
  await deleteAccount(user);
  const response = new NextResponse(null, { status: 204 });
  clearWebSession(response);
  return response;
});
