import { describe, expect, it } from 'vitest';
import { analyze, metricsForMentor, per100, sentences } from '../lib/metrics';
import { recognise, rulesFor, toNumber } from '../lib/constraints';
import { WRITTEN_LESSONS } from '../curriculum';

describe('sentences', () => {
  it('keeps dialogue tags and abbreviations inside their sentence', () => {
    expect(sentences('"Are you coming?" he asked. She nodded.')).toEqual(['"Are you coming?" he asked.', 'She nodded.']);
    expect(sentences('He met Mr. Smith at 5 p.m. on Tuesday. He left.')).toEqual(['He met Mr. Smith at 5 p.m. on Tuesday.', 'He left.']);
    expect(sentences('"Go," she said. "Now." He went.')).toEqual(['"Go," she said.', '"Now."', 'He went.']);
  });
  it('treats every line break as a boundary and ignores empty lines', () => {
    expect(sentences('One.\n\nTwo three.\nFour')).toEqual(['One.', 'Two three.', 'Four']);
    expect(sentences('')).toEqual([]);
  });
});

describe('analyze', () => {
  const text = 'He saw the dog. The dog was seen by him. Perhaps it felt very tired. It ran quickly home. The door was open. The door was shut. The door was red.';
  const m = analyze(text);
  it('counts exactly', () => {
    expect(m.words).toBe(31);
    expect(m.sentences).toBe(7);
    expect(m.filterWords).toBe(2); // saw, felt
    expect(m.hedges).toBe(1); // perhaps
    expect(m.intensifiers).toBe(1); // very
    expect(m.toBe).toBe(4); // was x4
    expect(m.lyWords).toBe(1); // quickly
    expect(m.sentenceLength).toMatchObject({ min: 4, max: 6, under6: 6 });
    expect(m.topOpener).toEqual({ word: 'the', count: 4 });
  });
  it('flags a passive but not "was red" or "was open"', () => {
    expect(m.passives).toBe(1);
    expect(analyze('The door was red. It was indeed open. It was often green.').passives).toBe(0);
  });
  it('measures rhythm variation: a metronome is 0', () => {
    expect(analyze('One two three. Four five six. Seven eight nine.').sentenceLength.spread).toBe(0);
    expect(analyze('Go. He walked down the long road to the sea and kept walking. Stop.').sentenceLength.spread).toBeGreaterThan(0.8);
  });
  it('finds dialogue share and repeated words', () => {
    expect(analyze('"Hello there," she said.').dialogue).toBeGreaterThan(0.4);
    expect(analyze('river river river river sky').repeats).toEqual([{ word: 'river', count: 4 }]);
  });
  it('handles empty input', () => {
    expect(analyze('')).toMatchObject({ words: 0, sentences: 0, dialogue: 0 });
    expect(per100(3, 0)).toBe(0);
    expect(per100(3, 60)).toBe(5);
  });
  it('writes the numbers for the mentor', () => {
    expect(metricsForMentor(m)).toContain('Filter words');
    expect(metricsForMentor(m)).toContain('"the" (4 sentences)');
  });
});

