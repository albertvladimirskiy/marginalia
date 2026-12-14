/**
 * Turns the machine-checkable constraints in a lesson's free text into live checks.
 * Recognised: "No sentence longer than N words", "No paragraph longer than N sentences",
 * "Banned: a, b" / "No filter verbs: a, b", "At most N uses|forms of X", and
 * "At least N sentences under|over M words", and "At least N% dialogue" (the share of the text inside
 * quotation marks; approximate, and blind to screenplay format). Anything else is not checked (and not pretended to be).
 */
import { countWords } from './words';
import { analyze, paragraphs, sentences, tokens, TO_BE } from './metrics';

export interface Check {
  /** What is being checked, in the constraint's own terms. */
  label: string;
  ok: boolean;
  /** Where the text stands right now. */
  detail: string;
}

export interface Rule {
  label: string;
  check: (text: string) => Check;
  /** For banned lists: the words, so a list that another one already covers can be dropped. */
  items?: string[];
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
};
/** "12", "three", "thirty-five". */
export function toNumber(s: string): number | null {
  const w = s.toLowerCase();
  if (/^\d+$/.test(w)) return Number(w);
  if (w in NUMBER_WORDS) return NUMBER_WORDS[w]!;
  const [tens, ones] = w.split('-');
  if (tens && ones && NUMBER_WORDS[tens]! >= 20 && NUMBER_WORDS[ones]! < 10) return NUMBER_WORDS[tens]! + NUMBER_WORDS[ones]!;
  return null;
}

/** Drops a trailing scope ("in the whole piece") but not a listed item that starts with "in" ("..., in summary"). */
const noScope = (s: string) => s.replace(/(?<!,)\s+(?:in|throughout|across)\s+(?:the|this|your|each|every|a|an|whole|entire|any)\b.*$/i, '');

/** "was/were in the whole piece" -> ["was", "were"]; '"to be"' -> every form of to be. */
function itemsOf(raw: string): string[] {
  const cleaned = noScope(raw.replace(/[“”"]/g, '')).trim().toLowerCase();
  if (cleaned === 'to be') return TO_BE.slice();
  // With commas, "and"/"or" only count as separators after one ("a, b, and c"), so an item like "and then" survives.
  const sep = cleaned.includes(',') ? /\s*,\s*(?:(?:and|or)\s+)?|\s*\/\s*/ : /\s*\/\s*|\s+(?:and|or)\s+/;
  return cleaned.split(sep).map((t) => t.replace(/[’]/g, "'").trim()).filter(Boolean);
}

/** How many times each item occurs (whole words / phrases, case-insensitive). */
function occurrences(text: string, items: string[]): Map<string, number> {
  const hay = ` ${tokens(text).join(' ')} `;
  const found = new Map<string, number>();
  for (const item of items) {
    const needle = ` ${tokens(item).join(' ')} `;
    if (needle.trim() === '') continue;
    let n = 0;
    for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + needle.length - 1)) n++;
    if (n) found.set(item, n);
  }
  return found;
}

const rule = (label: string, run: (text: string) => { ok: boolean; detail: string }, items?: string[]): Rule => ({ label, items, check: (text) => ({ label, ...run(text) }) });
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function recognise(constraint: string): Rule[] {
  const rules: Rule[] = [];

  for (const m of constraint.matchAll(/\bno sentence (?:longer|over|more) than (\w+) words?/gi)) {
    const limit = toNumber(m[1]!);
    if (limit === null) continue;
    rules.push(
      rule(`No sentence over ${limit} words`, (text) => {
        const longest = sentences(text).map((s) => ({ s, n: countWords(s) })).sort((a, b) => b.n - a.n)[0];
        const ok = !longest || longest.n <= limit;
        return { ok, detail: longest ? `longest is ${longest.n}${ok ? '' : `: “${longest.s.split(/\s+/).slice(0, 6).join(' ')}…”`}` : 'nothing yet' };
      }),
    );
  }

  for (const m of constraint.matchAll(/\bno paragraph longer than (\w+) sentences?/gi)) {
    const limit = toNumber(m[1]!);
    if (limit === null) continue;
    rules.push(
      rule(`No paragraph over ${plural(limit, 'sentence')}`, (text) => {
        const longest = Math.max(0, ...paragraphs(text).map((p) => sentences(p).length));
        return { ok: longest <= limit, detail: `longest has ${plural(longest, 'sentence')}` };
      }),
    );
  }

  // "Banned: very, really, felt." / "No filter verbs: saw, heard." / 'No hedges: "arguably", "in some ways".'
  for (const m of constraint.matchAll(/\b(?:banned|no (?:[a-z]+ )?(?:filter )?(?:words?|verbs?|hedges?))\b[^:.]*:\s*([^.]*)/gi)) {
    const items = itemsOf(m[1]!);
    if (!items.length) continue;
    rules.push(
      rule(`Banned: ${items.length > 8 ? `${items.slice(0, 8).join(', ')}…` : items.join(', ')}`, (text) => {
        const found = occurrences(text, items);
        return { ok: found.size === 0, detail: found.size ? [...found].map(([w, n]) => `${w} ×${n}`).join(', ') : 'none used' };
      }, items),
    );
  }

  for (const m of constraint.matchAll(/\bat most (\w+) (?:uses?|forms?|instances?|times?) of ([^.]*)/gi)) {
    const limit = toNumber(m[1]!);
    const items = itemsOf(m[2]!);
    if (limit === null || !items.length) continue;
    const what = noScope(m[2]!.replace(/[“”"]/g, '')).trim();
    rules.push(
      rule(`At most ${limit} uses of ${what}`, (text) => {
        const n = [...occurrences(text, items).values()].reduce((a, b) => a + b, 0);
        return { ok: n <= limit, detail: `${n} so far` };
      }),
    );
  }

  for (const m of constraint.matchAll(/\bat least (\w+) sentences? (?:are |is )?(under|over|shorter than|longer than|fewer than|more than) (\w+) words?/gi)) {
    const need = toNumber(m[1]!);
    const bound = toNumber(m[3]!);
    if (need === null || bound === null) continue;
    const under = /under|shorter|fewer/i.test(m[2]!);
    rules.push(
      rule(`At least ${plural(need, 'sentence')} ${under ? 'under' : 'over'} ${bound} words`, (text) => {
        const n = sentences(text).filter((s) => (under ? countWords(s) < bound : countWords(s) > bound)).length;
        return { ok: n >= need, detail: `${n} so far` };
      }),
    );
  }

  for (const m of constraint.matchAll(/\bat least (\d+)% dialogue/gi)) {
    const need = Number(m[1]);
    rules.push(
      rule(`At least ${need}% dialogue (quoted text)`, (text) => {
        const pct = Math.round(analyze(text).dialogue * 100);
        return { ok: pct >= need, detail: `${pct}% so far` };
      }),
    );
  }

  return rules;
}

/** Every recognisable rule across a lesson's constraints (and the micro-constraint), once each. A banned list that another covers is dropped. */
export function rulesFor(constraints: (string | null | undefined)[]): Rule[] {
  const all = constraints.filter((c): c is string => Boolean(c)).flatMap(recognise);
  return all.filter((r, i) => {
    if (all.findIndex((o) => o.label === r.label) !== i) return false;
    const covered = (o: Rule, j: number) => o !== r && o.items && r.items?.every((x) => o.items!.includes(x)) && (o.items.length > r.items.length || j < i);
    return !(r.items && all.some(covered));
  });
}
