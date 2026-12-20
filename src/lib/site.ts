export const SITE = {
  name: 'SložPC',
  domain: 'slozpc.cz',
  url: 'https://slozpc.cz',
  claim: 'Slož si lepší PC za méně peněz.',
  description:
    'Sestav si PC podle rozpočtu, her a požadovaných FPS. Porovnej ceny komponent v českých obchodech a zjisti, kde vyjde nákup celé sestavy nejlevněji.',
  email: 'info@slozpc.cz',
} as const;

/** Operator data — the same identity as the rest of the portfolio (public in ARES). */
export const OPERATOR = {
  name: 'Ha Duy Huy',
  address: 'Bartáková 36, 140 00 Praha',
  ico: '07876823',
  vat: 'neplátce DPH',
  ds: 'dxmsrdt',
} as const;

/** staging (default) = everything noindex; production = the real site. Set by CI (repo variable SP_ENV). */
export const ENV = (import.meta.env?.SP_ENV ?? process.env.SP_ENV ?? 'staging') as 'staging' | 'production';
export const IS_PROD = ENV === 'production';

/** Date of the last edit of the hand-written pages (sitemap lastmod); bump it when their text changes. */
export const CONTENT_UPDATED = '2026-12-20';

export const AFFILIATE_NOTE =
  'SložPC může získat provizi z nákupu uskutečněného prostřednictvím partnerského odkazu. Pro vás se cena nákupu nezvyšuje.';

/** Shortens meta text to `max` characters at a word boundary. */
export function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:–-]$/, '')}…`;
}

export const czDate = (iso: string | null | undefined) => {
  if (!iso) return '–';
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}. ${d.getUTCFullYear()}`;
};

export const plural = (n: number, one: string, few: string, many: string) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

/** Google Tag Manager container (public ID). Loaded on production only, under Consent Mode v2 (default denied, see Consent.astro). */
export const GTM_ID = 'GTM-NQV7SSJ2';
/** localStorage key holding the visitor's analytics choice: 'yes' | 'no'. */
export const CONSENT_KEY = 'slozpc:consent';
