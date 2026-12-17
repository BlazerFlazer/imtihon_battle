import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { TmaSessionProvider } from '@/lib/tma/session';

export const metadata: Metadata = {
  title: 'Mini App',
  robots: { index: false, follow: false },
};

export default function TmaLayout({ children }: { children: ReactNode }) {
  return <TmaSessionProvider>{children}</TmaSessionProvider>;
}
