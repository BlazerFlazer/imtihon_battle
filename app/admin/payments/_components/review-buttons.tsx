'use client';

import { Check } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { reviewPayment } from '../actions';

export function ReviewButtons({
  id,
  reasons,
}: {
  id: string;
  reasons: { code: string; label: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const decide = (decision: string) =>
    startTransition(async () => {
      const result = await reviewPayment(id, decision);
      if (result.ok) toast.success(result.message ?? 'Bajarildi');
      else toast.error(result.error);
    });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        variant="success"
        leftIcon={<Check />}
        loading={pending}
        onClick={() => decide('approve')}
      >
        Tasdiqlash
      </Button>
      <select
        aria-label="Rad etish sababi"
        defaultValue=""
        disabled={pending}
        className="min-h-10 rounded-field border border-input bg-card px-2 text-sm"
        onChange={(event) => {
          const value = event.target.value;
          event.target.value = '';
          if (value) decide(value);
        }}
      >
        <option value="" disabled>
          Rad etish…
        </option>
        {reasons.map((reason) => (
          <option key={reason.code} value={reason.code}>
            {reason.label}
          </option>
        ))}
      </select>
    </div>
  );
}
