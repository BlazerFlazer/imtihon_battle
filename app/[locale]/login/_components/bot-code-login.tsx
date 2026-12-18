'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KeyRound, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { SwapText } from '@/components/motion/swap-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { useHaptics } from '@/lib/haptics/context';
import { spring } from '@/lib/motion';
import type { SessionUser } from '@/lib/shared/auth';

/**
 * Sign-in with a one-time code from the bot, for when the Telegram widget's confirmation does not
 * arrive. "Get a code" opens a login request for this browser; the bot link sends a 6-digit code,
 * which is typed here. The code works only in this browser and only five times.
 */
export function BotCodeLogin({ next, botUsername }: { next: string; botUsername: string }) {
  const t = useTranslations('login.code');
  const tl = useTranslations('login');
  const router = useRouter();
  const haptics = useHaptics();
  const reduce = useReducedMotion();
  const [link, setLink] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [dead, setDead] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function start() {
    setStarting(true);
    try {
      const response = await apiFetch<{ link: string }>('/api/auth/bot-code', { method: 'POST' });
      setLink(response.link);
      setCode('');
      setError(undefined);
      setDead(false);
    } catch (failure) {
      toast.error(failure instanceof ApiRequestError ? failure.message : tl('failed'));
    } finally {
      setStarting(false);
    }
  }

  async function verify(value: string) {
    if (value.length !== 6 || checking) return;
    setChecking(true);
    setError(undefined);
    try {
      const { user } = await apiFetch<{ user: SessionUser }>('/api/auth/bot-code/verify', {
        method: 'POST',
        body: JSON.stringify({ code: value }),
      });
      haptics.notify('success');
      toast.success(tl('welcome', { name: user.firstName }));
      router.replace(next);
      router.refresh();
    } catch (failure) {
      const message = failure instanceof ApiRequestError ? failure.message : tl('failed');
      setError(message);
      setAttempt((value) => value + 1);
      if (
        failure instanceof ApiRequestError &&
        (failure.code === 'LOGIN_CODE_EXPIRED' || failure.code === 'LOGIN_CODE_TOO_MANY')
      ) {
        setDead(true);
      } else {
        setCode('');
        inputRef.current?.focus();
      }
      setChecking(false);
    }
  }

  if (!link) {
    return (
      <div className="flex flex-col gap-2">
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          leftIcon={<KeyRound />}
          loading={starting}
          onClick={() => void start()}
        >
          {t('get')}
        </Button>
        <p className="text-center text-sm text-pretty text-ink-soft">{t('getHint')}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={reduce ? { duration: 0.2 } : spring.smooth}
      className="flex flex-col gap-4 rounded-card border-2 border-dashed border-border-strong/50 p-4"
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold">{t('step1', { bot: `@${botUsername}` })}</p>
        <Button asChild size="lg" fullWidth>
          <a href={link} target="_blank" rel="noopener noreferrer">
            <Send />
            {t('openBot')}
          </a>
        </Button>
      </div>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void verify(code);
        }}
      >
        <Field label={t('step2')} hint={t('codeHint')} error={error} shakeKey={attempt}>
          <Input
            ref={inputRef}
            value={code}
            disabled={dead}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(digits);
              setError(undefined);
              if (digits.length === 6) void verify(digits);
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000 000"
            className="text-center font-display text-2xl tracking-[0.3em] tabular-nums"
          />
        </Field>
        <AnimatePresence mode="popLayout" initial={false}>
          {dead ? (
            <motion.div
              key="again"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Button
                type="button"
                variant="secondary"
                fullWidth
                loading={starting}
                onClick={() => void start()}
              >
                {t('again')}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="go"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Button
                type="submit"
                fullWidth
                disabled={code.length !== 6}
                aria-busy={checking || undefined}
              >
                <SwapText>{checking ? tl('checking') : t('signIn')}</SwapText>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </motion.div>
  );
}
