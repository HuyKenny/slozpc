// Advertiser Lookup API (REST, XML). Used manually by `scripts/imports/cj-advertisers.ts` to list joined Czech programs.
// Joining a program happens in the CJ web interface only — never automated.
export const ADVERTISER_LOOKUP = 'https://advertiser-lookup.api.cj.com/v2/advertiser-lookup';

export interface AdvertiserRow {
  id: string;
  name: string;
  relationship: string;
  country: string;
}

export async function joinedAdvertisers(token: string, cid: string, fetchImpl: typeof fetch = fetch): Promise<AdvertiserRow[]> {
  const out: AdvertiserRow[] = [];
  for (let page = 1; page <= 20; page++) {
    const url = `${ADVERTISER_LOOKUP}?requestor-cid=${encodeURIComponent(cid)}&advertiser-ids=joined&records-per-page=100&page-number=${page}`;
    const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`advertiser-lookup HTTP ${res.status}`);
    const xml = await res.text();
    const rows = [...xml.matchAll(/<advertiser>([\s\S]*?)<\/advertiser>/g)].map((m) => {
      const t = (tag: string) => m[1]!.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1]?.trim() ?? '';
      return { id: t('advertiser-id'), name: t('advertiser-name'), relationship: t('relationship-status'), country: t('primary-country') || t('country') };
    });
    out.push(...rows);
    if (rows.length < 100) break;
  }
  return out;
}
