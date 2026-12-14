import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import worker, { type Env } from '../../worker';
import { callModel, hasKey } from '../ai/client';
import { setSyncLink } from '../sync/storage';
import { makeD1 } from './d1';

const TOKEN = 'test-token-test-token-test-token';
const WORKER = 'https://marginalia-sync.example.workers.dev';
const hasD1 = (await makeD1()) !== null;

const sse = (text: string) =>
  [
    ['message_start', { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 12, output_tokens: 1 } } }],
    ['content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } }],
    ['content_block_stop', { type: 'content_block_stop', index: 0 }],
    ['message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 7 } }],
    ['message_stop', { type: 'message_stop' }],
  ].map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join('');

let env: Env;
let upstream: Mock<(url: string, init?: RequestInit) => Promise<Response>>;
beforeEach(async () => {
  env = { DB: (await makeD1())!, SYNC_TOKEN: TOKEN, ANTHROPIC_API_KEY: 'sk-ant-real-secret' };
  upstream = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => new Response(sse('Read it aloud.'), { headers: { 'content-type': 'text/event-stream' } }));
  vi.stubGlobal('navigator', { onLine: true });
  // The browser talks to the Worker; the Worker talks to a fake Anthropic.
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init);
    return req.url.startsWith(WORKER) ? worker.fetch(req, env) : upstream(req.url, init);
  });
});
afterEach(() => {
  setSyncLink(null);
  vi.unstubAllGlobals();
});

describe.skipIf(!hasD1)('mentor calls through the Worker', () => {
  it('is available when linked to a Worker that holds a key, and not otherwise', () => {
    expect(hasKey()).toBe(false);
    setSyncLink({ url: WORKER, token: TOKEN, ai: false });
    expect(hasKey()).toBe(false);
    setSyncLink({ url: WORKER, token: TOKEN, ai: true });
    expect(hasKey()).toBe(true);
  });

  it('runs a streamed call end to end: Anthropic sees only the Worker key, never the token', async () => {
    setSyncLink({ url: WORKER, token: TOKEN, ai: true });
    const deltas: string[] = [];
    const result = await callModel({ model: 'claude-sonnet-5-5', system: 'sys', messages: [{ role: 'user', content: 'hi' }], onText: (d) => deltas.push(d) });

    expect(result.text).toBe('Read it aloud.');
    expect(deltas.join('')).toBe('Read it aloud.');
    expect(result.usage.inputTokens).toBe(12);

    const [url, init] = upstream.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/^https:\/\/api\.anthropic\.com\/v1\/messages/);
    const headers = new Headers(init.headers);
    expect(headers.get('x-api-key')).toBe('sk-ant-real-secret');
    expect(JSON.stringify([...headers])).not.toContain(TOKEN);
    expect(JSON.parse(new TextDecoder().decode(init.body as ArrayBuffer))).toMatchObject({ model: 'claude-sonnet-5-5', stream: true });
  });

  it('explains a rejected token in terms of the Worker, not an API key', async () => {
    setSyncLink({ url: WORKER, token: 'a-different-token-a-different-token', ai: true });
    await expect(callModel({ model: 'claude-sonnet-5-5', system: 's', messages: [{ role: 'user', content: 'hi' }] })).rejects.toThrow(/sync Worker rejected this device/);
    expect(upstream).not.toHaveBeenCalled();
  });
});
