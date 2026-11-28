import type { APIRoute, GetStaticPaths } from 'astro';
import { sitemapSets, urlset } from '@/lib/sitemap';

export const getStaticPaths: GetStaticPaths = async () => {
  const sets = await sitemapSets();
  return Object.entries(sets)
    .filter(([, v]) => v.length)
    .map(([set, urls]) => ({ params: { set }, props: { urls } }));
};
export const GET: APIRoute = ({ props }) => new Response(urlset(props.urls), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
