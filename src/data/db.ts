import Dexie, { type Table } from 'dexie';
import type { CachedLesson, Draft, Project, ReadingEntry, Session, SyncBase, Tombstone, Version, WordLogEntry } from './types';
import { seedProject, seedReadingLog } from './seed';
import { SYNC_TABLES } from '../sync/protocol';
import { installStamping } from '../sync/stamp';

export class MarginaliaDB extends Dexie {
  drafts!: Table<Draft, string>;
  versions!: Table<Version, number>;
  sessions!: Table<Session, string>;
  lessons!: Table<CachedLesson, string>;
  projects!: Table<Project, string>;
  readingLog!: Table<ReadingEntry, string>;
  wordLog!: Table<WordLogEntry, string>;
  /** Deletions not yet known to every device. Device-local sync bookkeeping. */
  tombstones!: Table<Tombstone, string>;
  /** The version of each record this device last pushed or pulled. Device-local sync bookkeeping. */
  syncBase!: Table<SyncBase, string>;

  constructor(name = 'marginalia') {
    super(name);
    this.version(1).stores({
      drafts: 'id, kind, createdAt, updatedAt, lessonId, sessionId, projectId',
      versions: '++id, draftId, savedAt',
      sessions: 'id, date, lessonId, completedAt',
      lessons: 'id',
      projects: 'id, createdAt',
      readingLog: 'id',
      wordLog: 'id, date, projectId',
    });
    // v2: every synced table carries an indexed `updatedAt`, plus the sync bookkeeping tables.
    this.version(2)
      .stores({
        sessions: 'id, date, lessonId, completedAt, updatedAt',
        lessons: 'id, updatedAt',
        projects: 'id, createdAt, updatedAt',
        readingLog: 'id, updatedAt',
        wordLog: 'id, date, projectId, updatedAt',
        tombstones: 'key, updatedAt',
        syncBase: 'key',
      })
      .upgrade(async (tx) => {
        const now = Date.now();
        for (const name of SYNC_TABLES) {
          await tx.table(name).toCollection().modify((r: { updatedAt?: number; generatedAt?: number }) => {
            if (r.updatedAt === undefined) r.updatedAt = name === 'lessons' ? (r.generatedAt ?? now) : now;
          });
        }
      });
    installStamping(this);
    this.on('populate', (tx) => {
      tx.table('projects').add(seedProject());
      tx.table('readingLog').bulkAdd(seedReadingLog());
    });
  }
}

export const db = new MarginaliaDB();

export const TABLES = ['drafts', 'versions', 'sessions', 'lessons', 'projects', 'readingLog', 'wordLog'] as const;
export type TableName = (typeof TABLES)[number];

export const uid = () => crypto.randomUUID();
