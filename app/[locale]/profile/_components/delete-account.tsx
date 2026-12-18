'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { DEFAULT_LOCALE } from '@/lib/shared/constants';

/** Case and the many apostrophes of Uzbek (oʻ, o', o‘) do not matter when typing the word. */
function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/[ʻʼ'‘’`]/g, '');
}

/**
 * The last section of the profile: what deleting removes, and a confirmation dialog where the
 * person types the word shown, so the account never goes with one stray tap.
 */
export function DeleteAccount() {
  const t = useTranslations('profile.deleteAccount');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const word = t('word');
  const matches = normalize(typed) === normalize(word);

  async function confirm() {
    setDeleting(true);
    try {
      await apiFetch('/api/me/account', {
        method: 'DELETE',
        body: JSON.stringify({ confirm: true }),
      });
      // A full load: every cached page of the deleted account goes with it.
      window.location.assign(locale === DEFAULT_LOCALE ? '/' : `/${locale}`);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('failed'));
      setDeleting(false);
    }
  }

  return (
    <section
      aria-labelledby="delete-account-title"
      className="mt-12 border-t-2 border-border-strong pt-4"
    >
      <h2 id="delete-account-title" className="title text-2xl">
        {t('title')}
      </h2>
      <p className="mt-2 max-w-prose text-ink-soft">
        {t.rich('text', {
          link: (chunks) => (
            <Link href="/privacy" className="link-ink font-semibold">
              {chunks}
            </Link>
          ),
        })}
      </p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (deleting) return;
          setOpen(next);
          if (!next) setTyped('');
        }}
      >
        <DialogTrigger asChild>
          <Button variant="destructive" className="mt-4">
            {t('button')}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('confirmTitle')}</DialogTitle>
            <DialogDescription>{t('confirmText')}</DialogDescription>
          </DialogHeader>
          <label className="mt-6 block">
            <span className="text-sm font-semibold">{t('typeLabel', { word })}</span>
            <input
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="mt-2 block min-h-12 w-full rounded-xs border-2 border-input bg-background px-3 font-mono focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            />
          </label>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" disabled={deleting}>
                {t('cancel')}
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={!matches}
              loading={deleting}
              onClick={() => void confirm()}
            >
              {t('confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
