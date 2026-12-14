import { useSyncStatus } from '../../sync/runtime';
import { useSyncLink } from '../../sync/storage';
import { timeAgo } from '../../lib/dates';

/** A quiet footer note: sync state, and a pointer to recovered drafts after a conflict. */
export function SyncBadge() {
  const link = useSyncLink();
  const s = useSyncStatus();
  if (!link) return null;
  const text =
    s.phase === 'syncing' ? 'syncing'
    : s.phase === 'error' ? 'sync problem: see Settings'
    : s.phase === 'offline' ? 'offline: will sync later'
    : s.lastSyncAt ? `synced ${timeAgo(s.lastSyncAt)}` : 'not synced yet';
  return (
    <>
      {' · '}{s.phase === 'error' ? <a href="#/settings">{text}</a> : text}
      {s.recovered > 0 && <> · <a href="#/archive">{s.recovered} recovered {s.recovered === 1 ? 'draft' : 'drafts'}</a></>}
    </>
  );
}
