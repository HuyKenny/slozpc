import { describe, expect, it } from 'vitest';
import { Readable } from 'node:stream';
import { parseGoogleFeed, type GoogleItem } from '@/lib/affiliate/feeds/google';
import { affiliateLink, cleanShopUrl } from '@/lib/affiliate/links';
import { apLink } from '@/lib/affiliate/affiliateport/links';
import { alzaLink, isAlzaLink } from '@/lib/affiliate/alza/links';

const xml = `<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<item><g:id>1</g:id><title>Kingston FURY Beast 32GB DDR5</title><link>https://www.bscom.cz/a_d1/?utm_source=Google</link><description>&lt;b&gt;x&lt;/b&gt;</description>
<g:price>2 490 CZK</g:price><g:gtin>0740617331776</g:gtin><g:condition>new</g:condition><g:availability>in_stock</g:availability>
<g:shipping><g:country>CZ</g:country><g:price>99 CZK</g:price></g:shipping><g:shipping><g:country>CZ</g:country><g:price>69 CZK</g:price></g:shipping><g:shipping><g:country>SK</g:country><g:price>10 CZK</g:price></g:shipping></item>
<item><g:id>2</g:id><title>Evil</title><link>https://evil.example/x</link><g:price>100 CZK</g:price></item>
</channel></rss>`;

describe('Google feed parser', () => {
  it('reads items, cheapest CZ shipping, rejects foreign links', async () => {
    const out: GoogleItem[] = [];
    const r = await parseGoogleFeed(Readable.from([xml]), { shopDomain: 'bscom.cz', onItem: (i) => out.push(i) });
    expect(r.items).toBe(2);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: '1', price: 249000, gtin: '0740617331776', shipping: 6900, availability: 'in_stock', condition: 'new' });
  });
});

describe('affiliate links', () => {
  it('AffiliatePort deep link', () => expect(apLink('776', 'https://www.smarty.cz/x?a=1')).toBe('https://tracking.affiliateport.eu/click?o=776&a=5453&deep_link=https%3A%2F%2Fwww.smarty.cz%2Fx%3Fa%3D1'));
  it('rejects a bad offer id', () => expect(() => apLink('77a', 'https://x.cz')).toThrow());
  it('strips other channels’ tracking parameters', () => expect(cleanShopUrl('https://www.bscom.cz/a/?utm_source=Google&utm_medium=cpc&id=5')).toBe('https://www.bscom.cz/a/?id=5'));
  it('Alza link: replaces the feed owner’s partner parameters with ours', () => {
    const l = alzaLink('9648', '145718', 'https://www.alza.cz/amd-ryzen-5-9600x-d12482042.htm?idp=2729&banner_id=22435');
    expect(l).toBe('https://www.alza.cz/amd-ryzen-5-9600x-d12482042.htm?idp=9648&banner_id=145718');
    expect(isAlzaLink(l, '9648', '145718')).toBe(true);
    expect(isAlzaLink('https://www.alza.cz/x.htm?idp=2729&banner_id=22435', '9648', '145718')).toBe(false);
    expect(isAlzaLink('https://evil.cz/x.htm?idp=9648&banner_id=145718', '9648', '145718')).toBe(false);
    expect(() => alzaLink('9648', '145718', 'https://evil.cz/x.htm')).toThrow();
    expect(() => alzaLink('9648', '145718', 'http://www.alza.cz/x.htm')).toThrow();
    expect(affiliateLink({ network: 'alza', networkId: '9648', bannerId: '145718' }, 'https://www.alza.cz/p.htm?utm_source=x')).toBe('https://www.alza.cz/p.htm?idp=9648&banner_id=145718');
  });
  it('builds by network', () => {
    expect(affiliateLink({ network: 'affiliateport', networkId: '776' }, 'https://www.smarty.cz/p')).toContain('tracking.affiliateport.eu/click?o=776');
    expect(affiliateLink({ network: 'ehub', networkId: 'f4a2088a' }, 'https://www.bscom.cz/p')).toContain('a_bid=f4a2088a');
    expect(affiliateLink({ network: 'dognet', networkId: 'GqeO8G7R' }, 'https://www.tera.cz/p_d1.html')).toBe('https://go.dognet.com/?chid=GqeO8G7R&url=https%3A%2F%2Fwww.tera.cz%2Fp_d1.html');
  });
});
