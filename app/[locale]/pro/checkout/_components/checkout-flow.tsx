'use client';

import { Check, Copy, UploadSimple } from '@/components/icons';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { IconSwap } from '@/components/motion/icon-swap';
import { ScrambleText } from '@/components/motion/scramble-text';
import { SwapText } from '@/components/motion/swap-text';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { PRO_PLANS, type ProPlanId } from '@/lib/shared/constants';
import { formatUzs } from '@/lib/shared/format';
import {
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
  type CardCopyResponse,
  type CardDisplay,
  type PaymentView,
} from '@/lib/shared/payments';
import { getProPlan } from '@/lib/shared/pricing';
import { cn } from '@/lib/utils';

const ACCEPT = Object.keys(RECEIPT_TYPES).join(',');

function Step({
  index,
  title,
  done,
  children,
}: {
  index: number;
  title: string;
  done?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations('pro.checkout');
  return (
    // Three real steps in order, so they are numbered; a done step is ticked off.
    <li className="relative flex gap-4 pb-10 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute top-12 bottom-2 left-5 border-l border-border [li:last-child>&]:hidden"
      />
      <span
        className={cn(
          'relative grid size-10 shrink-0 place-items-center rounded-xs border-2 data text-lg font-semibold transition-colors duration-150',
          done
            ? 'border-success bg-success text-success-foreground'
            : 'border-border-strong bg-background',
        )}
      >
        {done ? (
          <>
            <Check className="size-5" />
            <span className="sr-only">{t('done')}</span>
          </>
        ) : (
          index
        )}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <h2 className="title text-2xl">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </li>
  );
}

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** "8600123456789012" → "8600 1234 5678 9012". */
function groupCardNumber(value: string): string {
  return value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function CheckoutFlow({ card, initialPlan }: { card: CardDisplay; initialPlan: ProPlanId }) {
  const [fullNumber, setFullNumber] = useState<string | null>(null);
  const router = useRouter();
  const apiFetch = useApiFetch();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [planId, setPlanId] = useState<ProPlanId>(initialPlan);
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const plan = getProPlan(planId);
  const t = useTranslations('pro.checkout');
  const tc = useTranslations('common');
  const locale = useLocale();
  const maxMb = RECEIPT_MAX_BYTES / 1024 / 1024;

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleApiError(error: unknown, fallback: string) {
    if (error instanceof ApiRequestError) {
      toast.error(error.message);
      // Another receipt is already waiting: the page redirects to its status.
      if (error.code === 'PAYMENT_PENDING') router.refresh();
      return;
    }
    toast.error(fallback);
  }

  async function copyCardNumber() {
    setCopying(true);
    const request = apiFetch<CardCopyResponse>('/api/payments/card', {
      method: 'POST',
      body: JSON.stringify({ plan: planId }),
    });
    // Show the whole number on the card too, so it can be typed into a bank app by hand.
    request.then(
      (response) => setFullNumber(response.cardNumber),
      () => undefined,
    );
    try {
      // Passing a promise to ClipboardItem keeps the click's permission across the request (Safari).
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const blob = request.then((r) => new Blob([r.cardNumber], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      } else {
        await navigator.clipboard.writeText((await request).cardNumber);
      }
      setCopied(true);
      toast.success(t('cardCopied'));
    } catch (error) {
      const apiError = await request.then(
        () => null,
        (reason: unknown) => reason,
      );
      handleApiError(apiError ?? error, t('cardCopyFailed'));
    } finally {
      setCopying(false);
    }
  }

  async function copyAmount() {
    try {
      await navigator.clipboard.writeText(String(plan.priceUzs));
      toast.success(t('amountCopied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  }

  function pickFile(next: File | undefined) {
    if (!next) return;
    if (!(next.type in RECEIPT_TYPES)) {
      toast.error(t('badType'));
      return;
    }
    if (next.size > RECEIPT_MAX_BYTES) {
      toast.error(t('tooBig', { mb: maxMb }));
      return;
    }
    setFile(next);
  }

  async function submit() {
    if (!file) return;
    setSending(true);
    const form = new FormData();
    form.set('plan', planId);
    form.set('receipt', file);
    try {
      const payment = await apiFetch<PaymentView>('/api/payments', { method: 'POST', body: form });
      setSent(true);
      toast.success(t('sent'));
      router.push(`/pro/payments/${payment.id}`);
    } catch (error) {
      handleApiError(error, t('sendFailed'));
      setSending(false);
    }
  }

  return (
    <ol className="mt-8">
      <Step index={1} title={t('step1')}>
        <fieldset>
          <legend className="sr-only">{t('plan')}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {PRO_PLANS.map((option) => (
              <label
                key={option.id}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xs border-2 px-3 transition-colors duration-100 sm:min-h-16 sm:flex-col sm:items-start sm:justify-center sm:gap-0',
                  option.id === planId
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-input hover:border-border-strong',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={option.id}
                  checked={option.id === planId}
                  onChange={() => setPlanId(option.id)}
                  disabled={sending}
                  className="sr-only"
                />
                <span className="font-semibold">{tc('monthsN', { count: option.months })}</span>
                <span className="data text-xs opacity-80 sm:text-sm">
                  {formatUzs(option.priceUzs, locale)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Step>

      <Step index={2} title={t('step2')} done={copied}>
        {/* The bank card as an object: a flat forest plate, the number in mono. */}
        <div className="max-w-md rounded-card bg-forest p-6 text-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#b9c8bf]">{t('card')}</span>
            <span className="rounded-xs border border-white/40 px-2 py-0.5 text-xs font-semibold">
              {card.type === 'HUMO' ? 'Humo' : 'Uzcard'}
            </span>
          </div>
          <p
            className="mt-8 data text-lg font-semibold tracking-[0.04em] whitespace-nowrap text-lime min-[400px]:text-xl sm:text-2xl"
            aria-label={
              fullNumber
                ? undefined
                : t('cardLabel', { first: card.masked.slice(0, 4), last: card.masked.slice(-4) })
            }
          >
            {fullNumber ? (
              <ScrambleText
                text={groupCardNumber(fullNumber)}
                durationMs={520}
                pendingClassName="opacity-70"
              />
            ) : (
              card.masked
            )}
          </p>
          <p className="mt-2 text-sm font-semibold">{card.holder}</p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            variant={copied ? 'secondary' : 'primary'}
            leftIcon={
              <IconSwap swapKey={copied ? 'done' : 'copy'}>
                {copied ? <Check /> : <Copy />}
              </IconSwap>
            }
            loading={copying}
            onClick={() => void copyCardNumber()}
          >
            <SwapText>{copied ? t('numberCopied') : t('copyNumber')}</SwapText>
          </Button>
          <Button variant="secondary" onClick={() => void copyAmount()}>
            {t('amount', { amount: formatUzs(plan.priceUzs, locale) })}
          </Button>
        </div>
        <p className="mt-4 max-w-prose text-pretty text-ink-soft">
          {t.rich('howTo', {
            amount: formatUzs(plan.priceUzs, locale),
            b: (chunks) => <strong className="font-semibold text-foreground">{chunks}</strong>,
          })}
        </p>
      </Step>

      <Step index={3} title={t('step3')}>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => {
            pickFile(event.target.files?.[0]);
            event.target.value = '';
          }}
          disabled={sending}
        />
        {file && preview ? (
          <div className="flex items-center gap-4 rounded-xs border-2 border-border-strong p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img
              src={preview}
              alt={t('preview')}
              className="size-20 shrink-0 rounded-xs object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{file.name}</p>
              <p className="data text-sm text-ink-soft">{formatSize(file.size)}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={sending}
            >
              {t('replace')}
            </Button>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              pickFile(event.dataTransfer.files[0]);
            }}
            className="flex min-h-36 cursor-pointer flex-col items-start justify-center gap-2 rounded-xs border-2 border-dashed border-input px-6 transition-colors duration-100 hover:border-border-strong hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid"
          >
            <UploadSimple className="size-7" />
            <span className="font-semibold">{t('pick')}</span>
            <span className="text-sm text-ink-soft">{t('formats', { mb: maxMb })}</span>
          </label>
        )}
        <Button
          size="lg"
          className="mt-4 w-full sm:w-auto"
          variant={sent ? 'success' : 'primary'}
          leftIcon={sent ? <Check /> : undefined}
          aria-busy={(sending && !sent) || undefined}
          disabled={!file}
          onClick={() => {
            if (!sending) void submit();
          }}
        >
          {/* Send receipt → Sending… → Sent, without the button jumping in width. */}
          <SwapText>{sent ? t('sentShort') : sending ? t('sending') : t('submit')}</SwapText>
        </Button>
        <p className="mt-2 text-sm text-ink-soft">{t('eta')}</p>
      </Step>
    </ol>
  );
}
