import { ArrowRight, Flame, LogIn, Palette, Sparkles, Trophy } from 'lucide-react';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/session';
import { formatNumber } from '@/lib/shared/format';

// Temporary home until the dashboard (stage 5) and the landing page (stage 11).
export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-6 py-16">
        {user ? (
          <>
            <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">
              Salom, {user.firstName}!
            </h1>
            <div className="grid grid-cols-3 gap-3">
              <Stat icon={<Sparkles />} label="Daraja" value={formatNumber(user.level)} />
              <Stat icon={<Trophy />} label="XP" value={formatNumber(user.xp)} />
              <Stat icon={<Flame />} label="Seriya" value={`${user.streak} kun`} />
            </div>
            <p className="text-lg text-muted-foreground">
              Siz tizimga kirdingiz. Testlar va battlelar keyingi bosqichlarda paydo boʻladi.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">
              DTM va IELTSga doʻstlar bilan birga tayyorlaning
            </h1>
            <p className="text-lg text-muted-foreground">
              Mavzular boʻyicha testlar, zaif joylar tahlili va jonli battlelar. Sayt hozir
              qurilmoqda.
            </p>
            <Button asChild size="lg" className="self-start">
              <Link href="/login">
                <LogIn />
                Telegram orqali kirish
              </Link>
            </Button>
          </>
        )}
        <Button asChild variant="ghost" className="self-start">
          <Link href="/ui">
            <Palette />
            UI-kitni koʻrish
            <ArrowRight />
          </Link>
        </Button>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-1 p-4">
      <span className="text-primary [&_svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <span className="text-xl font-extrabold tabular-nums">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </Card>
  );
}
