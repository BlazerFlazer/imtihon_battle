'use client';

import { Check, Copy, ImageUp, Loader2, RefreshCw, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { InkCheck } from '@/components/ink/marks';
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
    // A form filled in by hand: the step number is written in the margin and ticked off when done.
    <li className="relative flex gap-4 pb-8 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute top-10 bottom-1 left-[19px] border-l-2 border-dashed border-border-strong/30 [li:last-child>&]:hidden"
      />
      <span
        className={cn(
          'relative grid size-10 shrink-0 place-items-center font-hand text-[1.75rem] leading-none transition-colors',
          done ? 'text-success-ink' : 'text-primary-ink',
        )}
      >
        {done ? (
          <>
            <InkCheck className="size-9" />
            <span className="sr-only">{t('done')}</span>
          </>
        ) : (
          `${index})`
        )}
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <h2 className="text-lg">{title}</h2>
        <div className="mt-3">{children}</div>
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
          <div className="grid grid-cols-3 gap-2">
            {PRO_PLANS.map((option) => (
              <label
                key={option.id}
                className={cn(
                  'flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-field border-2 px-2 text-center transition-[border-color,box-shadow,translate]',
                  option.id === planId
                    ? '-translate-y-0.5 border-edge bg-card shadow-[3px_3px_0_var(--edge)]'
                    : 'border-dashed border-border-strong/40 bg-card hover:border-solid hover:border-edge',
                  'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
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
                <span className="font-display">{tc('monthsN', { count: option.months })}</span>
                <span className="text-xs font-semibold text-ink-soft tabular-nums sm:text-sm">
                  {formatUzs(option.priceUzs, locale)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Step>

      <Step index={2} title={t('step2')} done={copied}>
        {/* The bank card, printed in ink with grain rather than a smooth gradient. */}
        <div className="overflow-hidden rounded-card border-2 border-edge fill-grain p-5 text-white shadow-(--elev-sticker) [--fill:linear-gradient(135deg,#2747d6,#1c2340_75%)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold tracking-wide opacity-80">{t('card')}</span>
            <span className="rounded-[4px] border border-white/50 px-2 py-0.5 text-xs font-extrabold">
              {card.type === 'HUMO' ? 'Humo' : 'Uzcard'}
            </span>
          </div>
          <p
            className="mt-6 text-lg font-bold tracking-[0.04em] whitespace-nowrap tabular-nums min-[400px]:text-xl sm:text-2xl sm:tracking-[0.08em]"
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
          <p className="mt-1 text-sm font-semibold opacity-80">{card.holder}</p>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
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
          <Button variant="secondary" leftIcon={<Copy />} onClick={() => void copyAmount()}>
            {t('amount', { amount: formatUzs(plan.priceUzs, locale) })}
          </Button>
        </div>
        <p className="mt-3 text-sm text-pretty text-ink-soft">
          {t.rich('howTo', {
            amount: formatUzs(plan.priceUzs, locale),
            b: (chunks) => <strong className="mark-marker text-foreground">{chunks}</strong>,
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
          <div className="flex items-center gap-4 rounded-card border-2 border-edge bg-card p-3 shadow-[2px_2px_0_var(--edge)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img
              src={preview}
              alt={t('preview')}
              className="size-20 shrink-0 -rotate-2 rounded-[4px] border-2 border-edge object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{file.name}</p>
              <p className="text-sm text-ink-soft">{formatSize(file.size)}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RefreshCw />}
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
            className="bg-grid flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-border-strong/50 bg-paper-2 px-4 text-center transition-colors hover:border-edge has-focus-visible:outline-3 has-focus-visible:outline-ring has-focus-visible:outline-solid"
          >
            <ImageUp className="size-8 text-primary-ink" aria-hidden="true" />
            <span className="font-bold">{t('pick')}</span>
            <span className="text-sm text-ink-soft">{t('formats', { mb: maxMb })}</span>
          </label>
        )}
        <Button
          size="lg"
          fullWidth
          className="mt-4"
          variant={sent ? 'success' : 'primary'}
          leftIcon={
            <IconSwap swapKey={sent ? 'sent' : sending ? 'sending' : 'send'}>
              {sent ? <Check /> : sending ? <Loader2 className="animate-spin" /> : <Send />}
            </IconSwap>
          }
          aria-busy={sending || undefined}
          disabled={!file}
          onClick={() => {
            if (!sending) void submit();
          }}
        >
          {/* Send receipt → Sending… → Sent, without the button jumping in width. */}
          <SwapText>{sent ? t('sentShort') : sending ? t('sending') : t('submit')}</SwapText>
        </Button>
        <p className="mt-2 text-center text-sm text-ink-soft">{t('eta')}</p>
      </Step>
    </ol>
  );
}
