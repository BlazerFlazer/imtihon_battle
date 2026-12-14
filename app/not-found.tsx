import { House } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <EmptyState
        art="🧭"
        title="Bunday sahifa yoʻq"
        description="Havola eskirgan yoki manzilda xato bor. Bosh sahifadan davom eting."
        action={
          <Button asChild>
            <Link href="/">
              <House />
              Bosh sahifaga
            </Link>
          </Button>
        }
      />
    </main>
  );
}
