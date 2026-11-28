// Small shared UI pieces for islands.
import { icon } from '@/lib/icons';
import { STATUS_LABEL, type Status } from '@/lib/compatibility/types';

export function I({ n, size = 18, class: cls = '' }: { n: string; size?: number; class?: string }) {
  return <span class={`inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full ${cls}`} style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon(n) }} />;
}

const ST_ICON: Record<Status, string> = { COMPATIBLE: 'circle-check', WARNING: 'triangle-alert', INCOMPATIBLE: 'circle-x', UNKNOWN: 'circle-help' };

export function StatusChip({ status, label }: { status: Status; label?: string }) {
  return (
    <span class={`st st-${status}`}>
      <I n={ST_ICON[status]} size={14} />
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}

export function Img({ src, alt, size = 48 }: { src: string | null | undefined; alt: string; size?: number }) {
  if (!src) return <span class="grid shrink-0 place-items-center rounded-md border border-line bg-bg-2 text-muted" style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true"><I n="box" size={Math.round(size / 2.4)} /></span>;
  return <img src={src} alt={alt} width={size} height={size} loading="lazy" decoding="async" class="shrink-0 rounded-md border border-line bg-white object-contain" style={{ width: `${size}px`, height: `${size}px` }} referrerpolicy="no-referrer" />;
}

