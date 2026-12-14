import { Send, ShieldCheck } from 'lucide-react';
import type { Metadata, Route } from 'next';
import { redirect } from 'next/navigation';
import { BrandMark } from '@/components/brand';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { isDevLoginEnabled } from '@/lib/env.server';
import { safeNextPath } from '@/lib/shared/auth';
import { DevLogin, type DevLoginUser } from './_components/dev-login';
import { TelegramLoginButton } from './_components/telegram-login-button';

export const metadata: Metadata = {
  title: 'Kirish',
  robots: { index: false, follow: false },
};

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
  if (await getCurrentUser()) redirect(nextPath as Route);

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() || null;
  const shortName = process.env.NEXT_PUBLIC_TELEGRAM_MINIAPP_SHORT_NAME?.trim() || null;
  const miniAppUrl = botUsername
    ? shortName
      ? `https://t.me/${botUsername}/${shortName}`
      : `https://t.me/${botUsername}`
    : null;
  const devUsers = isDevLoginEnabled() ? await loadDevUsers() : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader showLogin={false} />
      <main className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
        <Card className="w-full max-w-md overflow-hidden p-0">
          <div className="bg-gradient-primary px-6 pt-8 pb-7 text-center text-primary-foreground sm:px-8">
            <BrandMark className="mx-auto size-14 drop-shadow-lg" />
            <h1 className="mt-4 text-2xl font-extrabold">Imtihon Battleʼga kirish</h1>
            <p className="mt-2 text-base text-pretty text-white">
              Telegram orqali bir bosishda. Parol kerak emas.
            </p>
          </div>

          <div className="flex flex-col gap-5 px-6 py-7 sm:px-8">
            {botUsername ? (
              <TelegramLoginButton botUsername={botUsername} next={nextPath} />
            ) : (
              <p
                role="alert"
                className="rounded-field bg-warning-soft px-4 py-3 text-sm text-warning-ink"
              >
                Telegram orqali kirish hali sozlanmagan:{' '}
                <code className="font-mono">NEXT_PUBLIC_TELEGRAM_BOT_USERNAME</code> koʻrsatilmagan.
              </p>
            )}

            {miniAppUrl ? (
              <>
                <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground uppercase">
                  <span className="h-px flex-1 bg-border" />
                  yoki
                  <span className="h-px flex-1 bg-border" />
                </div>
                <Button asChild variant="outline" size="lg" fullWidth>
                  <a href={miniAppUrl} target="_blank" rel="noopener noreferrer">
                    <Send />
                    Telegram ilovasida ochish
                  </a>
                </Button>
              </>
            ) : null}

            <p className="flex gap-2 text-sm text-pretty text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              Biz faqat Telegram ismingiz, foydalanuvchi nomingiz va rasmingizni olamiz. Telefon
              raqamingiz koʻrinmaydi.
            </p>
          </div>
        </Card>

        {devUsers ? (
          <section
            aria-labelledby="dev-login-title"
            className="mt-6 w-full max-w-md rounded-card border-2 border-dashed border-warning/60 p-5"
          >
            <h2 id="dev-login-title" className="text-sm font-extrabold">
              Lokal kirish (faqat development)
            </h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              Telegram vidjeti localhostʼda ishlamaydi. Sinov uchun seed foydalanuvchisi sifatida
              kiring.
            </p>
            <DevLogin users={devUsers} next={nextPath} />
          </section>
        ) : null}
      </main>
    </div>
  );
}
