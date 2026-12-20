import { pageHref } from '@/lib/catalog/pagination';

export default function Pager({ base, page, pages }: { base: string; page: number; pages: number }) {
  if (pages < 2) return null;
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n > 0 && n <= pages).sort((a, b) => a - b);
  return (
    <nav class="mt-6 flex flex-wrap items-center justify-center gap-2" aria-label="Stránkování">
      {page > 1 && (
        <a href={pageHref(base, page - 1)} rel="prev" class="btn btn-sm">
          Předchozí
        </a>
      )}
      <span class="text-sm sm:hidden">
        {page} / {pages}
      </span>
      <div class="hidden items-center gap-2 sm:flex">
        {near.map((n, i) => (
          <span key={n}>
            {n - (near[i - 1] ?? n) > 1 && (
              <span class="mr-2" aria-hidden="true">
                …
              </span>
            )}
            <a
              class={n === page ? 'btn btn-sm btn-primary' : 'btn btn-sm'}
              aria-label={'Strana ' + n}
              aria-current={page === n ? 'page' : undefined}
              href={pageHref(base, n)}
            >
              {n}
            </a>
          </span>
        ))}
      </div>
      {page < pages && (
        <a href={pageHref(base, page + 1)} rel="next" class="btn btn-sm">
          Další
        </a>
      )}
    </nav>
  );
}
