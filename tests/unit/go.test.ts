import { describe, expect, it } from 'vitest';
import { goLink, learnTemplates, resolveGo, type GoStats } from '@/lib/affiliate/go';

const ap = (u: string) => `https://tracking.affiliateport.eu/click?o=776&a=5453&deep_link=${encodeURIComponent(u)}`;
const eh = (u: string) => `https://ehub.cz/system/scripts/click.php?a_aid=052443b7&a_bid=1a2b3c4d&desturl=${encodeURIComponent(u)}`;
const cj = (host: string, u: string, sku = '') => `https://www.${host}.com/click-101944984-15531118?url=${encodeURIComponent(u)}${sku}`;

const links = [
  { shop: 'smarty', url: ap('https://www.smarty.cz/Kingston-FURY-Beast-32GB-p123?x=1') },
  { shop: 'smarty', url: ap('https://www.smarty.cz/Patriot-Burst-p9') },
  { shop: 'bscom', url: eh('https://www.bscom.cz/ssd/abc-(1)') },
  { shop: 'allegro', url: cj('tkqlhce', 'https://allegro.cz/nabidka/rtx-5070-1') },
  { shop: 'allegro', url: cj('kqzyfj', 'https://allegro.cz/nabidka/ryzen-2', '&cjsku=99') },
];
const tpl = learnTemplates(links);
const q = (path: string) => new URL(path, 'https://slozpc.cz').searchParams;

describe('/go/ links: direct Alza links', () => {
  const alza = [{ shop: 'alza', url: 'https://www.alza.cz/amd-ryzen-5-9600x-d12482042.htm?idp=9648&banner_id=145718' }];
  it('uses the whole-link form and redirects only to www.alza.cz', () => {
    const t = learnTemplates(alza);
    const go = goLink('alza', alza[0]!.url, t);
    expect(go.startsWith('/go/alza/?g=')).toBe(true);
    expect(resolveGo(q(go), t['alza']!)).toBe(alza[0]!.url);
    expect(resolveGo(q('/go/alza/?g=' + encodeURIComponent('https://evil.example/?idp=9648')), t['alza']!)).toBeNull();
  });
});

describe('/go/ links', () => {
  it('rewrites every network link to a short local path that rebuilds the same link', () => {
    const st: GoStats = { u: 0, g: 0, kept: 0 };
    for (const l of links) {
      const go = goLink(l.shop, l.url, tpl, st);
      expect(go.startsWith(`/go/${l.shop}/?u=/`)).toBe(true);
      const back = resolveGo(q(go), tpl[l.shop]!)!;
      expect(back).toBeTruthy();
      if (l.shop !== 'allegro') expect(back).toBe(l.url);
      else expect(decodeURIComponent(back.split('url=')[1]!)).toBe(decodeURIComponent(l.url.split('url=')[1]!.replace(/&cjsku=.*$/, '')));
    }
    expect(st).toEqual({ u: 5, g: 0, kept: 0 });
  });
  it('is no open redirect', () => {
    expect(resolveGo(q('/go/smarty/?u=https://evil.example/x'), tpl.smarty!)).toBeNull();
    expect(resolveGo(q('/go/smarty/?g=https://evil.example/x'), tpl.smarty!)).toBeNull();
    // a path is always appended to the shop's own origin
    expect(decodeURIComponent(resolveGo(q('/go/smarty/?u=//evil.example/x'), tpl.smarty!)!)).toContain('deep_link=https://www.smarty.cz//evil.example/x');
    expect(resolveGo(q('/go/smarty/?g=javascript:alert(1)'), tpl.smarty!)).toBeNull();
    expect(resolveGo(q('/go/smarty/?u=@evil.example'), tpl.smarty!)).toBeNull();
  });
  it('keeps a link that follows another template as ?g= and unknown shops untouched', () => {
    const odd = 'https://tracking.affiliateport.eu/click?o=776&a=9999&deep_link=' + encodeURIComponent('https://www.smarty.cz/x');
    expect(goLink('smarty', odd, tpl).startsWith('/go/smarty/?g=')).toBe(true);
    expect(goLink('nope', odd, tpl)).toBe(odd);
  });
});
