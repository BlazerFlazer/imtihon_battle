import { apiRoute } from '@/lib/api/http';
import { getCatalog } from '@/lib/practice/catalog';

/** Public catalog (no answers in it). Cached on the server and briefly at the edge. */
export const GET = apiRoute(async () => {
  const catalog = await getCatalog();
  return Response.json(
    { exams: catalog },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
  );
});
