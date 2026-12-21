'use client';

import { useEffect } from 'react';
import { useApiFetch } from '@/lib/client/api-context';

const EVERY_MS = 60_000;

/**
 * Tells the server this signed-in tab is open and visible, once a minute: "Hozir onlayn" on the
 * dashboard counts people seen in the last 3 minutes. Hidden tabs stay silent.
 */
export function PresencePing() {
  const api = useApiFetch();
  useEffect(() => {
    let last = Date.now();
    const ping = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < EVERY_MS - 1000) return;
      last = Date.now();
      api('/api/me/ping', { method: 'POST' }).catch(() => undefined);
    };
    const timer = window.setInterval(ping, EVERY_MS);
    document.addEventListener('visibilitychange', ping);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', ping);
    };
  }, [api]);
  return null;
}
