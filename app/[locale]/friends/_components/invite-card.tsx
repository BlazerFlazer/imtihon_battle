'use client';

import { Send, Share2 } from 'lucide-react';
import { CopyButton } from '@/components/motion/copy-button';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    // An invitation card pinned to the page; the link is filled into a form field.
    <Card as="section" variant="sticker" tape tilt="left" className="bg-grid p-5 sm:p-6">
      <h2 className="text-xl">{t('inviteTitle')}</h2>
      <p className="mt-1 max-w-prose text-ink-soft">{t('inviteHint')}</p>
      <div className="mt-4 flex min-h-12 items-center gap-2 rounded-field border-2 border-dashed border-border-strong/50 bg-card py-1.5 pr-1.5 pl-4">
        <code className="min-w-0 flex-1 truncate font-mono text-sm font-semibold text-primary-ink">
          {link}
        </code>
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
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button leftIcon={<Send />} asChild className="sm:flex-1">
          <a href={telegramShare} target="_blank" rel="noopener noreferrer">
            {tc('sendTelegram')}
          </a>
        </Button>
        <Button
          variant="secondary"
          leftIcon={<Share2 />}
          className="sm:flex-1"
          onClick={() => void share()}
        >
          {t('otherApp')}
        </Button>
      </div>
    </Card>
  );
}
