import { Send, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirectTo } from '@/lib/i18n/server';
import { BrandMark } from '@/components/brand';
import { ClientMessages } from '@/components/client-messages';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { isDevLoginEnabled } from '@/lib/env.server';
import { safeNextPath } from '@/lib/shared/auth';
import { DevLogin, type DevLoginUser } from './_components/dev-login';
import { BotCodeLogin } from './_components/bot-code-login';
import { TelegramLoginButton } from './_components/telegram-login-button';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('login');
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

const DEMO_TELEGRAM_ID_FROM = 900_000_000_001n;

async function loadDevUsers(): Promise<DevLoginUser[]> {
  const users = await db.user.findMany({
    where: { OR: [{ role: 'ADMIN' }, { telegramId: { gte: DEMO_TELEGRAM_ID_FROM } }] },
    orderBy: [{ role: 'asc' }, { rankedXp: 'desc' }],
    take: 6,
  });
  return users.map((user) => ({
    telegramId: user.telegramId.toString(),
    name: [user.firstName, user.lastName].filter(Boolean).join(' '),
    photoUrl: user.photoUrl,
    role: user.role,
    isPro: isProActive(user),
    level: user.level,
  }));
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(typeof next === 'string' ? next : null);
  if (await getCurrentUser()) return redirectTo(nextPath);

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() || null;
  const shortName = process.env.NEXT_PUBLIC_TELEGRAM_MINIAPP_SHORT_NAME?.trim() || null;
  const miniAppUrl = botUsername
    ? shortName
      ? `https://t.me/${botUsername}/${shortName}`
      : `https://t.me/${botUsername}`
    : null;
  // Buying PRO: the Mini App does not sell it, so the "open in Telegram" route would be a dead end.
  const forPayment =
    nextPath === '/pro' || nextPath.startsWith('/pro/') || nextPath.startsWith('/pro?');
  const devUsers = isDevLoginEnabled() ? await loadDevUsers() : null;
  const t = await getTranslations('login');

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader showLogin={false} />
      <ClientMessages namespaces={['login']}>
        <main className="flex flex-1 flex-col items-center bg-grid px-4 py-10 sm:py-16">
          {/* An exam admission ticket, taped to the grid paper. */}
          <Card variant="sticker" tape className="w-full max-w-md p-0">
            <div className="border-b-2 border-dashed border-border px-6 pt-9 pb-6 sm:px-8">
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-display text-[1.6rem] leading-[1.15] sm:text-[1.85rem]">
                  {t.rich('title', {
                    mark: (chunks) => <span className="mark-marker">{chunks}</span>,
                  })}
                </h1>
                <BrandMark className="size-12 shrink-0" />
              </div>
              <p className="mt-3 font-hand text-xl leading-snug text-primary-ink">{t('note')}</p>
            </div>

            <div className="flex flex-col gap-5 px-6 py-7 sm:px-8">
              {botUsername ? (
                <div className="flex flex-col gap-2">
                  <TelegramLoginButton botUsername={botUsername} next={nextPath} />
                  {/* People wait for an SMS that never comes: say where the confirmation goes. */}
                  <p className="text-center text-sm text-pretty text-ink-soft">{t('widgetHint')}</p>
                </div>
              ) : (
                <p
                  role="alert"
                  className="rounded-field bg-warning-soft px-4 py-3 text-sm text-warning-ink"
                >
                  {t.rich('notConfigured', {
                    code: (chunks) => <code className="font-mono">{chunks}</code>,
                  })}
                </p>
              )}

              {forPayment ? (
                <p className="rounded-field bg-primary-soft px-4 py-3 text-sm text-pretty">
                  {t('payNote')}
                </p>
              ) : null}

              {botUsername ? (
                <>
                  <div className="flex items-center gap-3 font-hand text-lg text-ink-soft">
                    <span className="h-0 flex-1 border-t border-dashed border-border-strong/40" />
                    {t('or')}
                    <span className="h-0 flex-1 border-t border-dashed border-border-strong/40" />
                  </div>
                  <BotCodeLogin botUsername={botUsername} next={nextPath} />
                </>
              ) : null}

              {miniAppUrl && !forPayment ? (
                <>
                  <Button asChild variant="ghost" size="lg" fullWidth>
                    <a href={miniAppUrl} target="_blank" rel="noopener noreferrer">
                      <Send />
                      {t('openApp')}
                    </a>
                  </Button>
                </>
              ) : null}

              <p className="flex gap-2 text-sm text-pretty text-ink-soft">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-success-ink"
                  aria-hidden="true"
                />
                {t('privacy')}
              </p>
            </div>
          </Card>

          {devUsers ? (
            <section
              aria-labelledby="dev-login-title"
              className="mt-8 w-full max-w-md rounded-card border-2 border-dashed border-warning-ink/50 bg-card/80 p-5"
            >
              <h2 id="dev-login-title" className="text-sm">
                {t('devTitle')}
              </h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">{t('devText')}</p>
              <DevLogin users={devUsers} next={nextPath} />
            </section>
          ) : null}
        </main>
      </ClientMessages>
    </div>
  );
}
