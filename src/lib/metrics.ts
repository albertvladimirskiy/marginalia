/**
 * Deterministic measurements of a piece of writing: the things a model should not be paid to count.
 * Pure (no React, no Dexie). Heuristic ones are marked; everything else is exact.
 */
import { countWords } from './words';

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

export const FILTER_WORDS = ['saw', 'heard', 'felt', 'noticed', 'realized', 'realised', 'watched', 'seemed', 'wondered'];
export const TO_BE = ['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', "isn't", "aren't", "wasn't", "weren't"];
const HEDGES = ['perhaps', 'maybe', 'somewhat', 'arguably', 'probably', 'possibly', 'seemingly', 'apparently', 'rather', 'quite'];
const HEDGE_PHRASES = /\b(?:sort of|kind of|in some ways|it could be said|i think|i guess)\b/gi;
const INTENSIFIERS = ['very', 'really', 'extremely', 'incredibly', 'totally', 'absolutely', 'literally', 'truly', 'utterly'];
/** -ly words that are not adverbs (or not worth flagging). */
const NOT_ADVERBS = new Set(
  'only early family lonely lovely friendly silly ugly holy belly bully jelly rely reply apply supply fly july italy ally tally rally anomaly assembly monopoly butterfly daily likely unlikely deadly costly lively elderly orderly curly jolly hilly lily sally molly billy willy dolly folly gully rely multiply imply comply'.split(' '),
);
const STOP = new Set(
  'the a an and of to in is was it he she they i you that this with for on as at by his her their my me we but or not had have has be been were are from so if then there what when who which would could said one him them up out no do did its our your into than too very all can will just about more some any like'.split(' '),
);
const PASSIVE =
  /\b(?:am|is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(?:[a-z]{2,}[^e\W\d_]ed|taken|given|made|done|seen|known|written|broken|chosen|held|told|found|left|kept|built|born|shown|sent|spent|lost|caught|taught|brought|bought|begun|torn|worn|sung|hung|drawn)\b/gi;
const ABBREVIATION = /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc|No)|\b[a-z]\.[a-z]|\b[A-HJ-Z])\.$/;

/** Lowercased words, apostrophes straightened. */
export function tokens(text: string): string[] {
  return text.replace(/’/g, "'").toLowerCase().match(WORD) ?? [];
}

