import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker, { type Env } from '../../worker';
import type { Change, SyncResponse } from '../sync/protocol';
import { makeD1 } from './d1';

const TOKEN = 'test-token-test-token-test-token';
const d1 = await makeD1();

let env: Env;
beforeEach(async () => {
  env = { DB: (await makeD1())!, SYNC_TOKEN: TOKEN };
});
afterEach(() => vi.unstubAllGlobals());

const call = (path: string, init: RequestInit & { token?: string | null } = {}) => {
  const { token = TOKEN, ...rest } = init;
  const headers = new Headers(rest.headers);
  if (token) headers.set('authorization', `Bearer ${token}`);
  return worker.fetch(new Request(`https://w.example${path}`, { ...rest, headers }), env);
};
const post = (path: string, body: unknown) => call(path, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } });
const change = (id: string, updatedAt: number, data: Record<string, unknown> = { id, v: updatedAt }): Change => ({ table: 'drafts', id, updatedAt, deleted: false, data });
const sync = async (body: unknown) => (await (await post('/sync', body)).json()) as SyncResponse;

describe.skipIf(!d1)('worker: access', () => {
  it('refuses requests without the right token, and says so with CORS headers', async () => {
    for (const token of [null, 'wrong-token-wrong-token-wrong']) {
      const res = await call('/ping', { token });
      expect(res.status).toBe(401);
      expect(res.headers.get('access-control-allow-origin')).toBe('*');
    }
  });

  it('refuses to run with a missing or short token', async () => {
    env.SYNC_TOKEN = 'short';
    expect((await call('/ping')).status).toBe(503);
    env.SYNC_TOKEN = undefined;
    expect((await call('/ping', { token: 'anything' })).status).toBe(503);
  });

  it('answers a preflight, echoing the SDK headers, without a token', async () => {
    const res = await worker.fetch(new Request('https://w.example/anthropic/v1/messages', { method: 'OPTIONS', headers: { 'access-control-request-headers': 'x-api-key, x-stainless-lang, anthropic-beta' } }), env);
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-headers')).toBe('x-api-key, x-stainless-lang, anthropic-beta');
  });

  it('accepts the token as x-api-key too', async () => {
    expect((await call('/ping', { token: null, headers: { 'x-api-key': TOKEN } })).status).toBe(200);
  });

  it('pings, reporting whether it can proxy', async () => {
    expect(await (await call('/ping')).json()).toEqual({ ok: true, ai: false });
    env.ANTHROPIC_API_KEY = 'sk-ant-secret';
    expect(await (await call('/ping')).json()).toEqual({ ok: true, ai: true });
  });
});

describe.skipIf(!d1)('worker: sync store', () => {
  it('stores changes and returns them after a cursor, in order', async () => {
    const first = await sync({ since: 0, changes: [change('a', 10), change('b', 20)] });
    expect(first.changes.map((c) => c.id)).toEqual(['a', 'b']);
    expect(first.more).toBe(false);

    await sync({ changes: [change('c', 30)] });
    const next = await sync({ since: first.seq, changes: [] });
    expect(next.changes.map((c) => c.id)).toEqual(['c']);
    expect((await sync({ since: next.seq, changes: [] })).changes).toEqual([]);
  });

  it('keeps the newer write per record, whichever order they arrive in', async () => {
    await sync({ changes: [change('a', 200, { id: 'a', text: 'new' })] });
    await sync({ changes: [change('a', 100, { id: 'a', text: 'stale' })] });
    const { changes } = await sync({ since: 0, changes: [] });
    expect(changes).toHaveLength(1);
    expect(changes[0]!.data).toEqual({ id: 'a', text: 'new' });
  });

  it('stores deletions as tombstones that beat older edits', async () => {
    await sync({ changes: [change('a', 100)] });
    await sync({ changes: [{ table: 'drafts', id: 'a', updatedAt: 200, deleted: true, data: null }] });
    await sync({ changes: [change('a', 150)] });
    const { changes } = await sync({ since: 0, changes: [] });
    expect(changes[0]).toMatchObject({ id: 'a', deleted: true, data: null, updatedAt: 200 });
  });

  it('pages a long backlog with more=true until it is drained', async () => {
    await sync({ changes: Array.from({ length: 150 }, (_, i) => change(`d${i}`, i + 1)) });
    const page1 = await sync({ since: 0, changes: [] });
    expect(page1.changes).toHaveLength(100);
    expect(page1.more).toBe(true);
    const page2 = await sync({ since: page1.seq, changes: [] });
    expect(page2.changes).toHaveLength(50);
    expect(page2.more).toBe(false);
  });

  it('rejects malformed requests and unknown tables without storing anything', async () => {
    expect((await post('/sync', { changes: 'no' })).status).toBe(400);
    expect((await post('/sync', { changes: [{ table: 'sessions', id: 'x', updatedAt: 1, deleted: false, data: null }] })).status).toBe(400);
    expect((await post('/sync', { changes: [{ table: 'secrets', id: 'x', updatedAt: 1, deleted: false, data: {} }] })).status).toBe(400);
    expect((await post('/sync', { since: -1, changes: [] })).status).toBe(400);
    expect((await call('/sync', { method: 'POST', body: '{not json' })).status).toBe(400);
    expect((await sync({ since: 0, changes: [] })).changes).toEqual([]);
  });
});

describe.skipIf(!d1)('worker: mentor proxy', () => {
  it('forwards /v1/messages with the Worker key instead of the token, and streams the answer back', async () => {
    env.ANTHROPIC_API_KEY = 'sk-ant-secret';
    const upstream = vi.fn(async () => new Response('event: message_stop\n\n', { status: 200, headers: { 'content-type': 'text/event-stream', 'retry-after': '7', 'content-encoding': 'gzip' } }));
    vi.stubGlobal('fetch', upstream);

    const res = await call('/anthropic/v1/messages?beta=true', {
      method: 'POST', token: null, body: '{"model":"m"}',
      headers: { 'x-api-key': TOKEN, 'content-type': 'application/json', 'anthropic-version': '2023-06-01', 'anthropic-beta': 'x-beta', cookie: 'nope' },
    });
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('event: message_stop\n\n');
    expect(res.headers.get('retry-after')).toBe('7');
    expect(res.headers.get('content-encoding')).toBeNull();

    const [url, init] = upstream.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.anthropic.com/v1/messages?beta=true');
    const sent = new Headers(init.headers);
    expect(sent.get('x-api-key')).toBe('sk-ant-secret');
    expect(sent.get('anthropic-beta')).toBe('x-beta');
    expect(sent.get('cookie')).toBeNull();
    expect(JSON.stringify([...sent])).not.toContain(TOKEN);
  });

  it('forwards nothing but /v1/messages', async () => {
    env.ANTHROPIC_API_KEY = 'sk-ant-secret';
    const upstream = vi.fn();
    vi.stubGlobal('fetch', upstream);
    expect((await post('/anthropic/v1/organizations', {})).status).toBe(404);
    expect((await call('/anthropic/v1/messages')).status).toBe(404); // GET
    expect(upstream).not.toHaveBeenCalled();
  });

  it('says so when the Worker has no Anthropic key', async () => {
    expect((await post('/anthropic/v1/messages', {})).status).toBe(503);
  });
});
