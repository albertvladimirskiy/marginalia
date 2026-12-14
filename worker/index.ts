/**
 * Marginalia's Cloudflare Worker: one bearer token (the SYNC_TOKEN secret) guards three things.
 *   GET  /ping                 checks the token, says whether mentor calls can be proxied
 *   POST /sync                 per-record store for the app's data (D1)
 *   POST /anthropic/v1/messages  forwards mentor calls to Anthropic with the key held here
 * The token travels as `Authorization: Bearer <token>` (the app and the Anthropic SDK both send it) or `x-api-key`.
 * Setup and deploy: README, "Sync between devices".
 */
import { MIN_TOKEN_LENGTH, PULL_LIMIT, SETTINGS_TABLE, SYNC_TABLES, type Change, type SyncRequest, type SyncResponse } from '../src/sync/protocol';

/** The slice of Cloudflare's D1 binding this Worker uses. */
export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T>(): Promise<{ results: T[] }>;
}
export interface D1Like {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown>;
}
export interface Env {
  DB: D1Like;
  SYNC_TOKEN?: string;
  ANTHROPIC_API_KEY?: string;
}

const UPSTREAM = 'https://api.anthropic.com';
const MAX_BODY = 6_000_000;
const MAX_CHANGES = 200;
const ALLOWED_TABLES = new Set<string>([...SYNC_TABLES, SETTINGS_TABLE]);

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS records (
     tbl TEXT NOT NULL, id TEXT NOT NULL, updated_at INTEGER NOT NULL,
     deleted INTEGER NOT NULL DEFAULT 0, data TEXT, seq INTEGER NOT NULL,
     PRIMARY KEY (tbl, id))`,
  'CREATE INDEX IF NOT EXISTS records_seq ON records (seq)',
];
const ready = new WeakMap<D1Like, Promise<unknown>>();
function ensureSchema(db: D1Like): Promise<unknown> {
  let p = ready.get(db);
  if (!p) {
    p = db.batch(SCHEMA.map((s) => db.prepare(s)));
    p.catch(() => ready.delete(db));
    ready.set(db, p);
  }
  return p;
}

// Last write wins per record; `seq` orders what clients pull. The guard keeps a stale push from overwriting a newer record.
const UPSERT = `INSERT INTO records (tbl, id, updated_at, deleted, data, seq)
  VALUES (?1, ?2, ?3, ?4, ?5, (SELECT COALESCE(MAX(seq), 0) + 1 FROM records))
  ON CONFLICT (tbl, id) DO UPDATE SET updated_at = excluded.updated_at, deleted = excluded.deleted, data = excluded.data, seq = excluded.seq
  WHERE excluded.updated_at >= records.updated_at`;

interface Row { tbl: string; id: string; updated_at: number; deleted: number; data: string | null; seq: number }

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function corsHeaders(req: Request): Record<string, string> {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': req.headers.get('access-control-request-headers') ?? 'authorization, content-type',
    'access-control-expose-headers': '*',
    'access-control-max-age': '86400',
  };
}

async function sha256(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}

/** Compares digests, so timing does not leak how much of a guessed token matched. */
async function authorized(req: Request, token: string): Promise<boolean> {
  const bearer = /^Bearer (.+)$/.exec(req.headers.get('authorization') ?? '')?.[1];
  const given = bearer ?? req.headers.get('x-api-key') ?? '';
  if (!given) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(token)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

function parseChanges(body: unknown): { since?: number; changes: Change[] } | string {
  const b = body as Partial<SyncRequest> | null;
  if (!b || typeof b !== 'object' || !Array.isArray(b.changes)) return 'Expected { since?, changes: [] }.';
  if (b.changes.length > MAX_CHANGES) return `At most ${MAX_CHANGES} changes per request.`;
  if (b.since !== undefined && (typeof b.since !== 'number' || !Number.isFinite(b.since) || b.since < 0)) return 'since must be a non-negative number.';
  for (const c of b.changes as Change[]) {
    const okShape = c && typeof c.table === 'string' && typeof c.id === 'string' && c.id.length > 0 && c.id.length <= 300 &&
      typeof c.updatedAt === 'number' && Number.isFinite(c.updatedAt) && c.updatedAt >= 0 && typeof c.deleted === 'boolean' &&
      (c.deleted ? c.data === null : typeof c.data === 'object' && c.data !== null);
    if (!okShape || !ALLOWED_TABLES.has(c.table)) return 'A change was malformed or named an unknown table.';
  }
  return { since: b.since, changes: b.changes as Change[] };
}

async function sync(env: Env, req: Request): Promise<Response> {
  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: 'Request too large.' }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: 'Body is not JSON.' }, 400);
  }
  const parsed = parseChanges(body);
  if (typeof parsed === 'string') return json({ error: parsed }, 400);

  await ensureSchema(env.DB);
  if (parsed.changes.length) {
    await env.DB.batch(parsed.changes.map((c) => env.DB.prepare(UPSERT).bind(c.table, c.id, c.updatedAt, c.deleted ? 1 : 0, c.deleted ? null : JSON.stringify(c.data))));
  }

  const out: SyncResponse = { seq: parsed.since ?? 0, changes: [], more: false, ai: Boolean(env.ANTHROPIC_API_KEY) };
  if (parsed.since !== undefined) {
    const { results } = await env.DB.prepare('SELECT tbl, id, updated_at, deleted, data, seq FROM records WHERE seq > ?1 ORDER BY seq LIMIT ?2').bind(parsed.since, PULL_LIMIT + 1).all<Row>();
    out.more = results.length > PULL_LIMIT;
    const page = results.slice(0, PULL_LIMIT);
    out.changes = page.map((r) => ({ table: r.tbl, id: r.id, updatedAt: r.updated_at, deleted: r.deleted === 1, data: r.data ? (JSON.parse(r.data) as Record<string, unknown>) : null }));
    out.seq = page.length ? page[page.length - 1]!.seq : parsed.since;
  }
  return json(out);
}

/** Only /v1/messages is forwarded, and only with this Worker's key: a leaked token cannot reach anything else of the account. */
async function proxy(env: Env, req: Request, url: URL): Promise<Response> {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'This Worker has no ANTHROPIC_API_KEY secret.' }, 503);
  if (url.pathname !== '/anthropic/v1/messages' || req.method !== 'POST') return json({ error: 'Not found.' }, 404);
  const headers = new Headers({ 'x-api-key': env.ANTHROPIC_API_KEY });
  for (const h of ['content-type', 'accept', 'anthropic-version', 'anthropic-beta']) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  const upstream = await fetch(`${UPSTREAM}${url.pathname.slice('/anthropic'.length)}${url.search}`, { method: 'POST', headers, body: await req.arrayBuffer() });
  const out = new Headers(upstream.headers);
  for (const h of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) out.delete(h);
  return new Response(upstream.body, { status: upstream.status, headers: out });
}

async function route(env: Env, req: Request): Promise<Response> {
  const url = new URL(req.url);
  const token = env.SYNC_TOKEN ?? '';
  if (token.length < MIN_TOKEN_LENGTH) return json({ error: `Set a SYNC_TOKEN secret of at least ${MIN_TOKEN_LENGTH} characters.` }, 503);
  if (!(await authorized(req, token))) return json({ error: 'Wrong or missing token.' }, 401);
  if (url.pathname === '/ping') return json({ ok: true, ai: Boolean(env.ANTHROPIC_API_KEY) });
  if (url.pathname === '/sync' && req.method === 'POST') return sync(env, req);
  if (url.pathname.startsWith('/anthropic/')) return proxy(env, req, url);
  return json({ error: 'Not found.' }, 404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const cors = corsHeaders(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res: Response;
    try {
      res = await route(env, req);
    } catch (e) {
      res = json({ error: e instanceof Error ? e.message : 'Worker error.' }, 500);
    }
    // Errors need CORS headers too, or the browser hides them behind a generic network failure.
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};
