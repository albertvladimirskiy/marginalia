/**
 * The eight fixed dimensions scored on every Draft 1, whatever the lesson. The lesson rubric changes
 * daily and cannot show growth; these do not change, and each level has a written anchor so that
 * a 3 in March means what a 3 in June means.
 */
export const DIMENSIONS = ['clarity', 'concreteness', 'economy', 'precision', 'rhythm', 'structure', 'voice', 'depth'] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export const DIMENSION_LABELS: Record<Dimension, string> = {
  clarity: 'Clarity',
  concreteness: 'Concreteness',
  economy: 'Economy',
  precision: 'Precision',
  rhythm: 'Rhythm',
  structure: 'Structure',
  voice: 'Voice',
  depth: 'Depth',
};

export const DIMENSION_ANCHORS: Record<Dimension, { ask: string; one: string; three: string; five: string }> = {
  clarity: {
    ask: 'Can a reader follow every sentence, and the line of thought, in one reading?',
    one: 'The reader must reread to find the subject or the point.',
    three: 'Mostly clear; a few knots or unclear references.',
    five: 'Effortless. Complexity never costs the reader confusion.',
  },
  concreteness: {
    ask: 'Does the page give the reader things to perceive, or ideas to take on trust?',
    one: 'Almost all abstraction and summary.',
    three: 'Some specific detail among generalities.',
    five: 'The reader can see, hear and touch what is there; abstractions arrive only through particulars.',
  },
  economy: {
    ask: 'Does every word earn its place?',
    one: 'Padded: throat-clearing, repetition, explaining what was already clear.',
    three: 'Some slack; sentences or phrases that could go.',
    five: 'Nothing can be cut without loss.',
  },
  precision: {
    ask: 'Are the words exact?',
    one: 'Generic words, stock phrases, filler modifiers.',
    three: 'Often exact; cliches or soft verbs remain.',
    five: 'Nouns and verbs do the work; each choice feels like the only one.',
  },
  rhythm: {
    ask: 'Do sentence length and shape vary with purpose, and does it sound right aloud?',
    one: 'Monotone: the same length and shape throughout.',
    three: 'Some variety, mostly by accident.',
    five: 'Length, pause and stress carry meaning; it reads well aloud.',
  },
  structure: {
    ask: 'Does the shape of the piece serve its point?',
    one: 'No evident order; it drifts or simply stops.',
    three: 'A clear beginning and end; the middle wanders, or the ending explains.',
    five: 'The order creates momentum; the ending lands without summary.',
  },
  voice: {
    ask: 'Does it sound like one particular person rather than an exercise or a committee?',
    one: 'Generic or borrowed; it could be anyone.',
    three: 'Flashes of a distinct stance and diction.',
    five: 'Unmistakably someone’s; stance and diction are consistent and earned.',
  },
  depth: {
    ask: 'Does it see or think something the reader did not already have?',
    one: 'States the obvious.',
    three: 'A real observation, not developed.',
    five: 'Surprising, true and earned; it changes how the reader sees the subject.',
  },
};

/** The scoring guide as text for the feedback prompt. */
export function dimensionGuide(): string {
  return DIMENSIONS.map((d) => {
    const a = DIMENSION_ANCHORS[d];
    return `${d}: ${a.ask}\n  1 = ${a.one}\n  3 = ${a.three}\n  5 = ${a.five}`;
  }).join('\n');
}
