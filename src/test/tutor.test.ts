import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../data/db';
import { DIMENSIONS } from '../ai/dimensions';
import type { Feedback } from '../ai/schemas';
import type { LessonContent } from '../data/types';

// The model is faked; everything else (prompts, context, verification) is real.
const calls: { system: string; messages: { role: string; content: string }[] }[] = [];
let replies: string[] = [];
vi.mock('../ai/client', () => ({
  jsonFormat: async () => ({ type: 'json_schema', schema: {} }),
  callModel: async (o: { system: string; messages: { role: string; content: string }[] }) => {
    calls.push({ system: o.system, messages: o.messages });
    return { text: replies.shift() ?? '{}' };
  },
}));
const { getFeedback, judgeImitation } = await import('../ai/tutor');
const { updateSettings } = await import('../lib/settings');

const DRAFT = 'The rain stopped. Mara stood at the window and she felt the cold. She saw the kettle. She felt tired.';
const lesson = {
  id: 'f-03', track: 'foundations', masterLens: 'Hemingway', title: 'Verbs', hook: '', body: '', modelPassage: { text: '', source: '' },
  questions: ['What does the verb do?'], exercise: { prompt: 'Write.', constraints: ['No sentence longer than 20 words.'], minWords: 50, maxWords: 200 },
  rubric: ['Verb strength', 'Rhythm', 'Economy', 'Clarity'], pitfalls: ['a', 'b', 'c'], microConstraint: null,
} as LessonContent;

const feedback = (quote: string, evidence: string): Feedback => ({
  reader_response: 'r',
  strongest_moment: { quote, reason: 'because' },
  priorities: [{ issue: 'Filter words', evidence, why_it_matters: 'w', technique_to_apply: 't', micro_example: 'm' }],
  revision_challenge: 'c',
  scores: ['a', 'b', 'c', 'd'].map((criterion) => ({ criterion, score: 3, justification: 'j' })),
  dimensions: DIMENSIONS.map((dimension) => ({ dimension, score: 3, note: 'n' })),
  weakness_tags: ['filter-words'],
  follow_through: null,
  next_step: 'n',
});
const reply = (f: Feedback) => JSON.stringify(f);

beforeEach(async () => {
  await db.delete();
  await db.open();
  calls.length = 0;
  replies = [];
  updateSettings({ profile: 'I write about my grandmother’s kitchen.', focus: '' });
});

describe('getFeedback', () => {
  it('gives the mentor measured facts, the profile, the warm-up and the study answers', async () => {
    replies = [reply(feedback('The rain stopped.', 'She felt tired.'))];
    const r = await getFeedback(lesson, DRAFT, { min: 50, max: 200 }, { warmup: 'I woke up and wrote about rain.', study: [{ question: 'What does the verb do?', answer: 'It carries the action.' }] });
    expect(r).toMatchObject({ ok: true, unverified: [] });
    expect(calls).toHaveLength(1);
    const { system, messages } = calls[0]!;
    const user = messages[0]!.content;
    expect(system).toContain('my grandmother’s kitchen');
    expect(system).not.toContain('finance major');
    expect(system).toContain('Dimension anchors');
    expect(system).toContain('concreteness');
    expect(user).toContain('<measured_facts>');
    expect(user).toContain('Filter words (saw, heard, felt'); // the count itself: 3 of them in DRAFT
    expect(user).toMatch(/Filter words[^\n]*: 3\./);
    expect(user).toContain('<warmup_freewrite>\nI woke up and wrote about rain.');
    expect(user).toContain('A: It carries the action.');
    expect(user).not.toContain('<previous_scores>');
  });

  it('includes the standing focus (with its measured history) and the last commitment', async () => {
    const old = { id: 'o1', date: '2026-11-01', kind: 'lesson' as const, step: 'done' as const, study: [], draft1Id: 'dd', usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, startedAt: 1, completedAt: 2, reflection: 'Tomorrow I will cut every "felt".', feedback1: { ok: true as const, data: feedback('x', 'y') } };
    await db.sessions.add(old);
    await db.drafts.add({ id: 'dd', kind: 'draft1', title: 'old', text: 'She felt cold. She felt old. She saw it.', words: 9, createdAt: 1, updatedAt: 1 });
    updateSettings({ focus: 'filter-words', focusSince: '2026-11-01' });
    replies = [reply(feedback('The rain stopped.', 'She felt tired.'))];
    await getFeedback(lesson, DRAFT, { min: 50, max: 200 });
    const user = calls[0]!.messages[0]!.content;
    expect(user).toContain('<standing_focus>Filter words (saw, felt, noticed) (chosen by the student)');
    expect(user).toContain('oldest first: 33.3');
    expect(user).toContain('<last_commitment>2026-11-01: Tomorrow I will cut every "felt".');
  });

  it('snaps near-miss quotes to the draft and makes no second call', async () => {
    replies = [reply(feedback('the rain stopped.', 'she FELT tired'))];
    const r = await getFeedback(lesson, DRAFT, { min: 50, max: 200 });
    expect(calls).toHaveLength(1);
    expect(r).toMatchObject({ ok: true, unverified: [], data: { strongest_moment: { quote: 'The rain stopped.' } } });
    if (r.ok) expect(r.data.priorities[0]!.evidence).toBe('She felt tired');
  });

  it('asks once for the quotes that are not in the draft, and keeps the corrected answer', async () => {
    replies = [reply(feedback('The rain stopped.', 'She was overcome with grief')), reply(feedback('The rain stopped.', 'She felt tired.'))];
    const r = await getFeedback(lesson, DRAFT, { min: 50, max: 200 });
    expect(calls).toHaveLength(2);
    expect(calls[1]!.messages.at(-1)!.content).toContain('She was overcome with grief');
    expect(calls[1]!.messages.at(-1)!.content).toContain('word for word');
    expect(r).toMatchObject({ ok: true, unverified: [] });
  });

  it('flags what is still not in the draft after the one repair, instead of failing', async () => {
    replies = [reply(feedback('The rain stopped.', 'invented words')), reply(feedback('The rain stopped.', 'more invented words'))];
    const r = await getFeedback(lesson, DRAFT, { min: 50, max: 200 });
    expect(calls).toHaveLength(2);
    expect(r).toMatchObject({ ok: true, unverified: ['invented words'] });
  });
});

describe('judgeImitation', () => {
  const master = { id: 'm', name: 'Hemingway', method: 'plain words', avoid: 'x' } as unknown as Parameters<typeof judgeImitation>[0];
  const ATTEMPT = 'The lamps went on one by one. Nobody spoke.';
  const judgment = (evidence: string) => JSON.stringify({ technique_captured: 'yes', evidence, copying_risk: 'low', copying_note: 'n', advice: 'a', score: 4 });

  it('accepts a verbatim quote in one call', async () => {
    replies = [judgment('Nobody spoke.')];
    expect(await judgeImitation(master, 'plain words', ATTEMPT)).toMatchObject({ ok: true, unverified: [] });
    expect(calls).toHaveLength(1);
  });

  it('asks once for a repair when the quote is not in the attempt, and flags it if still wrong', async () => {
    replies = [judgment('a made-up line'), judgment('another made-up line')];
    const r = await judgeImitation(master, 'plain words', ATTEMPT);
    expect(calls).toHaveLength(2);
    expect(r).toMatchObject({ ok: true, unverified: ['a made-up line'] });
  });
});
