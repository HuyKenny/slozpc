export const PAGE_SIZE = 24;
export const pageCount = (n: number) => Math.ceil(n / PAGE_SIZE);
export const pageHref = (base: string, page: number) => (page <= 1 ? base : base + 'strana/' + page + '/');
export const pageItems = <T>(items: T[], page = 1) => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
