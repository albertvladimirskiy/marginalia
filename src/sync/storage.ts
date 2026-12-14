/** Device-local sync state in localStorage, through the guarded helpers in lib/settings. */
import { useSyncExternalStore } from 'react';
import { read, write } from '../lib/settings';

export interface SyncLink {
  /** Worker origin, no trailing slash. */
  url: string;
  token: string;
  /** The Worker holds an Anthropic key and proxies mentor calls. */
  ai: boolean;
}

export interface SyncState {
  /** Server cursor: everything up to here has been pulled. */
  cursor: number;
  /** Start time of the last complete sync; later local edits are candidates to push. */
  lastStart: number;
  /** When the last complete sync finished (display only). */
  lastSyncAt: number | null;
}

export const NEVER_SYNCED: SyncState = { cursor: 0, lastStart: 0, lastSyncAt: null };

const LINK = 'marginalia.sync.link';
const STATE = 'marginalia.sync.state';
const DEVICE = 'marginalia.device';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function parse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

let memoryDevice: string | undefined;
/** A random id for this browser profile. It keeps each device's word counts in rows of their own. */
export function getDeviceId(): string {
  const stored = read(DEVICE);
  if (stored) return stored;
  memoryDevice ??= crypto.randomUUID().slice(0, 8);
  write(DEVICE, memoryDevice);
  return memoryDevice;
}

let linkCache: SyncLink | null | undefined;
export function getSyncLink(): SyncLink | null {
  if (linkCache === undefined) linkCache = parse<SyncLink>(read(LINK));
  return linkCache;
}
export function setSyncLink(link: SyncLink | null): void {
  linkCache = link;
  write(LINK, link ? JSON.stringify(link) : null);
  emit();
}
export function useSyncLink(): SyncLink | null {
  return useSyncExternalStore(subscribe, getSyncLink);
}

export function getSyncState(): SyncState {
  return { ...NEVER_SYNCED, ...(parse<Partial<SyncState>>(read(STATE)) ?? {}) };
}
export function setSyncState(state: SyncState): void {
  write(STATE, JSON.stringify(state));
  emit();
}
/** Forget what was synced, so the next sync reconciles everything from scratch. */
export function resetSyncState(): void {
  write(STATE, null);
  emit();
}
