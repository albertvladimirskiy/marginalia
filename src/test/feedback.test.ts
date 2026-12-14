import { describe, expect, it, vi } from 'vitest';
import { FeedbackSchema, Round2Schema } from '../ai/schemas';
import { DIMENSIONS } from '../ai/dimensions';
import { getStructured, parseStructured } from '../ai/structured';

const valid = {
  reader_response: 'The kitchen pulled me in. I drifted in the middle paragraph when the mother appears.',
  strongest_moment: { quote: 'The kettle ticked as it cooled.', reason: 'A sound that measures time passing without saying so.' },
  priorities: [
    {
      issue: 'Abstract summary replaces the moment',
      evidence: 'I felt an overwhelming sense of loss.',
      why_it_matters: 'The reader is told the feeling and given nothing to feel it about.',
      technique_to_apply: 'Concrete over abstract: show the object that holds the loss.',
      micro_example: 'Her coat was still on the hook.',
    },
  ],
  revision_challenge: 'Cut every sentence that names an emotion.',
  scores: [
    { criterion: 'Concreteness', score: 3, justification: 'Strong in the opening, abstract at the end.' },
    { criterion: 'Verb strength', score: 2, justification: 'Mostly was/were.' },
    { criterion: 'Rhythm', score: 3, justification: 'Some variation.' },
    { criterion: 'Economy', score: 3, justification: 'Some padding.' },
  ],
  dimensions: DIMENSIONS.map((dimension) => ({ dimension, score: 3, note: 'Competent.' })),
  weakness_tags: ['abstraction', 'telling-not-showing'],
  follow_through: null as string | null,
  next_step: 'Revise the last paragraph around one object.',
};

