// Product picker dialog for one configurator slot (guide + expert table). The list itself lives in PartList.
import { useEffect, useRef } from 'preact/hooks';
import { SLOT } from '@/lib/catalog/categories';
import { PartList, type PartListProps } from './PartList';
import { I } from './ui';

type Props = Omit<PartListProps, 'autoFocus' | 'inline'> & { onClose: () => void };

export function Picker({ slot, onClose, ...rest }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, [slot]);

  return (
    <dialog
      ref={ref}
      class="m-auto h-[min(92dvh,860px)] w-[min(96vw,980px)] max-w-none overflow-hidden rounded-3xl border-2 border-frame bg-bg p-0 text-ink shadow-[6px_6px_0_var(--sh-c)] backdrop:bg-black/50"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="picker-h"
    >
      <div class="flex h-full flex-col">
        <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id="picker-h" class="text-[17px] font-semibold">
            Vybrat: {SLOT[slot].name.toLowerCase()}
          </h2>
          <button type="button" class="btn btn-sm btn-ghost" onClick={() => ref.current?.close()} aria-label="Zavřít">
            <I n="x" size={18} />
          </button>
        </div>
        <PartList slot={slot} {...rest} autoFocus />
      </div>
    </dialog>
  );
}
