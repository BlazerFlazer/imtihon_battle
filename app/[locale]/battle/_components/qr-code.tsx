import type { QrMatrix } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

/** Always ink on white, whatever the screen: phone cameras read that best. */
export function QrCode({
  qr,
  label,
  className,
}: {
  qr: QrMatrix;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn('rounded-sm bg-white p-3', className)}>
      <svg
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        role="img"
        aria-label={label}
        className="block size-full"
        shapeRendering="crispEdges"
      >
        <path d={qr.path} fill="#0b1f15" />
      </svg>
    </div>
  );
}
