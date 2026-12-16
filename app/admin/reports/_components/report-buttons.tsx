'use client';

import { Check, X } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { closeReport } from '../actions';

export function ReportButtons({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const close = (status: 'RESOLVED' | 'DISMISSED') =>
    startTransition(async () => {
      const result = await closeReport(id, status);
      if (result.ok) toast.success(result.message ?? 'Bajarildi');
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
        Hal qilindi
      </Button>
      <Button
        size="sm"
        variant="ghost"
        leftIcon={<X />}
        disabled={pending}
        onClick={() => close('DISMISSED')}
      >
        Asossiz
      </Button>
    </div>
  );
}
