import { describe, expect, it } from 'vitest';
import { DRILLS, drillKindFor, pickItems } from '../lib/drill';

describe('pickItems', () => {
  const newer = 'She felt cold. He saw the door and felt afraid, and he noticed the light. The kettle boiled.';
  const older = 'They watched the road. It was empty.';

  it('picks sentences that trip the drill, worst first, newest text winning ties', () => {
    const got = pickItems([newer, older], 'filter-words');
    expect(got).toEqual(['He saw the door and felt afraid, and he noticed the light.', 'She felt cold.', 'They watched the road.']);
  });

  it('returns nothing when no sentence trips the drill', () => {
    expect(pickItems(['The kettle boiled. Rain fell.'], 'filter-words')).toEqual([]);
  });

  it('economy takes sentences of 25 words or more, longest first', () => {
    const make = (first: string, n: number) => `${first} ${'word '.repeat(n - 2)}end.`; // n words in all
    const long = make('Long', 30);
    const edge = make('Edge', 25);
    const under = make('Under', 24);
    expect(pickItems([`Too short to cut. ${under} ${edge} ${long}`], 'economy')).toEqual([long, edge]);
  });

  it('rhythm takes runs of three near-equal sentences, not varied ones', () => {
    const flat = 'The man walked to the shop. The shop sold old tools. The tools were very dull. ';
    const varied = 'He went. The shop was closed and dark and smelled of old oil. Nobody came out at all. ';
    expect(pickItems([flat + varied], 'monotone-rhythm')).toEqual(['The man walked to the shop. The shop sold old tools. The tools were very dull.']);
    expect(pickItems([varied], 'monotone-rhythm')).toEqual([]);
  });

  it('never returns the same sentence twice', () => {
    expect(pickItems(['She felt cold. She felt cold.', 'She felt cold.'], 'filter-words')).toEqual(['She felt cold.']);
  });
});

describe('judging a rewrite', () => {
  it('filter words must fall', () => {
    const { measure, better } = DRILLS['filter-words'];
    expect(better(measure('She felt cold.'), measure('The cold got into her hands.'))).toBe(true);
    expect(better(measure('She felt cold.'), measure('She felt very cold.'))).toBe(false);
  });

  it('economy needs a third gone: the boundary is exact', () => {
    const { better } = DRILLS.economy;
    expect(better(30, 20)).toBe(true);
    expect(better(30, 21)).toBe(false);
    expect(better(30, 0)).toBe(false);
  });

  it('rhythm must gain variation', () => {
    const { measure, better } = DRILLS['monotone-rhythm'];
    const flat = 'The man walked to the shop. The shop sold old tools. The tools were very dull.';
    const varied = 'The man walked to the shop. It sold tools, old ones, the kind nobody asks for any more. Dull.';
    expect(better(measure(flat), measure(varied))).toBe(true);
    expect(better(measure(varied), measure(flat))).toBe(false);
  });
});

describe('drillKindFor', () => {
  it('uses the focus when it has a counter, and economy otherwise', () => {
    expect(drillKindFor('flat-verbs')).toBe('flat-verbs');
    expect(drillKindFor('weak-ending')).toBe('economy');
    expect(drillKindFor(undefined)).toBe('economy');
  });
});
