import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getDailyUsage } from '@/lib/practice/usage';

export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson({ usage: await getDailyUsage(user) });
});
