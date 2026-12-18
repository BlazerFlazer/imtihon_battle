'use client';

import { LogIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { DissolveInput } from '@/components/motion/dissolve-input';
import { isBattleCode } from '@/lib/shared/battle';

export function JoinByCode() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const t = useTranslations('battle.join');
  const tc = useTranslations('common');

  return (
    <section
      id="join"
      // A ticket stub: perforated edge on top, the code written into a boxed field.
      className="relative rounded-card border-2 border-dashed border-border-strong/50 bg-card bg-grid p-5"
      aria-labelledby="join-heading"
    >
      <h2 id="join-heading" className="text-lg">
        {t('title')}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{t('text')}</p>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isBattleCode(code)) {
            setError(t('invalid'));
            setAttempts((count) => count + 1);
            return;
          }
          setBusy(true);
          router.push(`/battle/${code}`);
        }}
      >
        <Field label={t('label')} error={error} shakeKey={attempts}>
          <DissolveInput
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              setError(undefined);
            }}
            onClear={() => {
              setCode('');
              setError(undefined);
            }}
            clearLabel={tc('clear')}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123456"
            className="pl-11 text-center font-display text-2xl tracking-[0.3em] tabular-nums"
            textClassName="justify-center pl-11 font-display text-2xl tracking-[0.3em] tabular-nums"
          />
        </Field>
        <Button
          type="submit"
          size="lg"
          variant="secondary"
          leftIcon={<LogIn />}
          loading={busy}
          fullWidth
        >
          {t('submit')}
        </Button>
      </form>
    </section>
  );
}
