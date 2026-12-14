/** Wire format shared by the app and the Worker (worker/index.ts). Keep it dependency-free. */

/** Dexie tables that sync. `versions` stays on the device; it is a local safety net. */
export const SYNC_TABLES = ['drafts', 'sessions', 'lessons', 'projects', 'readingLog', 'wordLog'] as const;
export type SyncTable = (typeof SYNC_TABLES)[number];

/** Settings travel as one pseudo-record. */
export const SETTINGS_TABLE = 'settings';
export const SETTINGS_ID = 'main';

/** One record (or deletion) at one version. `updatedAt` is the writer's clock in ms. */
export interface Change {
  table: string;
  id: string;
  updatedAt: number;
  deleted: boolean;
  data: Record<string, unknown> | null;
}

/** `since` set: also return changes the server stored after that cursor. Omitted: push only. */
export interface SyncRequest {
  since?: number;
  changes: Change[];
}

export interface SyncResponse {
  /** Cursor to send as `since` next time. */
  seq: number;
  changes: Change[];
  /** More changes remain past this page. */
  more: boolean;
  /** The Worker holds an Anthropic key and will proxy mentor calls. */
  ai: boolean;
}

export const PULL_LIMIT = 100;
export const PUSH_MAX_ITEMS = 50;
/** Approximate JSON bytes per push request. */
export const PUSH_MAX_BYTES = 800_000;
/** The Worker refuses tokens shorter than this. */
export const MIN_TOKEN_LENGTH = 24;

export const changeKey = (table: string, id: string) => `${table}|${id}`;
