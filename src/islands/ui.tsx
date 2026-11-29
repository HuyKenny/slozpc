// Small shared UI pieces for islands.
import { icon } from '@/lib/icons';
import { useEffect, useRef, useState } from 'preact/hooks';
import { STATUS_LABEL, type CheckResult, type Status } from '@/lib/compatibility/types';

export function I({ n, size = 18, class: cls = '' }: { n: string; size?: number; class?: string }) {
  return <span class={`inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full ${cls}`} style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon(n) }} />;
}

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BUMP: Record<'bump' | 'pop' | 'shake', [Keyframe[], number]> = {
  bump: [[{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], 260],
  pop: [[{ transform: 'scale(0.6)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 340],
  shake: [[{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], 360],
};
/** Plays a one-off transform animation (Web Animations API, compositor-only) when `dep` changes; never on first render,
 * never with reduced motion. Returns the ref for the element to animate. */
export function useBump<T extends HTMLElement>(dep: unknown, kind: keyof typeof BUMP | ((dep: unknown) => keyof typeof BUMP) = 'bump') {
  const ref = useRef<T>(null);
  const prev = useRef(dep);
  useEffect(() => {
    if (prev.current === dep) return;
    prev.current = dep;
    const el = ref.current;
    if (!el || typeof el.animate !== 'function' || reduceMotion()) return;
    const [frames, ms] = BUMP[typeof kind === 'function' ? kind(dep) : kind];
    el.animate(frames, { duration: ms, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' });
  }, [dep]);
  return ref;
}
const statusMotion = (s: unknown) => (s === 'INCOMPATIBLE' ? 'shake' : 'pop');

const ST_ICON: Record<Status, string> = { COMPATIBLE: 'circle-check', WARNING: 'triangle-alert', INCOMPATIBLE: 'circle-x', UNKNOWN: 'circle-help' };

export function StatusChip({ status, label, popIn }: { status: Status; label?: string; popIn?: boolean }) {
  const bump = useBump<HTMLSpanElement>(status, statusMotion);
  return (
    <span ref={bump} class={`st st-${status}${popIn ? ' pop' : ''}`}>
      <I n={ST_ICON[status]} size={14} />
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}

const ST_TEXT: Record<Status, string> = {
  COMPATIBLE: 'Všechny kontrolované díly do sebe zapadají.',
  WARNING: 'Sestava funguje, ale na tyhle věci dej pozor:',
  INCOMPATIBLE: 'Tyto díly spolu nefungují:',
  UNKNOWN: 'U některých dílů chybí údaj, takže kontrolu nejde dokončit:',
};

/** Build status chip that explains itself: click (or hover) opens the list of reasons behind the status. */
export function StatusExplain({ status, results, missing = [], label, more }: { status: Status; results: CheckResult[]; missing?: string[]; label?: string; more?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const bump = useBump<HTMLButtonElement>(status, statusMotion);
  const issues = results.filter((r) => r.status !== 'COMPATIBLE');
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [open]);
  if (status === 'COMPATIBLE' && !missing.length) return <StatusChip status={status} label={label} popIn />;
  return (
    <span ref={ref} class="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button ref={bump} type="button" class={`st st-${status} cursor-pointer`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <I n={ST_ICON[status]} size={14} />
        {label ?? STATUS_LABEL[status]}
        <I n="chevron-down" size={12} />
      </button>
      {open && (
        <span role="dialog" aria-label="Proč tento stav" class="absolute left-0 top-full z-40 mt-2 block w-[min(320px,80vw)] rounded-md border-2 border-frame bg-bg p-3 text-left text-[13px] leading-snug text-ink shadow-[var(--sh)]">
          <span class="block font-bold">{ST_TEXT[status]}</span>
          <ul class="mt-1.5 grid gap-1.5">
            {issues.slice(0, 4).map((r) => (
              <li key={r.rule + r.parts.join()}>
                <strong>{r.title}:</strong> {r.message}
              </li>
            ))}
            {missing.length > 0 && <li>Ještě chybí: {missing.join(', ').toLowerCase()}.</li>}
          </ul>
          {issues.length > 0 && issues[0]!.advice && <span class="mt-1.5 block text-muted">{issues[0]!.advice}</span>}
          {more && issues.length > 0 && (
            <a class="link mt-2 inline-block font-bold" href={`#${more}`} onClick={() => setOpen(false)}>
              {issues.length > 4 ? `Zobrazit všech ${issues.length}` : 'Podrobnosti'}
            </a>
          )}
        </span>
      )}
    </span>
  );
}

export function Img({ src, alt, size = 48 }: { src: string | null | undefined; alt: string; size?: number }) {
  if (!src) return <span class="grid shrink-0 place-items-center rounded-xl border border-line bg-bg-2 text-muted" style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true"><I n="box" size={Math.round(size / 2.4)} /></span>;
  return <img src={src} alt={alt} width={size} height={size} loading="lazy" decoding="async" class="shrink-0 rounded-xl border border-line bg-white object-contain" style={{ width: `${size}px`, height: `${size}px` }} referrerpolicy="no-referrer" />;
}


import { MERCHANT } from '@/lib/merchants';
/** Shop logo in a fixed white tile (same visual weight for all shops). */
export function ShopLogo({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const m = MERCHANT[id];
  const box = size === 'sm' ? 'h-7 w-16' : 'h-10 w-24';
  return (
    <span class={`inline-grid shrink-0 place-items-center rounded-full border-[1.5px] border-line-2 bg-white px-2.5 ${box}`} title={m?.name ?? id}>
      {m?.logo ? <img src={m.logo} alt={m.name} width={m.lw} height={m.lh} loading="lazy" class="max-h-[70%] max-w-full object-contain" /> : <span class="text-[11px] font-bold text-[#17201b]">{m?.name ?? id}</span>}
    </span>
  );
}
