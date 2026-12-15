'use client';

import { Check, Copy, ImageUp, RefreshCw, Send } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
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
    <li className="relative flex gap-4 pb-8 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute top-10 bottom-1 left-[19px] w-0.5 rounded-full bg-border [li:last-child>&]:hidden"
      />
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-full border-2 text-base font-extrabold tabular-nums transition-colors',
          done
            ? 'border-success bg-success text-white'
            : 'border-primary/40 bg-primary-soft text-primary-ink',
        )}
      >
        {done ? <Check className="size-5" strokeWidth={3} aria-label="Bajarildi" /> : index}
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <h2 className="text-lg font-extrabold">{title}</h2>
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
                  'flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-field border-2 px-2 text-center transition-colors',
                  option.id === planId
                    ? 'border-primary bg-primary-soft/60'
                    : 'border-border bg-card hover:border-primary/40',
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
                <span className="font-extrabold">{option.months} oy</span>
                <span className="text-xs font-semibold text-muted-foreground tabular-nums sm:text-sm">
                  {formatUzs(option.priceUzs)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Step>

      <Step index={2} title="Kartaga oʻtkazing" done={copied}>
        <div className="overflow-hidden rounded-card bg-[linear-gradient(135deg,var(--primary)_0%,color-mix(in_oklab,var(--primary)_55%,black)_100%)] p-5 text-white shadow-(--elev-2)">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold tracking-wide opacity-80">Toʻlov kartasi</span>
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-extrabold">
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
          <Button variant="outline" leftIcon={<Copy />} onClick={() => void copyAmount()}>
            Summa: {formatUzs(plan.priceUzs)}
          </Button>
        </div>
        <p className="mt-3 text-sm text-pretty text-muted-foreground">
          Bank ilovasi, Click yoki Payme orqali aynan{' '}
          <strong className="text-foreground">{formatUzs(plan.priceUzs)}</strong> oʻtkazing va
          chekning skrinshotini oling.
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
          <div className="flex items-center gap-4 rounded-card border border-border bg-card p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img
              src={preview}
              alt="Tanlangan chek"
              className="size-20 shrink-0 rounded-field border border-border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{file.name}</p>
              <p className="text-sm text-muted-foreground">{formatSize(file.size)}</p>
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
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-border bg-muted/40 px-4 text-center transition-colors hover:border-primary/50 hover:bg-primary-soft/30"
          >
            <ImageUp className="size-8 text-primary" aria-hidden="true" />
            <span className="font-bold">Chek rasmini tanlang</span>
            <span className="text-sm text-muted-foreground">JPG, PNG yoki WEBP · 4 MB gacha</span>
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
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Odatda bir necha soat ichida tekshiriladi. Natija Telegram bot orqali keladi.
        </p>
      </Step>
    </ol>
  );
}
