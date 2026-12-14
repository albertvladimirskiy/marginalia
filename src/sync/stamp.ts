import type { MarginaliaDB } from '../data/db';
import { SYNC_TABLES, changeKey, type SyncTable } from './protocol';

type Listener = () => void;
const listeners = new Set<Listener>();
/** Called after any local write to a synced table. Returns an unsubscribe. */
export function onLocalWrite(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const notify = () => listeners.forEach((l) => l());

/**
 * Every write to a synced table carries `updatedAt`, the clock the merge compares.
 * Writers that set it themselves (drafts, restored or pulled records) keep their value;
 * every other write is stamped here, so no call site has to remember.
 * A seed row is stamped 0 on purpose: 0 means "never edited", so a fresh device's
 * untouched seed can never overwrite a real edit made elsewhere.
 */
export function installStamping(db: MarginaliaDB): void {
  for (const name of SYNC_TABLES) {
    const table = db.table(name);
    table.hook('creating', function (_key, obj) {
      const o = obj as { updatedAt?: number };
      if (o.updatedAt === undefined) o.updatedAt = Date.now();
      this.onsuccess = notify;
    });
    table.hook('updating', function (mods) {
      this.onsuccess = notify;
      return 'updatedAt' in (mods as object) ? undefined : { updatedAt: Date.now() };
    });
  }
}

/**
 * Delete a record of a synced table and remember that it was deleted, so the deletion
 * reaches the other devices. Every delete of a synced table must go through here.
 */
export async function deleteRecord(db: MarginaliaDB, name: SyncTable, id: string): Promise<void> {
  await db.transaction('rw', [db.table(name), db.tombstones], async () => {
    await db.table(name).delete(id);
    await db.tombstones.put({ key: changeKey(name, id), table: name, id, updatedAt: Date.now() });
  });
  notify();
}
