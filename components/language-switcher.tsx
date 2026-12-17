'use client';

import { Check, ChevronDown, Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { getPathname, usePathname } from '@/i18n/navigation';
import { apiFetch } from '@/lib/client/api';
import { LOCALES, type Locale } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

/** Each language named in itself, so a reader finds theirs whatever the page is in. */
const NAMES: Record<Locale, string> = { uz: 'Oʻzbekcha', ru: 'Русский', en: 'English' };

/**
 * UZ / RU / EN. Signed-in users also get the choice saved, so the bot and the Mini App follow it.
 * The switch is a full page load: the html lang and the shared dictionary live in the root layout.
 */
export function LanguageSwitcher({
  signedIn = false,
  className,
}: {
  signedIn?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('common.language');

  async function choose(next: Locale) {
    if (next === locale) return;
    if (signedIn) {
      // Saving is a nicety; the address alone already switches the site.
      await apiFetch('/api/me/language', {
        method: 'PATCH',
        body: JSON.stringify({ language: next }),
      }).catch(() => undefined);
    }
    window.location.assign(getPathname({ href: pathname, locale: next }) + window.location.search);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t('label', { current: NAMES[locale] })}
        className={cn(
          'flex h-11 cursor-pointer items-center gap-1.5 rounded-button px-2.5 text-sm font-bold text-ink-soft transition-colors duration-150',
          'hover:bg-muted hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid data-[state=open]:bg-muted',
          className,
        )}
      >
        <Languages className="size-4" aria-hidden="true" />
        <span className="uppercase">{locale}</span>
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-48 origin-(--radix-dropdown-menu-content-transform-origin) rounded-card border-2 border-edge bg-card p-1.5 text-card-foreground shadow-(--elev-sticker) data-[state=open]:animate-pop-in"
        >
          <DropdownMenu.RadioGroup
            value={locale}
            onValueChange={(value) => void choose(value as Locale)}
          >
            {LOCALES.map((code) => (
              <DropdownMenu.RadioItem
                key={code}
                value={code}
                lang={code}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-field px-3 text-sm font-semibold outline-none select-none data-highlighted:bg-muted"
              >
                <span className="w-6 text-xs font-bold text-muted-foreground uppercase">
                  {code}
                </span>
                {NAMES[code]}
                <DropdownMenu.ItemIndicator className="ml-auto">
                  <Check className="size-4" aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
