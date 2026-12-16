import type { Metadata, Route } from 'next';
import { notFound, redirect } from 'next/navigation';
import { BadgeCelebration } from '@/components/badge-celebration';
import { ApiError } from '@/lib/api/errors';
import { getCurrentUser } from '@/lib/auth/session';
import { getAttemptState } from '@/lib/practice/attempts';
import { cuidSchema } from '@/lib/shared/schemas';
import { TestRunner } from './_components/test-runner';

export const metadata: Metadata = { title: 'Test', robots: { index: false } };

export default async function AttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/practice/test/${attemptId}` as Route);
  if (!cuidSchema.safeParse(attemptId).success) notFound();

  try {
    const state = await getAttemptState(user, attemptId);
    return (
      <>
        <TestRunner key={state.id} initial={state} />
        <BadgeCelebration />
      </>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
