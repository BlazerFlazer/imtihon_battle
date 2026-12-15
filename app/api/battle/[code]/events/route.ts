import { notFound } from '@/lib/api/errors';
import { apiRoute } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { devPresenceEnter, devSubscribe } from '@/lib/battle/dev-bus';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { battleRealtimeConfig } from '@/lib/battle/realtime';

export const dynamic = 'force-dynamic';

/** Development transport: Server-Sent Events from the dev server's in-memory bus. */
export const GET = apiRoute<BattleRouteContext>(async (request, context) => {
  if (battleRealtimeConfig().mode !== 'sse') throw notFound();
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  const battle = await db.battle.findUnique({ where: { code }, select: { id: true } });
  if (!battle) throw notFound();

  const encoder = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };
      const unsubscribe = devSubscribe(code, (event) => send(`data: ${JSON.stringify(event)}\n\n`));
      const leave = devPresenceEnter(code, user.id);
      const heartbeat = setInterval(() => send(': ping\n\n'), 15_000);
      send(': connected\n\n');
      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
        leave();
        cleanup = () => {};
      };
      request.signal.addEventListener('abort', () => {
        cleanup();
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      cleanup();
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
});
