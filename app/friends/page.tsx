import { Trophy } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { getInviteLinks, listFriends } from '@/lib/friends/service';
import { FriendList } from './_components/friend-list';
import { InviteCard } from './_components/invite-card';

export const metadata: Metadata = { title: 'Doʻstlar' };

export default async function FriendsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/friends' as Route);
  const [links, friends] = await Promise.all([getInviteLinks(user), listFriends(user)]);

  return (
    <AppShell>
      <PageHeader
        title="Doʻstlar"
        note={friends.length > 0 ? `${friends.length} ta doʻst` : 'birga tayyorlanish qiziqroq'}
        actions={
          <Button variant="secondary" size="sm" leftIcon={<Trophy />} asChild>
            <Link href={'/leaderboard?period=week&scope=friends' as Route}>Doʻstlar reytingi</Link>
          </Button>
        }
      />
      <div className="mt-6 flex flex-col gap-6">
        <InviteCard links={links} />
        <FriendList initial={friends} />
      </div>
    </AppShell>
  );
}
