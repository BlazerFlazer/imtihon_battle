'use client';

import { Copy, Send, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { InviteLinks } from '@/lib/shared/ranking';

const INVITE_TEXT =
  'Keling, Imtihon Battle’da birga tayyorlanamiz va haftalik reytingda bellashamiz!';

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success('Havola nusxalandi');
  } catch {
    toast.error('Nusxalab boʻlmadi. Havolani qoʻlda belgilang.');
  }
}

export function InviteCard({ links }: { links: InviteLinks }) {
  // Through the bot when it is configured: a new friend lands in Telegram already signed up.
  const link = links.bot ?? links.web;
  const telegramShare = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(INVITE_TEXT)}`;

  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Imtihon Battle', text: INVITE_TEXT, url: link });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    await copy(link);
  };

  return (
    // An invitation card pinned to the page; the link is filled into a form field.
    <Card as="section" variant="sticker" tape tilt="left" className="bg-grid p-5 sm:p-6">
      <h2 className="text-xl">Doʻstlaringizni taklif qiling</h2>
      <p className="mt-1 max-w-prose text-ink-soft">
        Havola orqali kirgan har bir doʻst ikkalangizning doʻstlar reytingingizga qoʻshiladi.
      </p>
      <div className="mt-4 flex min-h-12 items-center gap-2 rounded-field border-2 border-dashed border-border-strong/50 bg-card py-1.5 pr-1.5 pl-4">
        <code className="min-w-0 flex-1 truncate font-mono text-sm font-semibold text-primary-ink">
          {link}
        </code>
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<Copy />}
          onClick={() => void copy(link)}
          aria-label="Havolani nusxalash"
        >
          Nusxalash
        </Button>
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button leftIcon={<Send />} asChild className="sm:flex-1">
          <a href={telegramShare} target="_blank" rel="noopener noreferrer">
            Telegramda yuborish
          </a>
        </Button>
        <Button
          variant="secondary"
          leftIcon={<Share2 />}
          className="sm:flex-1"
          onClick={() => void share()}
        >
          Boshqa ilova orqali
        </Button>
      </div>
    </Card>
  );
}
