import { LogIn, Trophy } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/components/client-messages';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/session';
import { areFriends, findInviter } from '@/lib/friends/service';
import { AcceptInvite } from './_components/accept-invite';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('invite');
  return { title: t('metaTitle'), robots: { index: false } };
}

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = raw.toLowerCase();
  const [inviter, user] = await Promise.all([findInviter(code), getCurrentUser()]);
  if (!inviter) notFound();

  const isSelf = user?.id === inviter.userId;
  const t = await getTranslations('invite');
  const alreadyFriends = user && !isSelf ? await areFriends(user.id, inviter.userId) : false;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center bg-grid px-4 py-10">
        {/* An invitation card pinned to the desk. */}
        <Card
          variant="sticker"
          tape
          tilt="left"
          className="flex w-full max-w-md flex-col items-center px-6 pt-10 pb-7 text-center sm:px-8"
        >
          <Avatar name={inviter.name} src={inviter.photoUrl} size="xl" />
          <h1 className="mt-5 font-display text-[1.6rem] leading-[1.15] text-balance sm:text-[1.85rem]">
            {isSelf ? t('selfTitle') : t('title', { name: inviter.name })}
          </h1>
          <p className="mt-3 text-ink-soft">
            {isSelf ? t('selfText') : t('text', { level: inviter.level })}
          </p>

          <div className="mt-8 w-full">
            {!user ? (
              <Button size="lg" fullWidth leftIcon={<LogIn />} asChild>
                <Link href={`/login?next=/invite/${code}`}>{t('login')}</Link>
              </Button>
            ) : isSelf ? (
              <Button size="lg" fullWidth asChild>
                <Link href={'/friends'}>{t('toFriends')}</Link>
              </Button>
            ) : alreadyFriends ? (
              <>
                <p className="mb-4 font-bold text-success-ink">{t('already')}</p>
                <Button size="lg" fullWidth leftIcon={<Trophy />} asChild>
                  <Link href={'/leaderboard?period=week&scope=friends'}>{t('ranking')}</Link>
                </Button>
              </>
            ) : (
              <ClientMessages namespaces={['invite']}>
                <AcceptInvite code={code} name={inviter.name} />
              </ClientMessages>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
