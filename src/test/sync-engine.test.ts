import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import worker, { type Env } from '../../worker';
import { MarginaliaDB } from '../data/db';
import type { Draft } from '../data/types';
import { syncOnce, type SyncDeps } from '../sync/engine';
import type { SyncRequest, SyncResponse } from '../sync/protocol';
import { deleteRecord } from '../sync/stamp';
import { NEVER_SYNCED } from '../sync/storage';
import { makeD1 } from './d1';

const TOKEN = 'test-token-test-token-test-token';
const tick = () => new Promise((r) => setTimeout(r, 4)); // distinct updatedAt stamps
const hasD1 = (await makeD1()) !== null;

let env: Env;
let n = 0;
beforeEach(async () => {
  env = { DB: (await makeD1())!, SYNC_TOKEN: TOKEN };
});

/** One simulated device: its own IndexedDB, its own settings, talking to the shared Worker. */
function device(opts: { failOnPost?: (call: number) => boolean } = {}) {
  const db = new MarginaliaDB(`sync-dev-${Date.now()}-${n++}`);
  let state = NEVER_SYNCED;
  let settings: { at: number; data: Record<string, unknown> } = { at: 0, data: { name: '' } };
  let calls = 0;
  const post = async (req: SyncRequest): Promise<SyncResponse> => {
    if (opts.failOnPost?.(++calls)) throw new Error('network down');
    const res = await worker.fetch(new Request('https://w.example/sync', { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(req) }), env);
    return (await res.json()) as SyncResponse;
  };
  const deps: SyncDeps = { db, post, settings: { read: () => settings, apply: (data, at) => (settings = { at, data: { ...settings.data, ...data } }) } };
  return {
    db,
    get settings() { return settings; },
    setSettings(data: Record<string, unknown>) { settings = { at: Date.now(), data: { ...settings.data, ...data } }; },
    async sync() {
      const report = await syncOnce(deps, state);
      state = report.state;
      return report;
    },
    async draftNamed(id: string): Promise<Draft | undefined> { return db.drafts.get(id); },
    async recovered(): Promise<Draft[]> { return db.drafts.filter((d) => d.title.startsWith('Recovered:')).toArray(); },
  };
}

const newDraft = (id: string, text: string, extra: Partial<Draft> = {}): Draft => ({ id, kind: 'draft1', title: 'Essay', text, words: text.split(/\s+/).length, createdAt: Date.now(), updatedAt: Date.now(), ...extra });

