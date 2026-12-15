/**
 * Five-minute drills on the student's own sentences. Pure: no React, no Dexie, no model.
 * Each drill picks the worst offenders for the current focus from recent writing, and measures a rewrite
 * with the same approximate counters the Progress tab uses.
 */
import type { WeaknessTag } from '../ai/schemas';
import { analyze, sentences } from './metrics';
import { countWords } from './words';

export type DrillKind = 'filter-words' | 'flat-verbs' | 'hedging-passive' | 'monotone-rhythm' | 'economy';

export interface DrillSpec {
  title: string;
  task: string;
  /** What `measure` counts, for display. */
  noun: string;
  unit: 'sentence' | 'run';
  measure: (text: string) => number;
  /** Did the rewrite improve on the original? */
  better: (before: number, after: number) => boolean;
}

export const DRILLS: Record<DrillKind, DrillSpec> = {
  'filter-words': {
    title: 'Filter words',
    task: 'Rewrite each sentence so the reader gets the thing itself, not someone seeing, feeling or noticing it.',
    noun: 'filter words',
    unit: 'sentence',
    measure: (t) => analyze(t).filterWords,
    better: (b, a) => a < b,
  },
  'flat-verbs': {
    title: 'Flat verbs',
    task: 'Rewrite each sentence with a specific verb in place of the forms of “to be”.',
    noun: 'forms of “to be”',
    unit: 'sentence',
    measure: (t) => analyze(t).toBe,
    better: (b, a) => a < b,
  },
  'hedging-passive': {
    title: 'Hedges and passives',
    task: 'Rewrite each sentence so someone does something, and commit to the claim.',
    noun: 'hedges and possible passives',
    unit: 'sentence',
    measure: (t) => {
      const m = analyze(t);
      return m.hedges + m.passives;
    },
    better: (b, a) => a < b,
  },
  'monotone-rhythm': {
    title: 'Rhythm',
    task: 'These sentences are nearly the same length. Rewrite the run so the lengths vary: one long, one short, one in between.',
    noun: 'length variation',
    unit: 'run',
    measure: (t) => Math.round(analyze(t).sentenceLength.spread * 100) / 100,
    better: (b, a) => a > b,
  },
  economy: {
    title: 'Economy',
    task: 'Cut each sentence by a third without losing what it says.',
    noun: 'words',
    unit: 'sentence',
    measure: countWords,
    better: (b, a) => a >= 1 && a <= Math.floor((b * 2) / 3),
  },
};

/** Weaknesses with a counter get their own drill; every other focus gets the economy drill. */
export const drillKindFor = (tag: WeaknessTag | undefined): DrillKind => (tag && tag in DRILLS ? (tag as DrillKind) : 'economy');

/** Non-overlapping runs of three consecutive sentences within two words of each other in length. */
function runs(list: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i + 3 <= list.length; i++) {
    const w = list.slice(i, i + 3).map(countWords);
    if (w.every((n) => n >= 5) && Math.max(...w) - Math.min(...w) <= 2) {
      out.push(list.slice(i, i + 3).join(' '));
      i += 2;
    }
  }
  return out;
}

/** The worst `n` units for this drill across the texts (newest first), ties going to the newer text. */
export function pickItems(texts: string[], kind: DrillKind, n = 3): string[] {
  const spec = DRILLS[kind];
  const seen = new Set<string>();
  const found: { text: string; score: number }[] = [];
  for (const t of texts) {
    const all = sentences(t);
    for (const u of spec.unit === 'run' ? runs(all) : all) {
      const words = countWords(u);
      const score = kind === 'economy' ? words : spec.unit === 'run' ? 1 : spec.measure(u);
      const fits = kind === 'economy' ? words >= 25 : score > 0;
      if (fits && words <= 80 && !seen.has(u)) {
        seen.add(u);
        found.push({ text: u, score });
      }
    }
  }
  return found.sort((a, b) => b.score - a.score).slice(0, n).map((f) => f.text);
}
