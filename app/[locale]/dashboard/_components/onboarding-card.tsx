'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toaster';
import { Link, useRouter } from '@/i18n/navigation';
import { useApiFetch } from '@/lib/client/api-context';
import type { OnboardingStepCode, OnboardingView } from '@/lib/shared/habits';
import { cn } from '@/lib/utils';

const NEXT_LINK: Partial<Record<OnboardingStepCode, { href: string; label: string }>> = {
  FIRST_TEST: { href: '/practice', label: 'onbToTest' },
  FIRST_BATTLE: { href: '/battle', label: 'onbToBattle' },
  FRIEND_INVITED: { href: '/friends', label: 'onbToInvite' },
};

/**
 * "Profilni yakunlang": the five first steps as scoreboard cells. Done cells are lime with a
 * check that draws itself; the first open step has its action right under the strip. Signing
 * in already counts, so a newcomer starts at 1/5 or 2/5, which is simply true.
 */
export function OnboardingCard({
  onboarding,
  exams,
}: {
  onboarding: OnboardingView;
  exams: { id: string; title: string }[];
}) {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const api = useApiFetch();
  const [saving, setSaving] = useState<string | null>(null);
  const next = onboarding.steps.find((step) => !step.done)?.step;

  const chooseExam = async (examId: string) => {
    setSaving(examId);
    try {
      await api('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ preferredExamId: examId }),
      });
      toast.success(t('onbSaved'));
      router.refresh();
    } catch {
      toast.error(t('goalFailed'));
    } finally {
      setSaving(null);
    }
  };

  const link = next ? NEXT_LINK[next] : undefined;
  return (
    <section
      aria-labelledby="onboarding-title"
      className="mt-8 border-y-2 border-border-strong py-5"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="onboarding-title" className="title text-2xl">
          {t('onbTitle')}
        </h2>
        <span className="data text-2xl font-semibold">
          {onboarding.doneCount}/{onboarding.total}
        </span>
      </div>
      <ol className="mt-4 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-5">
        {onboarding.steps.map(({ step, done }, index) => (
          <li
            key={step}
            className={cn(
              'flex min-h-12 items-center gap-3 rounded-xs border-2 px-3 py-2 text-sm font-semibold min-[480px]:flex-col min-[480px]:items-start',
              done
                ? 'border-border-strong bg-lime text-forest'
                : step === next
                  ? 'border-border-strong'
                  : 'border-border text-ink-soft',
            )}
          >
            <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
              {done ? (
                <path
                  d="M4 12.5 L9.5 18 L20 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="draw-check"
                  style={{ ['--draw-delay' as string]: `${index * 90}ms` }}
                />
              ) : (
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              )}
            </svg>
            <span>
              {t(`onbSteps.${step}`)}
              {done ? <span className="sr-only">: {t('onbDone')}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      {next === 'EXAM_CHOSEN' && exams.length > 0 ? (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="font-semibold">{t('onbExamQuestion')}</p>
          <div className="flex flex-wrap gap-2">
            {exams.map((exam) => (
              <Button
                key={exam.id}
                variant="secondary"
                size="sm"
                loading={saving === exam.id}
                disabled={saving !== null}
                onClick={() => chooseExam(exam.id)}
              >
                {exam.title}
              </Button>
            ))}
          </div>
        </div>
      ) : link ? (
        <Button asChild variant="secondary" size="sm" className="mt-5">
          <Link href={link.href}>{t(link.label as 'onbToTest')}</Link>
        </Button>
      ) : null}
    </section>
  );
}
