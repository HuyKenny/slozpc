// The only dynamic route on the site. No free text, prices, tracking links or names from clients.
import { decodeBuild, encodeBuild } from '../src/lib/validation/share';
import { CAT, SLOTS } from '../src/lib/catalog/categories';

const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    },
  });
const fail = (status) => reply({ ok: false }, status);
const root = '/api/komunita/';
const origin = 'https://slozpc.cz';
const latest = `WITH recent AS (
  SELECT id,parts,created FROM builds WHERE created >= unixepoch()-2592000
  ORDER BY created DESC,id DESC LIMIT 24
) SELECT r.id,r.parts,r.created,COUNT(v.stars) AS count,ROUND(AVG(v.stars),1) AS rating
  FROM recent r LEFT JOIN votes v ON v.build=r.id
  GROUP BY r.id ORDER BY r.created DESC,r.id DESC`;

async function handle(request, env) {
  const { pathname } = new URL(request.url);
  const db = env.DB;
  if (pathname === root && request.method === 'GET') {
    const data = await db.prepare(latest).all();
    return reply(data.results);
  }
  if (request.method !== 'POST' || !['publish/', 'vote/', 'remove/'].includes(pathname.slice(root.length)) || !pathname.startsWith(root))
    return fail(404);
  if (request.headers.get('Origin') !== origin || request.headers.get('Content-Type')?.split(';')[0] !== 'application/json')
    return fail(403);
  const bytes = Number(request.headers.get('Content-Length'));
  if (!bytes || bytes > 2048) return fail(413);
  const { success } = await env.WRITES.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
  if (!success) return fail(429);
  const data = await request.json().catch(() => null);
  if (!data || typeof data.token !== 'string' || !idPattern.test(data.token)) return fail(400);
  const key = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.token));
  const visitor = btoa(String.fromCharCode(...new Uint8Array(key)));
  if (pathname === root + 'publish/') {
    if (typeof data.parts !== 'string') return fail(400);
    const items = decodeBuild(data.parts);
    if (
      !items.length ||
      encodeBuild(items) !== data.parts ||
      SLOTS.some((s) => s.required && !items.some((x) => x.slot === s.key)) ||
      !items.some((x) => x.slot === 'ssd' || x.slot === 'hdd')
    )
      return fail(400);
    const catalog = await env.SITE.fetch(origin + '/data/search.json');
    if (!catalog.ok) return fail(503);
    const slots = new Map((await catalog.json()).filter((x) => x[4] > 0).map((x) => [x[0], CAT[x[2]]?.slot]));
    if (items.some((x) => slots.get(x.id) !== x.slot)) return fail(422);
    const parts = encodeBuild(items.sort((a, b) => a.id.localeCompare(b.id)));
    const id = crypto.randomUUID();
    await db.batch([
      db.prepare('DELETE FROM builds WHERE created < unixepoch()-2592000'),
      db.prepare('INSERT OR IGNORE INTO builds(id,parts,author) VALUES(?,?,?)').bind(id, parts, visitor),
      db.prepare('DELETE FROM builds WHERE id IN (SELECT id FROM builds ORDER BY created DESC,id DESC LIMIT -1 OFFSET 250)'),
    ]);
    const result = await db.prepare('SELECT id,author FROM builds WHERE parts=?').bind(parts).first();
    if (!result || result.author !== visitor) return fail(409);
    return reply({ id: result.id });
  }
  if (typeof data.id !== 'string' || !idPattern.test(data.id)) return fail(400);
  if (pathname === root + 'remove/') {
    const res = await db.prepare('DELETE FROM builds WHERE id=? AND author=?').bind(data.id, visitor).run();
    return res.meta.changes ? reply({ ok: true }) : fail(404);
  }
  if (!Number.isInteger(data.stars) || data.stars < 1 || data.stars > 5) return fail(400);
  const res = await db
    .prepare(
      `INSERT INTO votes(build,voter,stars)
    SELECT id,?,? FROM builds WHERE id=? AND author<>? AND created >= unixepoch()-2592000
    ON CONFLICT(build,voter) DO UPDATE SET stars=excluded.stars`,
    )
    .bind(visitor, data.stars, data.id, visitor)
    .run();
  return res.meta.changes ? reply({ ok: true }) : fail(403);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch {
      return fail(503);
    }
  },
};
