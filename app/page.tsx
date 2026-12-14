import { ArrowRight, Palette } from 'lucide-react';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';

// Temporary home until the landing page (stage 11).
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6 py-16">
      <Brand />
      <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">
        DTM va IELTSga doʻstlar bilan birga tayyorlaning
      </h1>
      <p className="text-lg text-muted-foreground">
        Mavzular boʻyicha testlar, zaif joylar tahlili va jonli battlelar. Sayt hozir qurilmoqda.
      </p>
      <Button asChild size="lg">
        <Link href="/ui">
          <Palette />
          UI-kitni koʻrish
          <ArrowRight />
        </Link>
      </Button>
    </main>
  );
}
