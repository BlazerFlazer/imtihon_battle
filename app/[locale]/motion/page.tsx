import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { MotionShowcase } from './_components/motion-showcase';

export const metadata: Metadata = {
  title: 'Motion',
  robots: { index: false, follow: false },
};

/** Every micro-animation on one page, to demo and check them. Admins only (or local dev). */
export default async function MotionPage() {
  if (process.env.NODE_ENV !== 'development') {
    const user = await getCurrentUser();
    if (user?.role !== 'ADMIN') notFound();
  }
  return <MotionShowcase />;
}
