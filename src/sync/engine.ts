/**
 * One sync pass: pull what other devices pushed and merge it in, then push what changed here.
 * No React, no fetch: the transport and the settings store are injected, so two simulated
 * devices can be tested against the real Worker.
 */
import type { MarginaliaDB } from '../data/db';
import { uid } from '../data/db';
import type { Draft } from '../data/types';
import { countWords } from '../lib/words';
import { decide, worthKeeping } from './merge';
import {
  PUSH_MAX_BYTES, PUSH_MAX_ITEMS, SETTINGS_ID, SETTINGS_TABLE, SYNC_TABLES,
  changeKey, type Change, type SyncRequest, type SyncResponse, type SyncTable,
} from './protocol';
import type { SyncState } from './storage';

export interface SettingsPort {
  read(): { at: number; data: Record<string, unknown> };
  apply(data: Record<string, unknown>, at: number): void;
}

export interface SyncDeps {
  db: MarginaliaDB;
  post: (req: SyncRequest) => Promise<SyncResponse>;
  settings: SettingsPort;
}

export interface SyncReport {
  state: SyncState;
  pulled: number;
  pushed: number;
  /** Losing texts kept as "Recovered" drafts. */
  recovered: number;
  ai: boolean;
}

const isSyncTable = (t: string): t is SyncTable => (SYNC_TABLES as readonly string[]).includes(t);
const settingsKey = changeKey(SETTINGS_TABLE, SETTINGS_ID);

export async function syncOnce(deps: SyncDeps, state: SyncState): Promise<SyncReport> {
  const start = Date.now();
  let cursor = state.cursor;
  let pulled = 0;
  let recovered = 0;
  let ai: boolean;

  for (;;) {
    const res = await deps.post({ since: cursor, changes: [] });
    ai = res.ai;
    pulled += res.changes.length;
    recovered += await applyChanges(deps, res.changes);
    cursor = res.seq;
    if (!res.more) break;
  }

  const dirty = await collectDirty(deps, state.lastStart);
  let pushed = 0;
  for (const chunk of chunks(dirty)) {
    await deps.post({ changes: chunk });
    await deps.db.syncBase.bulkPut(chunk.map((c) => ({ key: changeKey(c.table, c.id), updatedAt: c.updatedAt })));
    pushed += chunk.length;
  }

  return { state: { cursor, lastStart: start, lastSyncAt: Date.now() }, pulled, pushed, recovered, ai };
}

/** True when something here has not been pushed yet. */
export async function hasUnsynced(deps: SyncDeps, state: SyncState): Promise<boolean> {
  return (await collectDirty(deps, state.lastStart)).length > 0;
}

/** Split into requests of bounded count and size. */
function chunks(all: Change[]): Change[][] {
  const out: Change[][] = [];
  let cur: Change[] = [];
  let bytes = 0;
  for (const c of all) {
    const size = JSON.stringify(c).length;
    if (cur.length && (cur.length >= PUSH_MAX_ITEMS || bytes + size > PUSH_MAX_BYTES)) {
      out.push(cur);
      cur = [];
      bytes = 0;
    }
    cur.push(c);
    bytes += size;
  }
  if (cur.length) out.push(cur);
  return out;
}

/**
 * Records written since the last complete sync, minus the ones whose current version is
 * already the base (they were just pulled). Seeds (stamp 0) never qualify.
 */
async function collectDirty(deps: SyncDeps, lastStart: number): Promise<Change[]> {
  const { db } = deps;
  const floor = Math.max(1, lastStart);
  const base = new Map((await db.syncBase.toArray()).map((b) => [b.key, b.updatedAt]));
  const out: Change[] = [];

  for (const name of SYNC_TABLES) {
    const rows = (await db.table(name).where('updatedAt').aboveOrEqual(floor).toArray()) as { id: string; updatedAt: number }[];
    for (const r of rows) {
      if (base.get(changeKey(name, r.id)) !== r.updatedAt) out.push({ table: name, id: r.id, updatedAt: r.updatedAt, deleted: false, data: r as unknown as Record<string, unknown> });
    }
  }
  for (const t of await db.tombstones.where('updatedAt').aboveOrEqual(floor).toArray()) {
    if (base.get(t.key) !== t.updatedAt) out.push({ table: t.table, id: t.id, updatedAt: t.updatedAt, deleted: true, data: null });
  }
  const s = deps.settings.read();
  if (s.at >= floor && base.get(settingsKey) !== s.at) out.push({ table: SETTINGS_TABLE, id: SETTINGS_ID, updatedAt: s.at, deleted: false, data: s.data });
  return out;
}

/** Merge a page of remote changes in one transaction. Returns how many recovered drafts it created. */
async function applyChanges(deps: SyncDeps, changes: Change[]): Promise<number> {
  const { db } = deps;
  let recovered = 0;
  const tables = [...SYNC_TABLES.map((t) => db.table(t)), db.tombstones, db.syncBase];
  await db.transaction('rw', tables, async () => {
    for (const c of changes) {
      if (c.table === SETTINGS_TABLE) await applySettings(deps, c);
      else if (isSyncTable(c.table)) recovered += await applyOne(db, c, c.table);
    }
  });
  return recovered;
}

async function applySettings({ db, settings }: SyncDeps, c: Change): Promise<void> {
  const local = settings.read().at;
  const base = (await db.syncBase.get(settingsKey))?.updatedAt;
  const d = decide(local > 0 ? local : undefined, base, c.updatedAt);
  if ((d === 'apply' || d === 'conflict-remote-wins') && c.data) settings.apply(c.data, c.updatedAt);
  if (d !== 'conflict-local-wins') await db.syncBase.put({ key: settingsKey, updatedAt: c.updatedAt });
}

async function applyOne(db: MarginaliaDB, c: Change, name: SyncTable): Promise<number> {
  const table = db.table(name);
  const key = changeKey(name, c.id);
  const [local, tomb, base] = await Promise.all([table.get(c.id), db.tombstones.get(key), db.syncBase.get(key)]);
  const localAt = local ? ((local as { updatedAt?: number }).updatedAt ?? 1) : tomb?.updatedAt;
  const d = decide(localAt, base?.updatedAt, c.updatedAt);

  if (d === 'skip') {
    await db.syncBase.put({ key, updatedAt: c.updatedAt });
    return 0;
  }
  if (d === 'conflict-local-wins') {
    // Keep what we have; it is pushed next. A draft's remote text is kept as a recovered copy.
    return name === 'drafts' ? recover(db, c.data?.text as string | undefined, (local as Draft | undefined)?.text, (c.data?.title as string) ?? 'Untitled') : 0;
  }

  let recovered = 0;
  if (d === 'conflict-remote-wins' && name === 'drafts' && local) {
    recovered = await recover(db, (local as Draft).text, c.deleted ? undefined : (c.data?.text as string | undefined), (local as Draft).title);
  }
  if (c.deleted) await table.delete(c.id);
  else if (c.data) await table.put(c.data);
  await db.tombstones.delete(key);
  await db.syncBase.put({ key, updatedAt: c.updatedAt });
  return recovered;
}

/** Keep the losing text as a draft of its own, when it differs from the winner. */
async function recover(db: MarginaliaDB, loser: string | undefined, winner: string | undefined, title: string): Promise<number> {
  if (!worthKeeping(loser, winner)) return 0;
  const now = Date.now();
  const text = loser!;
  await db.drafts.add({ id: uid(), kind: 'scratch', title: `Recovered: ${title}`, text, words: countWords(text), createdAt: now, updatedAt: now });
  return 1;
}
