import { Trophy } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Doʻstlar</h1>
          <p className="mt-1 text-muted-foreground">
            {friends.length > 0 ? `${friends.length} ta doʻst` : 'Birga tayyorlanish qiziqroq'}
          </p>
        </div>
        <Button variant="secondary" size="sm" leftIcon={<Trophy />} asChild>
          <Link href={'/leaderboard?period=week&scope=friends' as Route}>Doʻstlar reytingi</Link>
        </Button>
      </div>
      <div className="mt-6 flex flex-col gap-6">
        <InviteCard links={links} />
        <FriendList initial={friends} />
      </div>
    </AppShell>
  );
}
