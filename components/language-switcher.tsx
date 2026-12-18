'use client';

import { useLocale, useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { CaretDown, Check } from '@/components/icons';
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
          'flex h-11 cursor-pointer items-center gap-2 rounded-button px-2 text-sm font-semibold text-foreground transition-colors duration-100',
          'hover:bg-[color-mix(in_oklab,currentColor_8%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-[state=open]:bg-[color-mix(in_oklab,currentColor_8%,transparent)]',
          className,
        )}
      >
        <span className="data uppercase">{locale}</span>
        <CaretDown className="size-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="menu-grow light z-50 w-48 origin-(--radix-dropdown-menu-content-transform-origin) rounded-sm border-2 border-border-strong bg-background p-1 text-foreground"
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
                className="flex min-h-11 cursor-pointer items-center gap-4 rounded-xs px-2 text-sm font-semibold outline-none select-none data-highlighted:bg-surface-2"
              >
                <span className="w-6 data text-xs text-ink-soft uppercase">{code}</span>
                {NAMES[code]}
                <DropdownMenu.ItemIndicator className="ml-auto">
                  <Check className="size-4" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
