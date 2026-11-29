// Shop links as /go/<shop>/?u=/product-path instead of the raw affiliate link (Kenny 29. 11. 2026: "hovering shows the affiliate
// link, hide it behind /go/"). Same idea as apps/vian/scripts/golinks.py, but in TypeScript and shared with the browser script.
//
// Every network link wraps the shop's product URL in ONE query parameter (AffiliatePort deep_link=, eHub desturl=, CJ url=).
// Per shop we learn one template from its own links: prefix (everything before the encoded product URL), suffix and the shop's
// home origin. /go/<shop>/ is a static page whose script rebuilds the link and redirects: no Worker code, 0 $.
// Safety: the page redirects only to https hosts the shop's own links use (?u= → shop domains, ?g= → network hosts), so /go/ is
// no open redirect; and at build time every rewritten link is rebuilt exactly like the browser does it and compared with the
// original. A mismatch keeps the original absolute link.

export interface GoTemplate {
  /** prefix before the encoded product URL */
  p: string;
  /** suffix after it */
  s: string;
  /** shop home origin, e.g. https://www.smarty.cz (product paths are relative to it) */
  h: string;
  /** shop domains allowed as ?u= targets */
  d: string[];
  /** network (tracking) hosts allowed as ?g= targets */
  n: string[];
}

export interface GoStats {
  u: number;
  g: number;
  kept: number;
}

const CJ_HOST = /^https:\/\/www\.(kqzyfj|tkqlhce|jdoqocy|dpbolvw|anrdoezrs)\.(com|net)\//;
const CJ_SKU = /&cjsku=[^&]*$/;
/** CJ rotates five equivalent click hosts and appends an optional reporting SKU: both are normalised away. */
export const normNet = (link: string) => link.replace(CJ_HOST, 'https://www.anrdoezrs.net/').replace(CJ_SKU, '');

const hostOf = (u: string) => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' ? x.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
};
export const hostIn = (u: string, list: string[]) => {
  const h = hostOf(u);
  return !!h && list.some((n) => h === n || h.endsWith('.' + n));
};

/** Splits a network link into [prefix, product URL, suffix]; null when no query parameter holds an https URL. */
export function splitLink(link: string): [string, string, string] | null {
  const q = link.indexOf('?');
  if (q < 0) return null;
  for (const part of link.slice(q + 1).split('&')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const raw = part.slice(eq + 1);
    let val: string;
    try {
      val = decodeURIComponent(raw);
    } catch {
      continue;
    }
    if (!/^https:\/\//.test(val)) continue;
    const at = link.indexOf(part, q) + eq + 1;
    return [link.slice(0, at), val, link.slice(at + raw.length)];
  }
  return null;
}

/** What the browser script builds from the /go/ query (null = it would not redirect). Must stay in sync with GoRedirect. */
export function resolveGo(query: URLSearchParams, t: GoTemplate): string | null {
  const g = query.get('g');
  if (g) return hostIn(g, t.n) ? g : null;
  const u = query.get('u');
  if (!u) return null;
  const target = /^https?:\/\//.test(u) ? u : t.h + u;
  return hostIn(target, t.d) ? t.p + encodeURIComponent(target) + t.s : null;
}

const UNRESERVED: Record<string, string> = { '%21': '!', '%27': "'", '%28': '(', '%29': ')', '%2A': '*' };
/** Equal, except that ! ' ( ) * may be percent-encoded or not (same value for every server). */
const same = (a: string, b: string) => {
  const f = (x: string) => x.replace(/%(21|27|28|29|2A)/gi, (m) => UNRESERVED[m.toUpperCase()]!);
  return a === b || f(a) === f(b);
};
const encPath = (p: string) => encodeURIComponent(p).replace(/%2F/g, '/');

/** Learns one template per shop from its links. */
export function learnTemplates(links: { shop: string; url: string }[]): Record<string, GoTemplate> {
  const keys = new Map<string, Map<string, number>>();
  const homes = new Map<string, Map<string, number>>();
  const doms = new Map<string, Set<string>>();
  const nets = new Map<string, Set<string>>();
  const bump = (m: Map<string, Map<string, number>>, shop: string, k: string) => {
    const x = m.get(shop) ?? new Map<string, number>();
    x.set(k, (x.get(k) ?? 0) + 1);
    m.set(shop, x);
  };
  for (const { shop, url } of links) {
    const h = hostOf(url);
    if (h) nets.set(shop, (nets.get(shop) ?? new Set()).add(h));
    const sp = splitLink(normNet(url));
    if (!sp) continue;
    bump(keys, shop, JSON.stringify([sp[0], sp[2]]));
    const ph = hostOf(sp[1]);
    if (ph) {
      bump(homes, shop, new URL(sp[1]).origin);
      doms.set(shop, (doms.get(shop) ?? new Set()).add(ph));
    }
  }
  const top = (m?: Map<string, number>) => [...(m ?? new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const out: Record<string, GoTemplate> = {};
  for (const shop of new Set([...nets.keys()])) {
    const [p, s] = JSON.parse(top(keys.get(shop)) ?? '["",""]') as [string, string];
    out[shop] = { p, s, h: top(homes.get(shop)) ?? '', d: [...(doms.get(shop) ?? [])].sort(), n: [...(nets.get(shop) ?? [])].sort() };
  }
  return out;
}

/** Local /go/ path for one link, or the original link when it cannot be reproduced exactly. */
export function goLink(shop: string, url: string, tpl: Record<string, GoTemplate>, st?: GoStats): string {
  const t = tpl[shop];
  if (!t || !/^[a-z0-9-]+$/.test(shop)) {
    if (st) st.kept++;
    return url;
  }
  const norm = normNet(url);
  const sp = splitLink(norm);
  if (sp && sp[0] === t.p && sp[2] === t.s) {
    const rel = t.h && sp[1].startsWith(t.h + '/') ? sp[1].slice(t.h.length) : sp[1];
    const path = `/go/${shop}/?u=${encPath(rel)}`;
    const back = resolveGo(new URL(path, 'https://x.invalid').searchParams, t);
    if (back && same(back, norm)) {
      if (st) st.u++;
      return path;
    }
  }
  const path = `/go/${shop}/?g=${encodeURIComponent(url)}`;
  const back = resolveGo(new URL(path, 'https://x.invalid').searchParams, t);
  if (back === url) {
    if (st) st.g++;
    return path;
  }
  if (st) st.kept++;
  return url;
}
