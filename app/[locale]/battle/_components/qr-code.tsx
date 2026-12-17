import type { QrMatrix } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

/** Always dark on white, whatever the theme: phone cameras read that best. */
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
    <div
      className={cn(
        'rounded-[6px] border-2 border-edge bg-white p-3 shadow-[3px_3px_0_var(--edge)]',
        className,
      )}
    >
      <svg
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        role="img"
        aria-label={label}
        className="block size-full"
        shapeRendering="crispEdges"
      >
        <path d={qr.path} fill="#0f1024" />
      </svg>
    </div>
  );
}
