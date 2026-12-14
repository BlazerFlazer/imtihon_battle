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
    <main className="mx-auto min-h-dvh w-full max-w-lg px-4 py-6">
      <TmaHome miniAppUrl={miniAppUrl} />
    </main>
  );
}
