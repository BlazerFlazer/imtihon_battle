import { Trophy } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { PageHeader } from '@/components/paper/page-header';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { getInviteLinks, listFriends } from '@/lib/friends/service';
import { FriendList } from './_components/friend-list';
import { InviteCard } from './_components/invite-card';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('friends');
  return { title: t('metaTitle') };
}

export default async function FriendsPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/friends');
  const [links, friends] = await Promise.all([getInviteLinks(user), listFriends(user)]);
  const t = await getTranslations('friends');

  return (
    <AppShell>
      <PageHeader
        title={t('title')}
        note={friends.length > 0 ? t('count', { count: friends.length }) : t('note')}
        actions={
          <Button variant="secondary" size="sm" leftIcon={<Trophy />} asChild>
            <Link href={'/leaderboard?period=week&scope=friends'}>{t('ranking')}</Link>
          </Button>
        }
      />
      <div className="mt-6 flex flex-col gap-6">
        <ClientMessages namespaces={['friends']}>
          <InviteCard links={links} />
          <FriendList initial={friends} />
        </ClientMessages>
      </div>
    </AppShell>
  );
}
