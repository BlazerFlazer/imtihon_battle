'use client';

import { Check, Copy, ImageUp, RefreshCw, Send } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { InkCheck } from '@/components/ink/marks';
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
            <span className="sr-only">Bajarildi</span>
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

export function CheckoutFlow({ card, initialPlan }: { card: CardDisplay; initialPlan: ProPlanId }) {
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
  const plan = getProPlan(planId);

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
    try {
      // Passing a promise to ClipboardItem keeps the click's permission across the request (Safari).
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const blob = request.then((r) => new Blob([r.cardNumber], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      } else {
        await navigator.clipboard.writeText((await request).cardNumber);
      }
      setCopied(true);
      toast.success('Karta raqami nusxalandi');
    } catch (error) {
      const apiError = await request.then(
        () => null,
        (reason: unknown) => reason,
      );
      handleApiError(
        apiError ?? error,
        'Nusxa olib boʻlmadi: brauzer ruxsat bermadi. Sahifani brauzerda ochib koʻring.',
      );
    } finally {
      setCopying(false);
    }
  }

  async function copyAmount() {
    try {
      await navigator.clipboard.writeText(String(plan.priceUzs));
      toast.success('Summa nusxalandi');
    } catch {
      toast.error('Nusxa olib boʻlmadi.');
    }
  }

  function pickFile(next: File | undefined) {
    if (!next) return;
    if (!(next.type in RECEIPT_TYPES)) {
      toast.error('Chek JPG, PNG yoki WEBP formatidagi rasm boʻlishi kerak.');
      return;
    }
    if (next.size > RECEIPT_MAX_BYTES) {
      toast.error('Rasm hajmi 4 MB dan oshmasligi kerak.');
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
      toast.success('Chek yuborildi');
      router.push(`/pro/payments/${payment.id}` as Route);
    } catch (error) {
      handleApiError(error, 'Chekni yuborib boʻlmadi. Qayta urinib koʻring.');
      setSending(false);
    }
  }

  return (
    <ol className="mt-8">
      <Step index={1} title="Tarifni tanlang">
        <fieldset>
          <legend className="sr-only">Tarif</legend>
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
                <span className="font-display">{option.months} oy</span>
                <span className="text-xs font-semibold text-ink-soft tabular-nums sm:text-sm">
                  {formatUzs(option.priceUzs)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Step>

      <Step index={2} title="Kartaga oʻtkazing" done={copied}>
        {/* The bank card, printed in ink with grain rather than a smooth gradient. */}
        <div className="overflow-hidden rounded-card border-2 border-edge fill-grain p-5 text-white shadow-(--elev-sticker) [--fill:linear-gradient(135deg,#2747d6,#1c2340_75%)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold tracking-wide opacity-80">Toʻlov kartasi</span>
            <span className="rounded-[4px] border border-white/50 px-2 py-0.5 text-xs font-extrabold">
              {card.type === 'HUMO' ? 'Humo' : 'Uzcard'}
            </span>
          </div>
          <p
            className="mt-6 text-lg font-bold tracking-[0.04em] whitespace-nowrap tabular-nums min-[400px]:text-xl sm:text-2xl sm:tracking-[0.08em]"
            aria-label={`Karta raqami ${card.masked.slice(0, 4)} … ${card.masked.slice(-4)}`}
          >
            {card.masked}
          </p>
          <p className="mt-1 text-sm font-semibold opacity-80">{card.holder}</p>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button
            variant={copied ? 'secondary' : 'primary'}
            leftIcon={copied ? <Check /> : <Copy />}
            loading={copying}
            onClick={() => void copyCardNumber()}
          >
            {copied ? 'Raqam nusxalandi' : 'Karta raqamini nusxalash'}
          </Button>
          <Button variant="secondary" leftIcon={<Copy />} onClick={() => void copyAmount()}>
            Summa: {formatUzs(plan.priceUzs)}
          </Button>
        </div>
        <p className="mt-3 text-sm text-pretty text-ink-soft">
          Bank ilovasi, Click yoki Payme orqali aynan{' '}
          <strong className="mark-marker text-foreground">{formatUzs(plan.priceUzs)}</strong>{' '}
          oʻtkazing va chekning skrinshotini oling.
        </p>
      </Step>

      <Step index={3} title="Chekni yuboring">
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
              alt="Tanlangan chek"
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
              Almashtirish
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
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-border-strong/50 bg-paper-2 bg-grid px-4 text-center transition-colors hover:border-edge has-focus-visible:outline-3 has-focus-visible:outline-ring has-focus-visible:outline-solid"
          >
            <ImageUp className="size-8 text-primary-ink" aria-hidden="true" />
            <span className="font-bold">Chek rasmini tanlang</span>
            <span className="text-sm text-ink-soft">JPG, PNG yoki WEBP · 4 MB gacha</span>
          </label>
        )}
        <Button
          size="lg"
          fullWidth
          className="mt-4"
          leftIcon={<Send />}
          loading={sending}
          disabled={!file}
          onClick={() => void submit()}
        >
          Chekni yuborish
        </Button>
        <p className="mt-2 text-center text-sm text-ink-soft">
          Odatda bir necha soat ichida tekshiriladi. Natija Telegram bot orqali keladi.
        </p>
      </Step>
    </ol>
  );
}
