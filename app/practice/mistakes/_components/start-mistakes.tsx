'use client';

import { Play } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { PRO_HREF } from '@/lib/routes';
import type { StartAttemptResponse } from '@/lib/shared/practice';

export function StartMistakes({ resumable }: { resumable: boolean }) {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const [starting, setStarting] = useState(false);

  async function start() {
    setStarting(true);
    try {
      const result = await apiFetch<StartAttemptResponse>('/api/practice/mistakes', {
        method: 'POST',
        body: JSON.stringify({ restart: false }),
      });
      router.push(`/practice/test/${result.attemptId}` as Route);
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'PRO_REQUIRED') {
        router.push(PRO_HREF);
        return;
      }
      toast.error(error instanceof ApiRequestError ? error.message : 'Testni boshlab boʻlmadi.');
      setStarting(false);
    }
  }

  return (
    <Button size="lg" leftIcon={<Play />} loading={starting} onClick={() => void start()}>
      {resumable ? 'Testni davom ettirish' : 'Shaxsiy testni boshlash'}
    </Button>
  );
}
