import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { BadgeCelebration } from '@/components/badge-celebration';
import { Moments } from '@/components/moments/moments';
import { ClientMessages } from '@/components/client-messages';
import { ApiError } from '@/lib/api/errors';
import { getCurrentUser } from '@/lib/auth/session';
import { getAttemptState } from '@/lib/practice/attempts';
import { cuidSchema } from '@/lib/shared/schemas';
import { TestRunner } from './_components/test-runner';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('test');
  return { title: t('metaTitle'), robots: { index: false } };
}

export default async function AttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const user = await getCurrentUser();
  if (!user) return redirectTo(`/login?next=/practice/test/${attemptId}`);
  if (!cuidSchema.safeParse(attemptId).success) notFound();

  try {
    const state = await getAttemptState(user, attemptId);
    return (
      <ClientMessages namespaces={['test']}>
        <TestRunner key={state.id} initial={state} />
        <BadgeCelebration />
        <Moments />
      </ClientMessages>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
