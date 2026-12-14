import { describe, expect, it } from 'vitest';
import { locate, quoteProblem, verifyFeedback, verifyImitation, verifyQuote, verifyRound2 } from '../ai/quotes';
import type { Feedback, Round2 } from '../ai/schemas';

const draft = 'The rain stopped.\n\nMara stood at the window—she didn’t move for a long time. “Go,” he said. The kettle ticked as it cooled.';

describe('verifyQuote', () => {
  it('accepts an exact quote untouched', () => {
    expect(verifyQuote('The kettle ticked as it cooled.', draft)).toEqual({ status: 'exact', text: 'The kettle ticked as it cooled.' });
  });
  it('snaps curly/straight quotes, case, dashes and whitespace to the real words', () => {
    const v = verifyQuote("mara stood at the window-- she didn't move", draft);
    expect(v.status).toBe('missing'); // '--' is not one dash: do not guess
    const w = verifyQuote("Mara stood at the window—she didn't  move for a long time", draft);
    expect(w).toEqual({ status: 'snapped', text: 'Mara stood at the window—she didn’t move for a long time' });
    expect(verifyQuote('the KETTLE ticked', draft)).toEqual({ status: 'snapped', text: 'The kettle ticked' });
  });
  it('ignores marks the model wraps around a quote', () => {
    expect(verifyQuote('"…she didn’t move for a long time…"', draft).status).toBe('snapped');
  });
  it('accepts fragments joined by an ellipsis, in order, and keeps the model’s text', () => {
    expect(verifyQuote('The rain stopped ... The kettle ticked', draft)).toEqual({ status: 'snapped', text: 'The rain stopped ... The kettle ticked' });
    expect(verifyQuote('The kettle ticked ... The rain stopped', draft).status).toBe('missing');
  });
  it('flags a paraphrase', () => {
    expect(verifyQuote('Mara stared out of the window for ages', draft).status).toBe('missing');
    expect(verifyQuote('', draft).status).toBe('missing');
  });
});

describe('locate', () => {
  it('returns the span in the original text', () => {
    const at = locate('KETTLE ticked', draft)!;
    expect(draft.slice(at.start, at.end)).toBe('kettle ticked');
  });
  it('is null when absent', () => {
    expect(locate('nothing like it', draft)).toBeNull();
  });
});

const feedback = (quote: string, evidence: string): Feedback => ({
  reader_response: 'x',
  strongest_moment: { quote, reason: 'y' },
  priorities: [{ issue: 'i', evidence, why_it_matters: 'w', technique_to_apply: 't', micro_example: 'm' }],
  revision_challenge: 'c',
  scores: [{ criterion: 'a', score: 3, justification: 'j' }, { criterion: 'b', score: 3, justification: 'j' }, { criterion: 'c', score: 3, justification: 'j' }, { criterion: 'd', score: 3, justification: 'j' }],
  dimensions: [],
  weakness_tags: [],
  follow_through: null,
  next_step: 'n',
});

describe('verifyFeedback', () => {
  it('snaps what it can and lists what it cannot', () => {
    const { feedback: f, unverified } = verifyFeedback(feedback('the kettle ticked as it cooled', 'She was very sad about it'), draft);
    expect(f.strongest_moment.quote).toBe('The kettle ticked as it cooled');
    expect(f.priorities[0]!.evidence).toBe('She was very sad about it');
    expect(unverified).toEqual(['She was very sad about it']);
  });
  it('leaves the micro_example alone (it is a rewrite, not a quote)', () => {
    const { feedback: f } = verifyFeedback(feedback('The rain stopped.', 'The rain stopped.'), draft);
    expect(f.priorities[0]!.micro_example).toBe('m');
  });
});

describe('verifyRound2 and quoteProblem', () => {
  const r: Round2 = { resolved: 'yes', evidence: 'made up words', scores: [], improved: 'i', worse: null, new_observation: null };
  it('reports a missing round-2 quote', () => {
    expect(verifyRound2(r, draft).unverified).toEqual(['made up words']);
    expect(verifyRound2({ ...r, evidence: 'The rain stopped.' }, draft).unverified).toEqual([]);
  });
  it('words the problem for the model, or says nothing', () => {
    expect(quoteProblem([])).toBeNull();
    expect(quoteProblem(['a b'])).toContain('"a b"');
  });
});

describe('verifyImitation', () => {
  const j = { technique_captured: 'partially', evidence: 'the lamps went on', copying_risk: 'low', copying_note: 'n', advice: 'a', score: 3 } as const;
  it('snaps a near-miss to the attempt and flags a made-up quote', () => {
    const attempt = 'Then, the Lamps went on, one by one.';
    expect(verifyImitation({ ...j }, attempt)).toMatchObject({ judgment: { evidence: 'the Lamps went on' }, unverified: [] });
    expect(verifyImitation({ ...j, evidence: 'a quote nobody wrote' }, attempt).unverified).toEqual(['a quote nobody wrote']);
  });
});
