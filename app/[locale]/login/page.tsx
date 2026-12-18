import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirectTo } from '@/lib/i18n/server';
import { ClientMessages } from '@/components/client-messages';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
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
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    robots: { index: false, follow: false },
  };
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

  const legalLink = (href: '/privacy' | '/terms') =>
    function LegalLink(chunks: React.ReactNode) {
      return (
        <Link href={href} className="link-ink font-semibold text-foreground">
          {chunks}
        </Link>
      );
    };

  return (
    <div className="light flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader showLogin={false} />
      <ClientMessages namespaces={['login']}>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto grid-12 w-full max-w-7xl flex-1 gap-y-10 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-12 lg:pb-24"
        >
          <div className="col-span-12 lg:col-span-5">
            <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('title')}</h1>
            <p className="mt-4 max-w-prose text-lg text-ink-soft">{t('note')}</p>
          </div>

          <div className="col-span-12 flex max-w-md flex-col gap-6 border-t-2 border-border-strong pt-6 lg:col-span-5 lg:col-start-7">
            {botUsername ? (
              <div className="flex flex-col gap-2">
                <TelegramLoginButton botUsername={botUsername} next={nextPath} />
                {/* People wait for an SMS that never comes: say where the confirmation goes. */}
                <p className="text-sm text-pretty text-ink-soft">{t('widgetHint')}</p>
              </div>
            ) : (
              <p role="alert" className="rounded-xs border-2 border-error-ink p-4 text-sm">
                {t.rich('notConfigured', {
                  code: (chunks) => <code className="data">{chunks}</code>,
                })}
              </p>
            )}

            {forPayment ? (
              <p className="rounded-xs bg-primary-soft p-4 text-sm text-pretty">{t('payNote')}</p>
            ) : null}

            {botUsername ? (
              <>
                <div className="flex items-center gap-4 text-sm text-ink-soft">
                  <span className="h-0 flex-1 border-t border-border" />
                  {t('or')}
                  <span className="h-0 flex-1 border-t border-border" />
                </div>
                <BotCodeLogin botUsername={botUsername} next={nextPath} />
              </>
            ) : null}

            {miniAppUrl && !forPayment ? (
              <Button asChild variant="ghost" size="lg" fullWidth>
                <a href={miniAppUrl} target="_blank" rel="noopener noreferrer">
                  {t('openApp')}
                </a>
              </Button>
            ) : null}

            <p className="border-t border-border pt-4 text-sm text-pretty text-ink-soft">
              {t.rich('privacy', { terms: legalLink('/terms'), privacy: legalLink('/privacy') })}
            </p>

            {devUsers ? (
              <section
                aria-labelledby="dev-login-title"
                className="rounded-xs border-2 border-dashed border-border-strong p-4"
              >
                <h2
                  id="dev-login-title"
                  className="font-sans text-sm font-semibold tracking-normal normal-case"
                >
                  {t('devTitle')}
                </h2>
                <p className="mt-1 mb-4 text-sm text-ink-soft">{t('devText')}</p>
                <DevLogin users={devUsers} next={nextPath} />
              </section>
            ) : null}
          </div>
        </main>
      </ClientMessages>
      <SiteFooter />
    </div>
  );
}
