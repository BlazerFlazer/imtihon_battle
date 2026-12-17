'use client';

import { UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';

export function AcceptInvite({ code, name }: { code: string; name: string }) {
  const apiFetch = useApiFetch();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const t = useTranslations('invite');
  const tc = useTranslations('common');

  const accept = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/friends/invite/${code}`, { method: 'POST' });
      toast.success(t('accepted', { name }));
      router.push('/leaderboard?period=week&scope=friends');
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : tc('addFailed'));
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
      {t('accept')}
    </Button>
  );
}
