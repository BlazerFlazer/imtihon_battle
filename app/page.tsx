import { ArrowRight, LogIn, Palette } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';

// Temporary home until the landing page (stage 11). Signed-in users go to the dashboard.
export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect('/dashboard' as Route);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-6 py-16">
        <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">
          DTM va IELTSga doʻstlar bilan birga tayyorlaning
        </h1>
        <p className="text-lg text-muted-foreground">
          Mavzular boʻyicha testlar, zaif joylar tahlili va jonli battlelar. Sayt hozir qurilmoqda.
        </p>
        <Button asChild size="lg" className="self-start">
          <Link href="/login">
            <LogIn />
            Telegram orqali kirish
          </Link>
        </Button>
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
