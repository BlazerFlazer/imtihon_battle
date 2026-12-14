'use client';

import { Flag } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/input';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { ReportReason } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

const reasons: { value: ReportReason; label: string }[] = [
  { value: 'WRONG_ANSWER', label: 'Toʻgʻri javob xato koʻrsatilgan' },
  { value: 'TYPO', label: 'Imlo yoki matn xatosi' },
  { value: 'UNCLEAR', label: 'Savol tushunarsiz' },
  { value: 'OTHER', label: 'Boshqa' },
];

export function ReportDialog({ questionId }: { questionId: string }) {
  const apiFetch = useApiFetch();
  const messageId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('WRONG_ANSWER');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function send() {
    setSending(true);
    try {
      await apiFetch(`/api/questions/${questionId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason, message }),
      });
      toast.success('Rahmat! Xabaringiz yuborildi.');
      setOpen(false);
      setMessage('');
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : 'Yuborib boʻlmadi.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" leftIcon={<Flag />} className="text-muted-foreground">
          Xato haqida xabar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Savolda xato bormi?</DialogTitle>
          <DialogDescription>
            Xabaringiz administratorga boradi va savol tekshiriladi.
          </DialogDescription>
        </DialogHeader>
        <fieldset className="mt-5 flex flex-col gap-2">
          <legend className="sr-only">Sabab</legend>
          {reasons.map((item) => (
            <label
              key={item.value}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-field border px-3 text-sm font-semibold transition-colors',
                reason === item.value
                  ? 'border-primary bg-primary-soft'
                  : 'border-border hover:bg-muted',
                'has-focus-visible:outline-3 has-focus-visible:outline-ring has-focus-visible:outline-solid',
              )}
            >
              <input
                type="radio"
                name="report-reason"
                value={item.value}
                checked={reason === item.value}
                onChange={() => setReason(item.value)}
                className="size-4 accent-(--primary)"
              />
              {item.label}
            </label>
          ))}
        </fieldset>
        <label htmlFor={messageId} className="mt-4 mb-1.5 block text-sm font-bold">
          Izoh <span className="font-normal text-muted-foreground">(ixtiyoriy)</span>
        </label>
        <Textarea
          id={messageId}
          value={message}
          maxLength={1000}
          rows={3}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Nima notoʻgʻri ekanini qisqacha yozing"
        />
        <DialogFooter className="mt-5">
          <Button fullWidth loading={sending} onClick={() => void send()}>
            Yuborish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
