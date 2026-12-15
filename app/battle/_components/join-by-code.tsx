'use client';

import { LogIn } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { isBattleCode } from '@/lib/shared/battle';

export function JoinByCode() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  return (
    <section
      id="join"
      className="rounded-card border border-border bg-card p-5 shadow-md"
      aria-labelledby="join-heading"
    >
      <h2 id="join-heading" className="text-lg font-extrabold">
        Kod bilan qoʻshilish
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Hostdan 6 xonali kodni soʻrang yoki QR-kodni skanerlang.
      </p>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isBattleCode(code)) {
            setError('Kod 6 ta raqamdan iborat boʻladi.');
            return;
          }
          setBusy(true);
          router.push(`/battle/${code}` as Route);
        }}
      >
        <Field label="Xona kodi" error={error}>
          <Input
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              setError(undefined);
            }}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123456"
            className="text-center text-2xl font-extrabold tracking-[0.3em] tabular-nums"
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
          Qoʻshilish
        </Button>
      </form>
    </section>
  );
}
