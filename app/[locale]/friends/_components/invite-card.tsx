'use client';

import { CopyButton } from '@/components/motion/copy-button';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { InviteLinks } from '@/lib/shared/ranking';

async function copy(text: string, done: string, failed: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error(failed);
  }
}

export function InviteCard({ links }: { links: InviteLinks }) {
  // Through the bot when it is configured: a new friend lands in Telegram already signed up.
  const link = links.bot ?? links.web;
  const t = useTranslations('friends');
  const tc = useTranslations('common');
  const INVITE_TEXT = t('inviteText');
  const copyLink = () => copy(link, tc('linkCopied'), t('copyFailed'));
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
    await copyLink();
  };

  return (
    <section className="border-t-2 border-border-strong pt-4">
      <h2 className="title text-2xl">{t('inviteTitle')}</h2>
      <p className="mt-1 max-w-prose text-ink-soft">{t('inviteHint')}</p>
      <div className="mt-4 flex min-h-12 max-w-2xl items-center gap-2 rounded-xs border-2 border-input py-1 pr-1 pl-4">
        <code className="min-w-0 flex-1 truncate data text-sm font-semibold">{link}</code>
        <CopyButton
          size="sm"
          variant="secondary"
          text={link}
          label={t('copy')}
          copiedLabel={tc('copiedShort')}
          toastText={tc('linkCopied')}
          failedText={t('copyFailed')}
          aria-label={tc('copyLink')}
        />
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <a href={telegramShare} target="_blank" rel="noopener noreferrer">
            {tc('sendTelegram')}
          </a>
        </Button>
        <Button variant="secondary" onClick={() => void share()}>
          {t('otherApp')}
        </Button>
      </div>
    </section>
  );
}
