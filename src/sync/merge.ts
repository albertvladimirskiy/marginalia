/**
 * The merge rule, pure. Three versions are in play for one record:
 *  - remote: what another device pushed (`remoteAt`)
 *  - local: what this device holds now (`localAt`, undefined if it holds nothing)
 *  - base: the version this device last pushed or pulled (`baseAt`)
 * Local is "dirty" when it differs from base: this device edited it since it last synced.
 * A conflict is both sides changed since base. Newer `updatedAt` wins; for drafts the
 * engine keeps the losing text as a recovered copy, so a conflict never destroys writing.
 */
export type Decision =
  /** This device already holds this version (its own push, or applied before). */
  | 'skip'
  /** No local edits: take the remote version. */
  | 'apply'
  /** Both changed; the remote is newer. */
  | 'conflict-remote-wins'
  /** Both changed; this device's edit is newer and stays (it is pushed next). */
  | 'conflict-local-wins';

export function decide(localAt: number | undefined, baseAt: number | undefined, remoteAt: number): Decision {
  if (baseAt === remoteAt || localAt === remoteAt) return 'skip';
  // 0 is a seed that was never edited: it cannot hold changes worth protecting.
  const dirty = localAt !== undefined && localAt > 0 && localAt !== baseAt;
  if (!dirty) return 'apply';
  return remoteAt > localAt ? 'conflict-remote-wins' : 'conflict-local-wins';
}

const norm = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** True when the losing side's text is worth keeping as its own draft. */
export function worthKeeping(loser: string | undefined, winner: string | undefined): boolean {
  return norm(loser).length > 0 && norm(loser) !== norm(winner);
}
