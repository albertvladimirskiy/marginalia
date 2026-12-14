import { describe, expect, it } from 'vitest';
import { reviewCandidates } from '../features/session/actions';
import type { Draft } from '../data/types';

const DAY = 86_400_000;
const draft = (id: string, text: string, updatedDaysAgo: number): Draft => ({ id, kind: 'draft1', title: id, text, words: 60, createdAt: Date.now() - 20 * DAY, updatedAt: Date.now() - updatedDaysAgo * DAY });

const drafts = [
  draft('oldest-clean', 'The kettle boiled. Rain hit the glass. He poured the coffee and waited.', 15),
  draft('newer-filtery', 'She felt cold. She saw the door. She noticed the light and heard the wind.', 5),
  draft('mid-flat', 'It was late. It was dark. The street was quiet and the house was cold.', 10),
];

describe('reviewCandidates', () => {
  it('is oldest-untouched first without a focus', () => {
    expect(reviewCandidates(drafts, []).map((d) => d.id)).toEqual(['oldest-clean', 'mid-flat', 'newer-filtery']);
  });

  it('puts the draft that shows a lower-is-better focus most first, older first on ties', () => {
    expect(reviewCandidates(drafts, [], 'filter-words').map((d) => d.id)).toEqual(['newer-filtery', 'oldest-clean', 'mid-flat']);
    expect(reviewCandidates(drafts, [], 'flat-verbs').map((d) => d.id)[0]).toBe('mid-flat');
  });

  it('puts the flattest rhythm first for monotone rhythm', () => {
    const flat = draft('flat', 'The man walked to the shop. The shop sold old tools. The tools were very dull.', 1);
    const varied = draft('varied', 'He went. The shop was closed and dark and smelled of old oil for a long time. Nobody came.', 9);
    expect(reviewCandidates([varied, flat], [], 'monotone-rhythm').map((d) => d.id)).toEqual(['flat', 'varied']);
  });

  it('falls back to age for a focus with no counter', () => {
    expect(reviewCandidates(drafts, [], 'weak-ending').map((d) => d.id)).toEqual(['oldest-clean', 'mid-flat', 'newer-filtery']);
  });
});
