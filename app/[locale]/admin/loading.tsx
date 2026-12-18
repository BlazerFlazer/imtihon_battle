import { PageSkeleton } from '@/components/paper/page-skeleton';

/** Inside the admin layout: only the content area waits. */
export default function Loading() {
  return <PageSkeleton variant="list" />;
}