describe('feedback schema', () => {
  it('accepts a valid feedback object', () => {
    expect(FeedbackSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects more than three priorities, out-of-range scores, and unknown tags', () => {
    const p = valid.priorities[0]!;
    expect(FeedbackSchema.safeParse({ ...valid, priorities: [p, p, p, p] }).success).toBe(false);
    expect(FeedbackSchema.safeParse({ ...valid, scores: valid.scores.map((s) => ({ ...s, score: 6 })) }).success).toBe(false);
    expect(FeedbackSchema.safeParse({ ...valid, weakness_tags: ['laziness'] }).success).toBe(false);
  });

  it('requires every fixed dimension exactly once', () => {
    expect(FeedbackSchema.safeParse({ ...valid, dimensions: valid.dimensions.slice(1) }).success).toBe(false);
    expect(FeedbackSchema.safeParse({ ...valid, dimensions: [...valid.dimensions, valid.dimensions[0]] }).success).toBe(false);
    expect(FeedbackSchema.safeParse({ ...valid, dimensions: valid.dimensions.map((d, i) => (i === 0 ? { ...d, dimension: 'charm' } : d)) }).success).toBe(false);
    expect(FeedbackSchema.safeParse({ ...valid, follow_through: 'The focus held.' }).success).toBe(true);
    expect(FeedbackSchema.safeParse({ ...valid, follow_through: undefined }).success).toBe(false);
  });

  it('requires 4-6 scores', () => {
    expect(FeedbackSchema.safeParse({ ...valid, scores: valid.scores.slice(0, 3) }).success).toBe(false);
  });

  it('validates round 2: verdict, evidence, re-scores, better/worse', () => {
    const r2 = { resolved: 'partially', evidence: 'x', scores: [{ criterion: 'Economy', score: 4, note: 'Tighter.' }], improved: 'The ending lands.', worse: null, new_observation: null };
    expect(Round2Schema.safeParse(r2).success).toBe(true);
    expect(Round2Schema.safeParse({ ...r2, resolved: 'maybe' }).success).toBe(false);
    expect(Round2Schema.safeParse({ ...r2, scores: [] }).success).toBe(false);
    expect(Round2Schema.safeParse({ ...r2, scores: [{ criterion: 'Economy', score: 0, note: '' }] }).success).toBe(false);
    const missing: Record<string, unknown> = { ...r2 };
    delete missing.improved;
    expect(Round2Schema.safeParse(missing).success).toBe(false);
  });

  it('keeps round 2 deliberately smaller than round 1', () => {
    const r1Fields = Object.keys(FeedbackSchema.shape).length;
    const r2Fields = Object.keys(Round2Schema.shape).length;
    expect(r2Fields).toBeLessThanOrEqual(r1Fields);
    expect(Object.keys(Round2Schema.shape)).not.toContain('reader_response');
    expect(Object.keys(Round2Schema.shape)).not.toContain('priorities');
  });
});

describe('parseStructured', () => {
  it('extracts JSON from code fences and prose', () => {
    const r = parseStructured(FeedbackSchema, 'Here you go:\n```json\n' + JSON.stringify(valid) + '\n```');
    expect(r.ok).toBe(true);
  });

  it('reports invalid JSON and schema issues', () => {
    expect(parseStructured(FeedbackSchema, '{not json}')).toMatchObject({ ok: false });
    const r = parseStructured(FeedbackSchema, JSON.stringify({ ...valid, next_step: 5 }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('next_step');
  });
});

describe('getStructured (validate, repair once, fall back to raw)', () => {
  it('returns parsed data without repairing when valid', async () => {
    const repair = vi.fn();
    const r = await getStructured({ schema: FeedbackSchema, call: async () => JSON.stringify(valid), repair });
    expect(r.ok).toBe(true);
    expect(repair).not.toHaveBeenCalled();
  });

  it('repairs once when the first output is invalid', async () => {
    const broken = JSON.stringify({ ...valid, scores: [] });
    const repair = vi.fn(async (_raw: string, error: string) => {
      expect(error).toContain('scores');
      return JSON.stringify(valid);
    });
    const r = await getStructured({ schema: FeedbackSchema, call: async () => broken, repair });
    expect(repair).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ ok: true });
  });

  it('falls back to raw text when the repair also fails', async () => {
    const raw = 'The draft is promising but the ending explains too much.';
    const r = await getStructured({ schema: FeedbackSchema, call: async () => raw, repair: async () => 'still not json' });
    expect(r).toEqual({ ok: false, raw });
  });

  it('falls back to raw text when the repair call throws', async () => {
    const r = await getStructured({ schema: FeedbackSchema, call: async () => '{}', repair: async () => { throw new Error('network'); } });
    expect(r).toEqual({ ok: false, raw: '{}' });
  });

  it('runs the content check, and uses the one repair when it fails', async () => {
    const check = vi.fn((d: typeof valid) => (d.next_step.startsWith('FIXED') ? null : 'quotes are not verbatim'));
    const repair = vi.fn(async (_raw: string, error: string) => {
      expect(error).toBe('quotes are not verbatim');
      return JSON.stringify({ ...valid, next_step: 'FIXED' });
    });
    const r = await getStructured({ schema: FeedbackSchema, call: async () => JSON.stringify(valid), repair, check });
    expect(repair).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ ok: true, data: { next_step: 'FIXED' } });
  });

  it('keeps the first output when the repair does not pass the check either, or throws', async () => {
    const check = () => 'still not verbatim';
    const keepsFirst = await getStructured({ schema: FeedbackSchema, call: async () => JSON.stringify(valid), repair: async () => JSON.stringify({ ...valid, next_step: 'second' }), check });
    expect(keepsFirst).toMatchObject({ ok: true, data: { next_step: valid.next_step } });
    const onThrow = await getStructured({ schema: FeedbackSchema, call: async () => JSON.stringify(valid), repair: async () => { throw new Error('network'); }, check });
    expect(onThrow).toMatchObject({ ok: true, data: { next_step: valid.next_step } });
  });

  it('does not repair when the check passes', async () => {
    const repair = vi.fn();
    await getStructured({ schema: FeedbackSchema, call: async () => JSON.stringify(valid), repair, check: () => null });
    expect(repair).not.toHaveBeenCalled();
  });

  it('propagates errors from the first call', async () => {
    await expect(getStructured({ schema: FeedbackSchema, call: async () => { throw new Error('401'); }, repair: async () => '' })).rejects.toThrow('401');
  });
});
