import { LogIn, Trophy } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/session';
import { areFriends, findInviter } from '@/lib/friends/service';
import { AcceptInvite } from './_components/accept-invite';

export const metadata: Metadata = {
  title: 'Doʻstlik taklifi',
  robots: { index: false },
};

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = raw.toLowerCase();
  const [inviter, user] = await Promise.all([findInviter(code), getCurrentUser()]);
  if (!inviter) notFound();

  const isSelf = user?.id === inviter.userId;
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
            {isSelf
              ? 'Bu sizning taklif havolangiz'
              : `${inviter.name} sizni doʻstlikka taklif qilmoqda`}
          </h1>
          <p className="mt-3 text-ink-soft">
            {isSelf
              ? 'Havolani doʻstlaringizga yuboring: ular kirib tasdiqlashi bilan doʻstlar reytingingizda paydo boʻladi.'
              : `${inviter.level}-darajali oʻyinchi. Doʻst boʻlsangiz, haftalik reytingda bir-biringiz bilan bellashasiz va battlelarga birga chiqasiz.`}
          </p>

          <div className="mt-8 w-full">
            {!user ? (
              <Button size="lg" fullWidth leftIcon={<LogIn />} asChild>
                <Link href={`/login?next=/invite/${code}` as Route}>Telegram orqali kirish</Link>
              </Button>
            ) : isSelf ? (
              <Button size="lg" fullWidth asChild>
                <Link href={'/friends' as Route}>Doʻstlar sahifasiga</Link>
              </Button>
            ) : alreadyFriends ? (
              <>
                <p className="mb-4 font-bold text-success-ink">Siz allaqachon doʻstsiz.</p>
                <Button size="lg" fullWidth leftIcon={<Trophy />} asChild>
                  <Link href={'/leaderboard?period=week&scope=friends' as Route}>
                    Doʻstlar reytingi
                  </Link>
                </Button>
              </>
            ) : (
              <AcceptInvite code={code} name={inviter.name} />
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
