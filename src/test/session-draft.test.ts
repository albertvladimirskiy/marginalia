import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../data/db';
import { createDraft } from '../data/drafts';
import { ensureDraft } from '../features/session/actions';

const session = (id: string) => ({ id, date: '2026-12-01', kind: 'lesson' as const, step: 'draft' as const, study: [], usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, startedAt: 1 });

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('ensureDraft', () => {
  it('creates the draft once, even when called twice at the same time', async () => {
    await db.sessions.add(session('s1'));
    const make = () => createDraft('draft1', 'D1', { sessionId: 's1' });
    await Promise.all([ensureDraft('s1', 'draft1Id', make), ensureDraft('s1', 'draft1Id', make)]);
    expect(await db.drafts.where('sessionId').equals('s1').count()).toBe(1);
    expect((await db.sessions.get('s1'))?.draft1Id).toBeTruthy();
  });

  it('can be retried after a failed attempt', async () => {
    await db.sessions.add(session('s2'));
    await expect(ensureDraft('s2', 'draft1Id', async () => { throw new Error('disk full'); })).rejects.toThrow('disk full');
    expect((await db.sessions.get('s2'))?.draft1Id).toBeUndefined();
    await ensureDraft('s2', 'draft1Id', () => createDraft('draft1', 'D1', { sessionId: 's2' }));
    expect((await db.sessions.get('s2'))?.draft1Id).toBeTruthy();
    expect(await db.drafts.where('sessionId').equals('s2').count()).toBe(1);
  });

  it('does nothing when the session already has the draft', async () => {
    await db.sessions.add({ ...session('s3'), draft1Id: 'existing' });
    let called = false;
    await ensureDraft('s3', 'draft1Id', async () => { called = true; return createDraft('draft1', 'x'); });
    expect(called).toBe(false);
  });
});
