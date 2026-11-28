import type { APIRoute } from 'astro';
import { sitemapSets } from '@/lib/sitemap';
import { SITE } from '@/lib/site';

export const GET: APIRoute = async () => {
  const sets = await sitemapSets();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(sets)
    .filter((k) => sets[k]!.length)
    .map((k) => `<sitemap><loc>${SITE.url}/sitemap-${k}.xml</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
