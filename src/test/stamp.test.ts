import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { MarginaliaDB, db } from '../data/db';
import { createDraft, logWords, saveDraftText } from '../data/drafts';
import { deleteRecord } from '../sync/stamp';
import { getDeviceId } from '../sync/storage';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

const session = (id: string, extra = {}) => ({ id, date: '2026-12-01', kind: 'lesson' as const, step: 'warmup' as const, study: [], usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, startedAt: 1, ...extra });

describe('write stamping', () => {
  it('stamps new records and every later write, but leaves an explicit stamp alone', async () => {
    const before = Date.now();
    await db.sessions.add(session('a'));
    const created = (await db.sessions.get('a'))!.updatedAt!;
    expect(created).toBeGreaterThanOrEqual(before);

    await new Promise((r) => setTimeout(r, 5));
    await db.sessions.update('a', { step: 'lesson' });
    const updated = (await db.sessions.get('a'))!.updatedAt!;
    expect(updated).toBeGreaterThan(created);

    // put() of the whole object (stale stamp included) still counts as an edit
    await new Promise((r) => setTimeout(r, 5));
    const row = (await db.sessions.get('a'))!;
    await db.sessions.put({ ...row, step: 'study' });
    expect((await db.sessions.get('a'))!.updatedAt!).toBeGreaterThan(updated);

    // a writer that sets the stamp (a pull, a restore) keeps it
    await db.sessions.put({ ...row, step: 'draft', updatedAt: 1234 });
    expect((await db.sessions.get('a'))!.updatedAt).toBe(1234);
    await db.sessions.add(session('b', { updatedAt: 99 }));
    expect((await db.sessions.get('b'))!.updatedAt).toBe(99);
  });

  it('seeds are stamped 0: never edited', async () => {
    expect((await db.projects.toArray())[0]?.updatedAt).toBe(0);
    expect((await db.readingLog.toArray()).every((r) => r.updatedAt === 0)).toBe(true);
    await db.projects.update('project-untitled-novel', { title: 'Mine' });
    expect((await db.projects.get('project-untitled-novel'))!.updatedAt).toBeGreaterThan(0);
  });

  it('draft saves keep their own stamp', async () => {
    const d = await createDraft('draft1', 'T');
    await saveDraftText(d.id, 'hello there');
    const row = (await db.drafts.get(d.id))!;
    expect(row.updatedAt).toBeGreaterThanOrEqual(d.updatedAt);
  });
});

describe('saving over another device’s edit', () => {
  it('keeps the stored text in history when the saver wrote from an older copy', async () => {
    const d = await createDraft('draft1', 'T');
    await saveDraftText(d.id, 'original');
    // another device's edit arrives through sync
    await db.drafts.update(d.id, { text: 'edited elsewhere' });
    await saveDraftText(d.id, 'original plus my typing', { baseText: 'original' });
    expect((await db.drafts.get(d.id))?.text).toBe('original plus my typing');
    const kept = (await db.versions.where('draftId').equals(d.id).toArray()).map((v) => v.text);
    expect(kept).toContain('edited elsewhere');
  });

  it('adds no extra history when the stored text is what the saver last saw', async () => {
    const d = await createDraft('draft1', 'T');
    await saveDraftText(d.id, 'one');
    await saveDraftText(d.id, 'one two', { baseText: 'one' });
    await saveDraftText(d.id, 'one two three', { baseText: 'one two' });
    expect(await db.versions.where('draftId').equals(d.id).count()).toBe(1);
  });
});

describe('deletes and word rows', () => {
  it('deleteRecord leaves a tombstone', async () => {
    const d = await createDraft('scratch', 'x');
    await deleteRecord(db, 'drafts', d.id);
    expect(await db.drafts.get(d.id)).toBeUndefined();
    const t = await db.tombstones.get(`drafts|${d.id}`);
    expect(t?.table).toBe('drafts');
    expect(t!.updatedAt).toBeGreaterThan(0);
  });

  it('logs words into a row owned by this device', async () => {
    await logWords(40, '', '2026-12-01');
    await logWords(10, '', '2026-12-01');
    const rows = await db.wordLog.toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.id).toBe(`2026-12-01||${getDeviceId()}`);
    expect(rows[0]!.words).toBe(50);
  });
});

describe('upgrade from schema v1', () => {
  it('stamps rows that had no updatedAt', async () => {
    const name = 'migrate-test';
    await Dexie.delete(name);
    const old = new Dexie(name);
    old.version(1).stores({
      drafts: 'id, kind, createdAt, updatedAt, lessonId, sessionId, projectId',
      versions: '++id, draftId, savedAt',
      sessions: 'id, date, lessonId, completedAt',
      lessons: 'id',
      projects: 'id, createdAt',
      readingLog: 'id',
      wordLog: 'id, date, projectId',
    });
    await old.open();
    await old.table('sessions').add(session('old'));
    await old.table('lessons').add({ id: 'f-09', content: {}, generatedAt: 777, model: 'm' });
    old.close();

    const upgraded = new MarginaliaDB(name);
    await upgraded.open();
    expect((await upgraded.sessions.get('old'))!.updatedAt).toBeGreaterThan(0);
    expect((await upgraded.lessons.get('f-09'))!.updatedAt).toBe(777);
    upgraded.close();
    await Dexie.delete(name);
  });
});
