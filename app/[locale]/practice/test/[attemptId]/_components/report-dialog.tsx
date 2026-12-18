'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Flag } from '@/components/icons';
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

const reasons: ReportReason[] = ['WRONG_ANSWER', 'TYPO', 'UNCLEAR', 'OTHER'];

export function ReportDialog({ questionId }: { questionId: string }) {
  const apiFetch = useApiFetch();
  const messageId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('WRONG_ANSWER');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const t = useTranslations('test.report');

  async function send() {
    setSending(true);
    try {
      await apiFetch(`/api/questions/${questionId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason, message }),
      });
      toast.success(t('sent'));
      setOpen(false);
      setMessage('');
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('failed'));
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" leftIcon={<Flag />} className="-ml-2 text-ink-soft">
          {t('button')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('text')}</DialogDescription>
        </DialogHeader>
        <fieldset className="mt-5 flex flex-col gap-2">
          <legend className="sr-only">{t('reason')}</legend>
          {reasons.map((item) => (
            <label
              key={item}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-xs border-2 px-3 text-sm font-semibold transition-colors duration-100',
                reason === item
                  ? 'border-border-strong bg-surface-2'
                  : 'border-border hover:bg-surface-2',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
              )}
            >
              <input
                type="radio"
                name="report-reason"
                value={item}
                checked={reason === item}
                onChange={() => setReason(item)}
                className="size-4 accent-(--foreground)"
              />
              {t(item)}
            </label>
          ))}
        </fieldset>
        <label htmlFor={messageId} className="mt-6 mb-2 block text-sm font-semibold">
          {t('comment')} <span className="font-normal text-ink-soft">{t('optional')}</span>
        </label>
        <Textarea
          id={messageId}
          value={message}
          maxLength={1000}
          rows={3}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t('placeholder')}
        />
        <DialogFooter className="mt-5">
          <Button fullWidth loading={sending} onClick={() => void send()}>
            {t('send')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
