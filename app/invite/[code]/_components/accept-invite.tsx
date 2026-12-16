'use client';

import { UserPlus } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';

export function AcceptInvite({ code, name }: { code: string; name: string }) {
  const apiFetch = useApiFetch();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/friends/invite/${code}`, { method: 'POST' });
      toast.success(`Siz endi ${name} bilan doʻstsiz!`);
      router.push('/leaderboard?period=week&scope=friends' as Route);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : 'Qoʻshib boʻlmadi.');
      setBusy(false);
    }
  };

  return (
    <Button
      size="lg"
      fullWidth
      leftIcon={<UserPlus />}
      loading={busy}
      onClick={() => void accept()}
    >
      Doʻst boʻlish
    </Button>
  );
}
