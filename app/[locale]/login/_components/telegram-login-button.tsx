'use client';

import { useRouter } from '@/i18n/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import type { SessionUser } from '@/lib/shared/auth';

type WidgetUser = Record<string, string | number>;

declare global {
  interface Window {
    onTelegramAuth?: (user: WidgetUser) => void;
  }
}

const WIDGET_SRC = 'https://telegram.org/js/telegram-widget.js?22';

/**
 * Telegram Login Widget. The widget hands us a signed object; we post it as-is and the server
 * checks the signature before creating a session.
 */
export function TelegramLoginButton({ botUsername, next }: { botUsername: string; next: string }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const t = useTranslations('login');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    window.onTelegramAuth = (user) => {
      setSubmitting(true);
      apiFetch<{ user: SessionUser }>('/api/auth/telegram/widget', {
        method: 'POST',
        body: JSON.stringify({ user }),
      })
        .then(({ user: signedIn }) => {
          toast.success(t('welcome', { name: signedIn.firstName }));
          router.replace(next);
          router.refresh();
        })
        .catch((error: unknown) => {
          toast.error(error instanceof ApiRequestError ? error.message : t('failed'));
          setSubmitting(false);
        });
    };

    const script = document.createElement('script');
    script.src = WIDGET_SRC;
    script.async = true;
    script.dataset.telegramLogin = botUsername;
    script.dataset.size = 'large';
    script.dataset.radius = '16';
    script.dataset.requestAccess = 'write';
    script.dataset.onauth = 'onTelegramAuth(user)';
    script.onerror = () => toast.error(t('widgetFailed'));

    // The script swaps itself for an iframe; show a skeleton until that iframe has loaded.
    const observer = new MutationObserver(() => {
      const iframe = container.querySelector('iframe');
      if (iframe) {
        // The widget leaves its iframe unnamed; screen readers need a title for it.
        iframe.title = t('widgetTitle');
        iframe.addEventListener('load', () => setReady(true), { once: true });
        observer.disconnect();
      }
    });
    observer.observe(container, { childList: true });
    container.appendChild(script);

    return () => {
      observer.disconnect();
      container.replaceChildren();
      delete window.onTelegramAuth;
    };
  }, [botUsername, next, router, t]);

  return (
    <div
      className="relative flex min-h-12 items-center justify-center"
      aria-busy={!ready || submitting}
    >
      {!ready ? <Skeleton className="absolute h-10 w-60 rounded-button" /> : null}
      <div
        ref={containerRef}
        className={ready && !submitting ? 'opacity-100' : 'pointer-events-none opacity-0'}
      />
      {submitting ? (
        <p role="status" className="absolute text-sm font-semibold text-muted-foreground">
          {t('checking')}
        </p>
      ) : null}
    </div>
  );
}