/** Non-empty lines. Every line break is a paragraph break. */
export function paragraphs(text: string): string[] {
  return text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

/**
 * Sentences: split after . ! ? … (plus closing quotes) when the next thing is a capital, digit or
 * opening quote. `"Are you coming?" he asked.` stays one sentence; `Mr. Smith` is not split.
 */
export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const para of paragraphs(text)) {
    let start = 0;
    for (const m of para.matchAll(/[.!?…]+["”’')\]]*\s+(?=["“‘'([]?[\p{Lu}\p{N}])/gu)) {
      const piece = para.slice(start, m.index + m[0].trimEnd().length);
      if (ABBREVIATION.test(piece)) continue;
      out.push(piece.trim());
      start = m.index + m[0].length;
    }
    out.push(para.slice(start).trim());
  }
  return out.filter((s) => countWords(s) > 0);
}

export interface Metrics {
  words: number;
  sentences: number;
  paragraphs: number;
  /** Words per sentence. `spread` is the standard deviation over the mean: 0 is a metronome. */
  sentenceLength: { mean: number; median: number; min: number; max: number; spread: number; under6: number; over30: number };
  filterWords: number;
  toBe: number;
  hedges: number;
  intensifiers: number;
  /** -ly words minus a list of non-adverbs: approximate. */
  lyWords: number;
  /** Form of "to be" plus a past participle: approximate (flags "was tired"). */
  passives: number;
  /** The most common sentence-opening word, when it opens at least 3 sentences. */
  topOpener: { word: string; count: number } | null;
  /** Non-trivial words used at least 4 times, most frequent first (at most 3). */
  repeats: { word: string; count: number }[];
  /** Share of the characters that sit inside quotation marks, 0 to 1. */
  dialogue: number;
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

export function countOf(words: string[], list: readonly string[]): number {
  const set = new Set(list);
  return words.reduce((n, w) => n + (set.has(w) ? 1 : 0), 0);
}

export function analyze(text: string): Metrics {
  const words = tokens(text);
  const sents = sentences(text);
  const lens = sents.map(countWords).sort((a, b) => a - b);
  const mean = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
  const sd = lens.length ? Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length) : 0;

  const openers = new Map<string, number>();
  for (const s of sents) {
    const w = tokens(s)[0];
    if (w) openers.set(w, (openers.get(w) ?? 0) + 1);
  }
  const top = [...openers.entries()].sort((a, b) => b[1] - a[1])[0];

  const freq = new Map<string, number>();
  for (const w of words) if (w.length > 2 && !STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);

  const quoted = (text.match(/["“][^"”\n]*["”]/g) ?? []).reduce((n, q) => n + q.length, 0);

  return {
    words: words.length,
    sentences: sents.length,
    paragraphs: paragraphs(text).length,
    sentenceLength: {
      mean: round(mean),
      median: lens.length ? lens[Math.floor(lens.length / 2)]! : 0,
      min: lens[0] ?? 0,
      max: lens[lens.length - 1] ?? 0,
      spread: mean ? round(sd / mean, 2) : 0,
      under6: lens.filter((n) => n < 6).length,
      over30: lens.filter((n) => n > 30).length,
    },
    filterWords: countOf(words, FILTER_WORDS),
    toBe: countOf(words, TO_BE),
    hedges: countOf(words, HEDGES) + (text.replace(/’/g, "'").match(HEDGE_PHRASES)?.length ?? 0),
    intensifiers: countOf(words, INTENSIFIERS),
    lyWords: words.filter((w) => w.length > 4 && w.endsWith('ly') && !NOT_ADVERBS.has(w)).length,
    passives: text.match(PASSIVE)?.length ?? 0,
    topOpener: top && top[1] >= 3 ? { word: top[0], count: top[1] } : null,
    repeats: [...freq.entries()]
      .filter(([, n]) => n >= 4)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([word, count]) => ({ word, count })),
    dialogue: text.length ? round(quoted / text.length, 2) : 0,
  };
}

/** Per 100 words, one decimal; 0 for an empty piece. */
export const per100 = (n: number, words: number): number => (words ? round((n / words) * 100) : 0);

/** Draft 1 against Draft 2, for the second-round check. */
export function changeForMentor(a: Metrics, b: Metrics): string {
  const row = (name: string, x: number, y: number) => `${name}: ${x} -> ${y}`;
  return [
    row('Words', a.words, b.words),
    row('Mean sentence length', a.sentenceLength.mean, b.sentenceLength.mean),
    row('Sentence-length variation', a.sentenceLength.spread, b.sentenceLength.spread),
    row('Filter words', a.filterWords, b.filterWords),
    row('Forms of "to be"', a.toBe, b.toBe),
    row('Hedges', a.hedges, b.hedges),
    row('-ly words (approximate)', a.lyWords, b.lyWords),
  ].join('\n');
}

/**
 * The measurements as plain lines for the mentor. They are facts: the mentor must not recount
 * them or contradict them. Heuristic ones say so.
 */
export function metricsForMentor(m: Metrics): string {
  const s = m.sentenceLength;
  const lines = [
    `Words ${m.words}; sentences ${m.sentences}; paragraphs ${m.paragraphs}.`,
    `Sentence length in words: mean ${s.mean}, median ${s.median}, shortest ${s.min}, longest ${s.max}; ${s.under6} under 6 words, ${s.over30} over 30; variation ${s.spread} (standard deviation over mean; below 0.4 reads as monotone).`,
    `Filter words (${FILTER_WORDS.join(', ')}): ${m.filterWords}.`,
    `Forms of "to be": ${m.toBe} (${per100(m.toBe, m.words)} per 100 words).`,
    `Hedges: ${m.hedges}. Intensifiers (very, really...): ${m.intensifiers}.`,
    `-ly words (approximate): ${m.lyWords}. Possible passives (approximate): ${m.passives}.`,
    m.topOpener ? `The most common sentence opener is "${m.topOpener.word}" (${m.topOpener.count} sentences).` : 'No sentence opener repeats 3 or more times.',
    m.repeats.length ? `Repeated words: ${m.repeats.map((r) => `${r.word} x${r.count}`).join(', ')}.` : 'No content word is repeated 4 or more times.',
    `Share of the text inside quotation marks: ${Math.round(m.dialogue * 100)}%.`,
  ];
  return lines.join('\n');
}