describe.skipIf(!hasD1)('two devices', () => {
  it('carries a draft across, and neither side pushes it back', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'First words from the desktop.'));
    expect((await desktop.sync()).pushed).toBe(1);

    const pulled = await phone.sync();
    expect(pulled.pulled).toBe(1);
    expect(pulled.pushed).toBe(0);
    expect((await phone.draftNamed('x'))?.text).toBe('First words from the desktop.');

    // Neither side has anything new: the desktop sees its own push come back and does nothing with it.
    const again = await desktop.sync();
    expect(again.pushed).toBe(0);
    expect(await desktop.recovered()).toHaveLength(0);
    expect((await phone.sync()).pushed).toBe(0);
  });

  it('continues a draft across devices, each edit sequential', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'one'));
    await desktop.sync();
    await phone.sync();
    await tick();
    await phone.db.drafts.update('x', { text: 'one two' });
    await phone.sync();
    await desktop.sync();
    await tick();
    await desktop.db.drafts.update('x', { text: 'one two three' });
    await desktop.sync();
    await phone.sync();
    expect((await phone.draftNamed('x'))?.text).toBe('one two three');
    expect(await phone.recovered()).toHaveLength(0);
    expect(await desktop.recovered()).toHaveLength(0);
  });

  it('never loses either text when both edit the same draft offline (this side newer)', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'Original'));
    await desktop.sync();
    await phone.sync();

    await tick();
    await desktop.db.drafts.update('x', { text: 'Desktop edit' });
    await tick();
    await phone.db.drafts.update('x', { text: 'Phone edit, later' });

    await desktop.sync(); // pushes the earlier edit
    const r = await phone.sync(); // phone is newer: it wins, the desktop text is kept
    expect(r.recovered).toBe(1);
    await desktop.sync();

    for (const d of [desktop, phone]) {
      expect((await d.draftNamed('x'))?.text).toBe('Phone edit, later');
      const rec = await d.recovered();
      expect(rec).toHaveLength(1);
      expect(rec[0]?.text).toBe('Desktop edit');
    }
  });

  it('never loses either text when both edit the same draft offline (remote newer)', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'Original'));
    await desktop.sync();
    await phone.sync();

    await tick();
    await phone.db.drafts.update('x', { text: 'Phone edit, earlier' });
    await tick();
    await desktop.db.drafts.update('x', { text: 'Desktop edit, later' });

    await desktop.sync();
    const r = await phone.sync(); // phone is older: the desktop version is applied, the phone text is kept
    expect(r.recovered).toBe(1);
    await desktop.sync();

    for (const d of [desktop, phone]) {
      expect((await d.draftNamed('x'))?.text).toBe('Desktop edit, later');
      const rec = await d.recovered();
      expect(rec.map((x) => x.text)).toEqual(['Phone edit, earlier']);
    }
  });

  it('propagates a delete', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'Soon gone'));
    await desktop.sync();
    await phone.sync();
    await deleteRecord(desktop.db, 'drafts', 'x');
    await desktop.sync();
    await phone.sync();
    expect(await phone.draftNamed('x')).toBeUndefined();
    expect(await phone.recovered()).toHaveLength(0);
  });

  it('an edit made after a delete elsewhere brings the draft back', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'Keep me'));
    await desktop.sync();
    await phone.sync();
    await deleteRecord(desktop.db, 'drafts', 'x');
    await tick();
    await phone.db.drafts.update('x', { text: 'Keep me, edited after the delete' });
    await desktop.sync(); // delete reaches the server first
    await phone.sync(); // the phone's newer edit wins
    await desktop.sync();
    expect((await desktop.draftNamed('x'))?.text).toBe('Keep me, edited after the delete');
  });

  it('an edit made before a delete elsewhere is kept as a recovered draft', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.add(newDraft('x', 'Original'));
    await desktop.sync();
    await phone.sync();
    await tick();
    await phone.db.drafts.update('x', { text: 'Phone wrote more' });
    await tick();
    await deleteRecord(desktop.db, 'drafts', 'x');
    await desktop.sync();
    const r = await phone.sync();
    expect(r.recovered).toBe(1);
    expect(await phone.draftNamed('x')).toBeUndefined();
    expect((await phone.recovered())[0]?.text).toBe('Phone wrote more');
  });

  it('a fresh device keeps the real project edits: its untouched seed never overwrites them', async () => {
    const desktop = device();
    await desktop.db.projects.update('project-untitled-novel', { title: 'The Verdict', premise: 'Edited premise.' });
    await desktop.sync();

    const phone = device(); // brand new: seeds stamped 0
    expect((await phone.sync()).pushed).toBe(0);
    expect((await phone.db.projects.get('project-untitled-novel'))?.title).toBe('The Verdict');
    await desktop.sync();
    expect((await desktop.db.projects.get('project-untitled-novel'))?.premise).toBe('Edited premise.');
    expect(await phone.db.readingLog.count()).toBeGreaterThan(8); // seeds intact, not duplicated
  });

  it('keeps each device’s word counts, so the streak source sums rather than collides', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.wordLog.put({ id: '2026-12-01||desk', date: '2026-12-01', projectId: '', words: 400 });
    await phone.db.wordLog.put({ id: '2026-12-01||phon', date: '2026-12-01', projectId: '', words: 150 });
    await desktop.sync();
    await phone.sync();
    await desktop.sync();
    for (const d of [desktop, phone]) {
      const rows = await d.db.wordLog.where('date').equals('2026-12-01').toArray();
      expect(rows).toHaveLength(2);
      expect(rows.reduce((n, r) => n + r.words, 0)).toBe(550);
    }
  });

  it('syncs settings, the newer change winning', async () => {
    const desktop = device();
    const phone = device();
    desktop.setSettings({ name: 'Ada', intensity: 'blunt' });
    await desktop.sync();
    await phone.sync();
    expect(phone.settings.data).toMatchObject({ name: 'Ada', intensity: 'blunt' });

    await tick();
    phone.setSettings({ name: 'Ada L.' });
    await phone.sync();
    await desktop.sync();
    expect(desktop.settings.data.name).toBe('Ada L.');
  });

  it('pages through a large library in both directions', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.drafts.bulkAdd(Array.from({ length: 230 }, (_, i) => newDraft(`d${i}`, `text ${i}`)));
    expect((await desktop.sync()).pushed).toBe(230);
    const r = await phone.sync();
    expect(r.pulled).toBe(230);
    expect(await phone.db.drafts.count()).toBe(230);
  });

  it('survives a dropped connection mid-sync: nothing is lost or duplicated on retry', async () => {
    const desktop = device({ failOnPost: (call) => call === 3 }); // pull ok, first push ok, second push fails
    await desktop.db.drafts.bulkAdd(Array.from({ length: 120 }, (_, i) => newDraft(`d${i}`, `text ${i}`)));
    await expect(desktop.sync()).rejects.toThrow('network down');
    expect((await desktop.sync()).pushed).toBeGreaterThan(0);

    const phone = device();
    await phone.sync();
    expect(await phone.db.drafts.count()).toBe(120);
    expect(await phone.recovered()).toHaveLength(0);
  });

  it('syncs sessions, so an unfinished session resumes on the other device', async () => {
    const desktop = device();
    const phone = device();
    await desktop.db.sessions.add({ id: 's1', date: '2026-12-01', kind: 'lesson', lessonId: 'f-01', step: 'draft', study: ['a', 'b'], usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, startedAt: 1 });
    await desktop.sync();
    await phone.sync();
    expect((await phone.db.sessions.get('s1'))?.step).toBe('draft');
    await tick();
    await phone.db.sessions.update('s1', { step: 'feedback' });
    await phone.sync();
    await desktop.sync();
    expect((await desktop.db.sessions.get('s1'))?.step).toBe('feedback');
  });
});
