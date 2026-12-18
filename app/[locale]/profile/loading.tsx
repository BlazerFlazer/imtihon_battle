import { AppShell } from '@/components/app-shell';
import { PageSkeleton } from '@/components/paper/page-skeleton';

export default function Loading() {
  return (
    <AppShell>
      <PageSkeleton variant="profile" />
    </AppShell>
  );
}
