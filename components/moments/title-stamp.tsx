'use client';

import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useTitleName } from '@/components/title-text';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toaster';
import { useApiFetch } from '@/lib/client/api-context';
import { duration } from '@/lib/motion';
import { localize } from '@/lib/shared/localized';
import { titleKey, type TitleView } from '@/lib/shared/titles';
import { Stamp } from './stamp';

/**
 * A new title: the stamp lands on the page with a small shake. The player can put it under their
 * name right here; the choice can be changed later in the profile.
 */
export default function TitleStamp({ title, onDone }: { title: TitleView; onDone: () => void }) {
  const t = useTranslations('common.moments');
  const th = useTranslations('common.titleHints');
  const locale = useLocale();
  const api = useApiFetch();
  const titleName = useTitleName();
  const [saving, setSaving] = useState(false);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  const show = async () => {
    setSaving(true);
    try {
      await api('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ titleKey: titleKey(title.code, title.subjectId) }),
      });
      toast.success(t('titleShown'));
      onDone();
    } catch {
      toast.error(t('saveFailed'));
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[80] grid place-items-center bg-[rgb(11_31_21/0.72)] p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.base }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDone();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="title-stamp-name"
        className="dark flex w-full max-w-md flex-col items-center gap-6 rounded-card border-2 border-border-strong bg-forest p-8 text-center text-white"
      >
        <Stamp
          label={t('newTitle')}
          name={titleName(title.code, title.subjectTitle)}
          delay={0.15}
          className="my-2"
        />
        <p id="title-stamp-name" className="text-white/80">
          {th(title.code, {
            count: title.threshold,
            subject: title.subjectTitle ? localize(title.subjectTitle, locale) : '',
          })}
        </p>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button size="lg" onClick={() => void show()} loading={saving} className="flex-1">
            {t('showTitle')}
          </Button>
          <Button ref={close} size="lg" variant="secondary" onClick={onDone} className="flex-1">
            {t('ok')}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
