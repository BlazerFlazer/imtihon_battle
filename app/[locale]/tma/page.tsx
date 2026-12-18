import { Brand } from '@/components/brand';
import { ClientMessages } from '@/components/client-messages';
import { TmaHome } from './_components/tma-home';

export default function TmaPage() {
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim();
  const shortName = process.env.NEXT_PUBLIC_TELEGRAM_MINIAPP_SHORT_NAME?.trim();
  const miniAppUrl = bot
    ? shortName
      ? `https://t.me/${bot}/${shortName}`
      : `https://t.me/${bot}`
    : null;

  return (
    // The first thing the Mini App shows: the brand, then signing in, on the Telegram theme.
    <main
      id="main"
      tabIndex={-1}
      className="light min-h-dvh bg-background px-4 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] text-foreground"
    >
      <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
        <Brand />
        <ClientMessages namespaces={['tma']}>
          <TmaHome miniAppUrl={miniAppUrl} />
        </ClientMessages>
      </div>
    </main>
  );
}
