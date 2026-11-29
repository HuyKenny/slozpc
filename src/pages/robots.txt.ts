import type { APIRoute } from 'astro';
import { IS_PROD, SITE } from '@/lib/site';
import { isFixture } from '@/lib/data';

export const GET: APIRoute = () => {
  const body =
    IS_PROD && !isFixture()
      ? `User-agent: *\nAllow: /\nDisallow: /data/\nDisallow: /go/\n\nSitemap: ${SITE.url}/sitemap-index.xml\n`
      : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
