import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PRO_HREF } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { WebOnly } from '@/lib/tma/mini-app';

/**
 * Teaser for the PRO step-by-step solution. The real text is never sent to free users,
 * so the blurred lines are placeholder bars.
 */
export function LockedSolution() {
  const t = useTranslations('common.lockedSolution');
  return (
    <div className="relative overflow-hidden rounded-sm border-2 border-dashed border-border-strong p-4">
      <div aria-hidden="true" className="flex flex-col gap-3 blur-[4px] select-none">
        {[92, 78, 85, 60, 88].map((width, index) => (
          <div
            key={index}
            className="h-3 rounded-xs bg-foreground/15"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-start justify-center gap-3 bg-background/80 px-4">
        <p className="text-sm font-semibold">{t('text')}</p>
        <WebOnly>
          <Button asChild size="sm">
            <Link href={PRO_HREF}>{t('unlock')}</Link>
          </Button>
        </WebOnly>
      </div>
    </div>
  );
}
