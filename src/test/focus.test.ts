import { describe, expect, it } from 'vitest';
import { effectiveFocus, focusBrief, focusCleared, focusTrend, lastCommitment, suggestFocus } from '../ai/focus';
import { trend } from '../lib/trend';
import type { Session } from '../data/types';
import type { WeaknessTag } from '../ai/schemas';

/** Rounds oldest first; each gets a start time and date one day later. */
function rounds(tags: WeaknessTag[][], extra: Partial<Session> = {}): Session[] {
  return tags.map((t, i) => ({
    id: `s${i}`,
    date: `2026-12-${String(i + 1).padStart(2, '0')}`,
    kind: 'lesson',
    step: 'done',
    study: [],
    usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 },
    startedAt: i + 1,
    completedAt: i + 2,
    feedback1: { ok: true, data: { weakness_tags: t } as never },
    ...extra,
  }));
}

describe('suggestFocus', () => {
  it('needs a weakness to show up at least twice', () => {
    expect(suggestFocus(rounds([['cliche'], ['abstraction']]))).toBeUndefined();
    expect(suggestFocus(rounds([['cliche'], ['abstraction'], ['cliche']]))).toBe('cliche');
  });
  it('weighs recent rounds above old ones', () => {
    // flat-verbs came up three times, all long ago; filter-words twice, just now. Recency beats the raw count.
    const s = rounds([['flat-verbs'], ['flat-verbs'], ['flat-verbs'], [], ['filter-words'], ['filter-words']]);
    expect(suggestFocus(s)).toBe('filter-words');
  });
  it('ignores rounds beyond the last eight', () => {
    const old = Array(6).fill(['cliche']) as WeaknessTag[][];
    const recent = Array(8).fill(['flat-verbs']) as WeaknessTag[][];
    expect(suggestFocus(rounds([...old, ...recent]))).toBe('flat-verbs');
  });
});

describe('effectiveFocus', () => {
  const s = rounds([['cliche'], ['cliche']]);
  it('prefers the chosen focus, then the suggestion, and ignores junk', () => {
    expect(effectiveFocus(s, 'flat-verbs')).toEqual({ tag: 'flat-verbs', chosen: true });
    expect(effectiveFocus(s, '')).toEqual({ tag: 'cliche', chosen: false });
    expect(effectiveFocus(s, 'not-a-tag')).toEqual({ tag: 'cliche', chosen: false });
    expect(effectiveFocus([], '')).toBeUndefined();
  });
});

describe('focusTrend and focusCleared', () => {
  it('counts the last six rounds', () => {
    const s = rounds([['cliche'], [], ['cliche'], [], [], [], []]);
    expect(focusTrend(s, 'cliche')).toEqual({ hits: 1, of: 6 });
  });
  it('is cleared only after three rounds since it was set, none of the last three naming it', () => {
    const s = rounds([['cliche'], ['cliche'], [], [], []]);
    expect(focusCleared(s, 'cliche', '2026-12-03')).toBe(true); // 3 rounds since, none with the tag
    expect(focusCleared(s, 'cliche', '2026-12-04')).toBe(false); // only 2 rounds since
    expect(focusCleared(rounds([[], [], ['cliche']]), 'cliche', '2026-12-01')).toBe(false); // named in the latest
  });
});

describe('focusBrief and lastCommitment', () => {
  it('writes the brief with the measured history when there is one', () => {
    const s = rounds([['filter-words'], ['filter-words']]);
    expect(focusBrief(s, { tag: 'filter-words', chosen: true }, [4.2, 3.1])).toContain('oldest first: 4.2, 3.1');
    expect(focusBrief(s, { tag: 'cliche', chosen: false }, [])).not.toContain('oldest first');
  });
  it('takes the reflection of the latest finished session', () => {
    const s = rounds([[], []]);
    s[0]!.reflection = 'Try shorter sentences.';
    s[1]!.reflection = 'Cut the ending.';
    expect(lastCommitment(s)).toEqual({ date: '2026-12-02', text: 'Cut the ending.' });
    expect(lastCommitment(rounds([[]]))).toBeNull();
  });
});

describe('trend', () => {
  it('handles short and long series', () => {
    expect(trend([])).toBeNull();
    expect(trend([3])).toEqual({ first: 3, last: 3, delta: 0 });
    expect(trend([2, 4])).toEqual({ first: 2, last: 4, delta: 2 });
    expect(trend([1, 1, 1, 3, 3, 3])).toEqual({ first: 1, last: 3, delta: 2 });
    expect(trend([5, 1, 3, 3, 1, 5])).toEqual({ first: 3, last: 3, delta: 0 });
  });
});