describe('recognise', () => {
  const run = (constraint: string, text: string) => recognise(constraint).map((r) => r.check(text));

  it('reads numbers as digits, words and hyphenated words', () => {
    expect([toNumber('7'), toNumber('three'), toNumber('thirty-five'), toNumber('lots')]).toEqual([7, 3, 35, null]);
  });
  it('sentence length: the limit itself passes, one over fails', () => {
    expect(run('No sentence longer than 20 words.', 'word '.repeat(20).trim() + '.')[0]).toMatchObject({ ok: true });
    expect(run('No sentence longer than 20 words.', 'word '.repeat(21).trim() + '.')[0]).toMatchObject({ ok: false });
  });
  it('sentence length', () => {
    const long = 'A short one. ' + 'word '.repeat(21).trim() + '.';
    expect(run('No sentence longer than 20 words.', long)[0]).toMatchObject({ ok: false });
    expect(run('No sentence longer than 20 words.', 'Fine. Also fine.')[0]).toMatchObject({ ok: true });
  });
  it('banned lists, with and without quotes', () => {
    const [c] = run('Banned: very, really, somehow, suddenly, incredibly, a sense of, felt.', 'It was very late and she felt a sense of dread. Felt it twice.');
    expect(c).toMatchObject({ ok: false });
    expect(c!.detail).toContain('felt ×2');
    expect(c!.detail).toContain('a sense of ×1');
    expect(run('No hedges: "in some ways", "arguably", "it could be said".', 'It was, in some ways, fine.')[0]).toMatchObject({ ok: false });
    expect(run('No filter verbs: saw, heard, felt.', 'Rain on the roof.')[0]).toMatchObject({ ok: true, detail: 'none used' });
  });
  it('does not treat "No stock images: no moon" as a banned list', () => {
    expect(recognise('No stock images: no moon, no rain-as-sadness, no stars.')).toEqual([]);
  });
  it('at most N uses, including "to be"', () => {
    expect(run('At most three uses of was/were in the whole piece.', 'It was. It was. It were. It was.')[0]).toMatchObject({ ok: false, detail: '4 so far' });
    expect(run('At most three forms of "to be" in the piece.', 'It is. They are. We be.')[0]).toMatchObject({ ok: true });
    expect(run('Banned: in conclusion, to sum up, in summary, this essay.', 'In summary, it works.')[0]).toMatchObject({ ok: false, detail: 'in summary ×1' });
    expect(run('Banned: and then, after that.', 'Then he left. He ran, and then slept.')[0]).toMatchObject({ ok: false, detail: 'and then ×1' });
    expect(run('Banned: saw, heard, and felt.', 'She felt cold.')[0]).toMatchObject({ ok: false, detail: 'felt ×1' });
    expect(run('Banned: saw or heard.', 'She heard it.')[0]).toMatchObject({ ok: false, detail: 'heard ×1' });
  });
  it('at least N sentences under/over M words', () => {
    expect(run('At least three sentences under 6 words.', 'Go. Stop now. Run fast away. A longer sentence goes here for sure.')[0]).toMatchObject({ ok: true });
    expect(run('At least one sentence over 40 words.', 'Short.')[0]).toMatchObject({ ok: false, detail: '0 so far' });
  });
  it('dialogue share', () => {
    expect(run('At least 60% dialogue; the real subject is never stated outright.', '"Come in," she said. "Sit. Eat. We have all night to not talk about it."')[0]).toMatchObject({ ok: true });
    expect(run('At least 70% dialogue.', 'He walked in and sat down at the table without a word.')[0]).toMatchObject({ ok: false, detail: '0% so far' });
  });
  it('paragraph length', () => {
    expect(run('No paragraph longer than four sentences.', 'One. Two. Three. Four. Five.')[0]).toMatchObject({ ok: false });
  });
  it('ignores free-text instructions it cannot check', () => {
    expect(recognise('Read it aloud before submitting.')).toEqual([]);
    expect(recognise('The important thing is never named or explained.')).toEqual([]);
  });
  it('drops a banned list that another one already covers', () => {
    const both = rulesFor(['No filter verbs: saw, heard, felt, seemed.', 'Recurring weakness — filter words: Banned: saw, heard, felt.']);
    expect(both).toHaveLength(1);
    expect(both[0]!.label).toContain('seemed');
    expect(rulesFor(['Banned: saw, felt.', 'Banned: saw, felt.'])).toHaveLength(1);
    expect(rulesFor(['Banned: saw, felt.', 'Banned: very, really.'])).toHaveLength(2);
  });
  it('de-duplicates across constraints', () => {
    expect(rulesFor(['No sentence longer than 20 words.', 'No sentence longer than 20 words.', null])).toHaveLength(1);
  });

  it('finds live checks in the written lessons (so the strip is not empty in practice)', () => {
    const labels = [...WRITTEN_LESSONS.values()].flatMap((l) => rulesFor([...l.exercise.constraints, l.microConstraint]).map((r) => r.label));
    expect(labels.length).toBeGreaterThanOrEqual(8);
    expect(labels).toContain('No sentence over 20 words');
  });
});

describe('micro-constraints for recurring weaknesses', () => {
  it('the mechanical ones are all checkable live', async () => {
    const { MICRO_CONSTRAINTS } = await import('../ai/context');
    for (const tag of ['hedging-passive', 'monotone-rhythm', 'filter-words', 'flat-verbs'] as const) {
      expect(recognise(MICRO_CONSTRAINTS[tag]).length, tag).toBeGreaterThan(0);
    }
    expect(recognise(MICRO_CONSTRAINTS['monotone-rhythm'])).toHaveLength(2);
  });
});
