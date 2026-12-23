/**
 * Runs sync in the browser: when to sync, the link flow, and a status the UI can show.
 * The merge itself is in engine.ts; this file only decides when, and over what transport.
 */
import { useSyncExternalStore } from 'react';
import { db } from '../data/db';
import { applyRemoteSettings, getSettings, settingsStamp, syncedSettings, updateSettings } from '../lib/settings';
import { hasUnsynced, syncOnce, type SettingsPort, type SyncDeps } from './engine';
import { MIN_TOKEN_LENGTH, type SyncRequest, type SyncResponse } from './protocol';
import { onLocalWrite } from './stamp';
import { getSyncLink, getSyncState, resetSyncState, setSyncLink, setSyncState, type SyncLink } from './storage';

export type SyncPhase = 'idle' | 'syncing' | 'offline' | 'error';
export interface SyncStatus {
  phase: SyncPhase;
  error: string | null;
  lastSyncAt: number | null;
  /** Conflicting edits kept as "Recovered" drafts since this page loaded. */
  recovered: number;
}

let status: SyncStatus = { phase: 'idle', error: null, lastSyncAt: getSyncState().lastSyncAt, recovered: 0 };
const listeners = new Set<() => void>();
function setStatus(patch: Partial<SyncStatus>): void {
  status = { ...status, ...patch };
  listeners.forEach((l) => l());
}
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => status);
}

class SyncError extends Error {
  constructor(public kind: 'offline' | 'auth' | 'server', message: string) {
    super(message);
  }
}

const OFFLINE_MESSAGE = 'Could not reach your sync Worker. Your writing is saved here and will sync when it is reachable.';

async function request(link: SyncLink, path: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${link.url}${path}`, { ...init, headers: { ...init.headers, authorization: `Bearer ${link.token}` }, signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new SyncError('offline', OFFLINE_MESSAGE);
  }
  if (res.status === 401) throw new SyncError('auth', 'The Worker rejected this device’s token. Copy a fresh link from a device that still syncs and link this one again in Settings.');
  if (res.status === 503) throw new SyncError('server', ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'The Worker is not set up yet.');
  if (!res.ok) throw new SyncError('server', `The Worker answered ${res.status}. Try again in a minute.`);
  return res;
}

const post = (link: SyncLink) => async (req: SyncRequest): Promise<SyncResponse> =>
  (await request(link, '/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req) })).json();

export const settingsPort: SettingsPort = {
  read: () => ({ at: settingsStamp(), data: syncedSettings() }),
  apply: applyRemoteSettings,
};

let running: Promise<void> | null = null;
let again = false;
/** True while a pass runs: its own writes must not schedule another pass. */
let busy = false;

/** Sync now. Never throws; the outcome is in useSyncStatus(). Calls during a pass queue one more pass. */
export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = pass().finally(() => {
    running = null;
    if (again) {
      again = false;
      void syncNow();
    }
  });
  return running;
}

async function pass(): Promise<void> {
  const link = getSyncLink();
  if (!link) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    setStatus({ phase: 'offline', error: OFFLINE_MESSAGE });
    return;
  }
  setStatus({ phase: 'syncing', error: null });
  busy = true;
  try {
    const deps: SyncDeps = { db, post: post(link), settings: settingsPort };
    const report = await syncOnce(deps, getSyncState());
    setSyncState(report.state);
    if (report.ai !== link.ai) setSyncLink({ ...link, ai: report.ai });
    setStatus({ phase: 'idle', error: null, lastSyncAt: report.state.lastSyncAt, recovered: status.recovered + report.recovered });
    busy = false; // writes from here on are the user's: let them schedule a pass
    if (await hasUnsynced(deps, report.state)) syncSoon();
  } catch (e) {
    const kind = e instanceof SyncError ? e.kind : 'server';
    setStatus({ phase: kind === 'offline' ? 'offline' : 'error', error: e instanceof Error ? e.message : 'Sync failed.' });
  } finally {
    busy = false;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** Throttled: the first write schedules a pass; further writes before it fires ride along. */
export function syncSoon(delayMs = 8000): void {
  if (!getSyncLink() || timer) return;
  timer = setTimeout(() => {
    timer = undefined;
    void syncNow();
  }, delayMs);
}

let started = false;
/** Install the triggers once: app open, writes, coming back to the tab, going online, and a slow poll. */
export function startSync(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  onLocalWrite(() => !busy && syncSoon());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
    else syncSoon(600); // leaving the app: push what was just written, if the browser lets it finish
  });
  window.addEventListener('online', () => void syncNow());
  setInterval(() => document.visibilityState === 'visible' && void syncNow(), 60_000);
  void syncNow();
}

// ---- Linking ----

/** Accepts `https://host`, `host.workers.dev`, trailing slashes; plain http only for localhost. */
export function normalizeWorkerUrl(raw: string): string | null {
  let s = raw.trim().replace(/\/+$/, '');
  if (!s) return null;
  if (!/^[a-z]+:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null;
    return u.origin;
  } catch {
    return null;
  }
}

/** Pull the Worker address and token out of a link made by another device. */
export function parseLinkText(text: string): { url: string; token: string } | null {
  const q = text.split('#/link?')[1];
  if (!q) return null;
  const p = new URLSearchParams(q);
  const url = p.get('u');
  const token = p.get('t');
  return url && token ? { url, token } : null;
}

export function buildLink(link: SyncLink): string {
  return `${location.origin}${location.pathname}#/link?u=${encodeURIComponent(link.url)}&t=${encodeURIComponent(link.token)}`;
}

/** Check the Worker and token, save the link, and run the first sync. Throws a readable Error. */
export async function linkDevice(rawUrl: string, rawToken: string): Promise<void> {
  const url = normalizeWorkerUrl(rawUrl);
  const token = rawToken.trim();
  if (!url) throw new Error('The Worker address should look like https://marginalia-sync.yourname.workers.dev');
  if (token.length < MIN_TOKEN_LENGTH) throw new Error(`The token is at least ${MIN_TOKEN_LENGTH} characters. Paste it exactly as you created it.`);

  const probe: SyncLink = { url, token, ai: false };
  const ping = (await (await request(probe, '/ping', {})).json().catch(() => null)) as { ok?: boolean; ai?: boolean } | null;
  if (!ping?.ok) throw new Error('That address answered, but it is not a Marginalia Worker.');

  await db.transaction('rw', [db.syncBase, db.tombstones], async () => {
    await db.syncBase.clear();
    await db.tombstones.clear();
  });
  resetSyncState();
  setSyncLink({ url, token, ai: Boolean(ping.ai) });
  // Settings made before linking were never stamped; stamp them so they travel too.
  if (getSettings().onboarded && getSettings().syncAt === 0) updateSettings({ syncAt: Date.now() });

  await syncNow();
  if (status.phase === 'error' || status.phase === 'offline') throw new Error(`Linked, but the first sync failed: ${status.error}`);
}

/** Stop syncing on this device. Its pages stay; nothing is deleted anywhere. */
export async function unlinkDevice(): Promise<void> {
  setSyncLink(null);
  resetSyncState();
  await db.transaction('rw', [db.syncBase, db.tombstones], async () => {
    await db.syncBase.clear();
    await db.tombstones.clear();
  });
  setStatus({ phase: 'idle', error: null, lastSyncAt: null, recovered: 0 });
}
