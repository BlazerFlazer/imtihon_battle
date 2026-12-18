import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PRO_HREF } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { WebOnly } from '@/lib/tma/mini-app';

/**
 * Teaser for the PRO step-by-step solution. The real text is never sent to free users,
 * so the blurred block is made of placeholder bars.
 */
export function LockedSolution() {
  const t = useTranslations('common.lockedSolution');
  return (
    <div className="bg-lines relative overflow-hidden rounded-card border-2 border-dashed border-border-strong/40 bg-card p-5">
      <div aria-hidden="true" className="flex flex-col gap-3 blur-[5px] select-none">
        {[92, 78, 85, 60, 88, 70, 82, 45].map((width, index) => (
          <div
            key={index}
            className="h-3.5 rounded-full bg-foreground/15"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/40 px-4 text-center">
        <span className="grid size-11 -rotate-6 place-items-center rounded-full border-2 border-edge fill-grain text-pro-foreground shadow-[2px_2px_0_var(--edge)] [--fill:var(--iridescent)]">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm font-bold">{t('text')}</p>
        <WebOnly>
          <Button asChild variant="pro" size="sm">
            <Link href={PRO_HREF}>{t('unlock')}</Link>
          </Button>
        </WebOnly>
      </div>
    </div>
  );
}
