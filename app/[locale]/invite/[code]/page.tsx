import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/components/client-messages';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-12"
      >
        <div className="flex max-w-xl flex-col items-start">
          <Avatar name={inviter.name} src={inviter.photoUrl} size="xl" />
          <h1 className="mt-6 title text-[2.5rem] text-balance break-words sm:text-4xl">
            {isSelf ? t('selfTitle') : t('title', { name: inviter.name })}
          </h1>
          <p className="mt-4 text-lg text-ink-soft">
            {isSelf ? t('selfText') : t('text', { level: inviter.level })}
          </p>

          <div className="mt-8 w-full sm:w-auto">
            {!user ? (
              <Button size="lg" fullWidth asChild>
                <Link href={`/login?next=/invite/${code}`}>{t('login')}</Link>
              </Button>
            ) : isSelf ? (
              <Button size="lg" fullWidth asChild>
                <Link href={'/friends'}>{t('toFriends')}</Link>
              </Button>
            ) : alreadyFriends ? (
              <>
                <p className="mb-4 font-semibold text-success">{t('already')}</p>
                <Button size="lg" fullWidth asChild>
                  <Link href={'/leaderboard?period=week&scope=friends'}>{t('ranking')}</Link>
                </Button>
              </>
            ) : (
              <ClientMessages namespaces={['invite']}>
                <AcceptInvite code={code} name={inviter.name} />
              </ClientMessages>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
