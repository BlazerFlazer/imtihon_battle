import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/** Locale-aware Link, redirect and router: hrefs are written without the /ru or /en prefix. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
