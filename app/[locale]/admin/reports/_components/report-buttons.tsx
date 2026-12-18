'use client';

import { Check, X } from '@/components/icons';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { closeReport } from '../actions';

export function ReportButtons({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const t = useTranslations('admin');
  const close = (status: 'RESOLVED' | 'DISMISSED') =>
    startTransition(async () => {
      const result = await closeReport(id, status);
      if (result.ok) toast.success(result.message ?? t('done'));
      else toast.error(result.error);
    });
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="success"
        leftIcon={<Check />}
        disabled={pending}
        onClick={() => close('RESOLVED')}
      >
        {t('reports.resolve')}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        leftIcon={<X />}
        disabled={pending}
        onClick={() => close('DISMISSED')}
      >
        {t('reports.dismiss')}
      </Button>
    </div>
  );
}
