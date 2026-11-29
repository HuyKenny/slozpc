import type { APIRoute } from 'astro';
import { SITE } from '@/lib/site';

/** RFC 9116 contact for security reports. Expires is recomputed on every build (nightly), one year ahead. */
export const GET: APIRoute = () => {
  const expires = new Date(Date.now() + 365 * 86_400_000).toISOString().replace(/\.\d+Z$/, 'Z');
  const body = `Contact: mailto:${SITE.email}\nExpires: ${expires}\nPreferred-Languages: cs, en\nCanonical: ${SITE.url}/.well-known/security.txt\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
