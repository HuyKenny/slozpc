import { test, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../../community/worker.mjs';

const origin = 'https://slozpc.cz';
const root = origin + '/api/komunita/';
const parts = 'cpu.cpu000~motherboard.board0~case.case00~psu.supply~ram.ram000~ssd.drive0';
function service() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('community/schema.sql', 'utf8'));
  const env = {
    DB: {
      prepare(source) {
        const statement = sql.prepare(source);
        let args = [];
        return {
          bind(...values) {
            args = values;
            return this;
          },
          first: () => statement.get(...args),
          all: () => ({ results: statement.all(...args) }),
          run: () => ({ meta: statement.run(...args) }),
        };
      },
      batch: (stmts) => stmts.map((stmt) => stmt.run()),
    },
    SITE: {
      fetch: () =>
        Response.json(
          parts.split('~').map((x) => {
            const [cat, id] = x.split('.');
            return [id, 'label', cat, 'slug', 10000];
          }),
        ),
    },
    WRITES: { limit: () => ({ success: true }) },
  };
  return async (action = '', data, source = origin) => {
    const body = JSON.stringify(data);
    return worker.fetch(
      new Request(
        (action.startsWith('/') ? origin : root) + (action ? action + '/' : ''),
        body
          ? {
              method: 'POST',
              body,
              headers: {
                'Content-Length': String(body.length),
                'Content-Type': 'application/json',
                Origin: source,
              },
            }
          : undefined,
      ),
      env,
    );
  };
}
test('community rejects incomplete, malformed, unknown and cross-origin submissions', async () => {
  const call = service();
  const token = crypto.randomUUID();
  expect((await call('publish', { parts, token }, 'https://example.com')).status).toBe(403);
  expect((await call('publish', { parts: 'cpu.cpu000', token })).status).toBe(400);
  expect((await call('publish', { parts: parts + '~cpu.cpu000', token })).status).toBe(400);
  expect((await call('publish', { parts: parts.replace('board0', 'wrong0'), token })).status).toBe(422);
  expect(await (await call()).json()).toEqual([]);
});
test('community deduplication, editable votes, author-only removal and cascading deletion', async () => {
  const call = service();
  const author = crypto.randomUUID(),
    token = crypto.randomUUID();
  const { id } = await (await call('publish', { parts, token: author })).json();
  expect(id).toBeTruthy();
  expect((await call('publish', { parts: parts.split('~').reverse().join('~'), token })).status).toBe(409);
  expect((await call('vote', { id, token: author, stars: 5 })).status).toBe(403);
  expect((await call('vote', { id, token, stars: 6 })).status).toBe(400);
  for (const stars of [3, 5]) expect((await call('vote', { id, token, stars })).status).toBe(200);
  const recent = await (await call()).json();
  expect(recent).toMatchObject([{ id, rating: 5, count: 1 }]);
  expect(recent[0]).not.toHaveProperty('author');
  expect((await call('remove', { id, token })).status).toBe(404);
  expect((await call('remove', { id, token: author })).status).toBe(200);
  expect(await (await call()).json()).toEqual([]);
});

test('community search requires explicit permission, three voters, 4/5 and a live post', async () => {
  const call = service();
  const token = crypto.randomUUID();
  const { id } = await (await call('publish', { parts, token })).json();
  const path = '/komunita/sestavy/' + id;
  const voters = Array.from({ length: 3 }, () => crypto.randomUUID());
  for (const key of voters) await call('vote', { id, token: key, stars: 4 });
  expect(await (await call('vyber')).json()).toEqual([]);
  expect((await call('publish', { parts, token: voters[0], indexable: 1 })).status).toBe(409);
  expect((await call(path)).status).toBe(410);
  await call('publish', { parts, token, indexable: 1 });
  expect(await (await call('vyber')).json()).toMatchObject([{ id, rating: 4, count: 3 }]);
  expect((await call(path)).status).toBe(200);
  await call('vote', { id, token: voters[0], stars: 3 });
  expect((await call(path)).status).toBe(410);
  await call('vote', { id, token: voters[0], stars: 5 });
  await call('remove', { id, token });
  expect((await call(path)).status).toBe(410);
  expect(await (await call('vyber')).json()).toEqual([]);
});
