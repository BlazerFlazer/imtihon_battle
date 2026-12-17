'use client';

import { useRouter } from '@/i18n/navigation';
import { useEffect } from 'react';

/** Re-renders the page every 20 s while the tab is visible, so a decision shows up without a reload. */
export function StatusPoller() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}
