/**
 * The standing focus: the one weakness the student is working on across sessions. Chosen by the
 * student, or suggested from the recent feedback rounds (recency-weighted). Pure.
 */
import type { Session } from '../data/types';
import { per100, type Metrics } from '../lib/metrics';
import { WEAKNESS_LABELS, WEAKNESS_TAGS, type WeaknessTag } from './schemas';

const isTag = (s: string): s is WeaknessTag => (WEAKNESS_TAGS as readonly string[]).includes(s);

/** Sessions with structured feedback, newest first, with their tags. */
function rounds(sessions: Session[]): { date: string; tags: WeaknessTag[] }[] {
  return sessions
    .filter((s) => s.feedback1?.ok)
    .sort((a, b) => b.startedAt - a.startedAt)
    .map((s) => ({ date: s.date, tags: s.feedback1?.ok ? s.feedback1.data.weakness_tags : [] }));
}

/** The tag that keeps coming up in the last 8 rounds (newer rounds weigh more), if it came up at least twice. */
export function suggestFocus(sessions: Session[]): WeaknessTag | undefined {
  const score = new Map<WeaknessTag, { weight: number; hits: number }>();
  rounds(sessions)
    .slice(0, 8)
    .forEach((r, i) => {
      for (const t of new Set(r.tags)) {
        const cur = score.get(t) ?? { weight: 0, hits: 0 };
        score.set(t, { weight: cur.weight + 1 - i * 0.1, hits: cur.hits + 1 });
      }
    });
  return [...score.entries()].filter(([, v]) => v.hits >= 2).sort((a, b) => b[1].weight - a[1].weight)[0]?.[0];
}

/** The focus in force: the chosen one, else the suggestion. */
export function effectiveFocus(sessions: Session[], chosen: string): { tag: WeaknessTag; chosen: boolean } | undefined {
  if (isTag(chosen)) return { tag: chosen, chosen: true };
  const tag = suggestFocus(sessions);
  return tag ? { tag, chosen: false } : undefined;
}

/** How often the tag came up in the last 6 rounds. */
export function focusTrend(sessions: Session[], tag: WeaknessTag): { hits: number; of: number } {
  const last = rounds(sessions).slice(0, 6);
  return { hits: last.filter((r) => r.tags.includes(tag)).length, of: last.length };
}

/** A chosen focus looks cleared when 3 or more rounds since it was set are behind it and none of the last 3 carry the tag. */
export function focusCleared(sessions: Session[], tag: WeaknessTag, since: string): boolean {
  const after = rounds(sessions).filter((r) => r.date >= since);
  return after.length >= 3 && !after.slice(0, 3).some((r) => r.tags.includes(tag));
}

/** Weaknesses that have a number behind them, so progress can be shown without a model. */
export const FOCUS_METRIC: Partial<Record<WeaknessTag, { label: string; value: (m: Metrics) => number; lowerIsBetter: boolean }>> = {
  'filter-words': { label: 'Filter words per 100 words', value: (m) => per100(m.filterWords, m.words), lowerIsBetter: true },
  'flat-verbs': { label: 'Forms of "to be" per 100 words', value: (m) => per100(m.toBe, m.words), lowerIsBetter: true },
  'hedging-passive': { label: 'Hedges and possible passives per 100 words', value: (m) => per100(m.hedges + m.passives, m.words), lowerIsBetter: true },
  'monotone-rhythm': { label: 'Sentence-length variation', value: (m) => m.sentenceLength.spread, lowerIsBetter: false },
};

/** The standing focus as text for the mentor. `history` is the measured value in recent Draft 1s, oldest first. */
export function focusBrief(sessions: Session[], focus: { tag: WeaknessTag; chosen: boolean }, history: number[]): string {
  const t = focusTrend(sessions, focus.tag);
  const metric = FOCUS_METRIC[focus.tag];
  return [
    `${WEAKNESS_LABELS[focus.tag]} (${focus.chosen ? 'chosen by the student' : 'suggested from the trend'}). Tagged in ${t.hits} of the last ${t.of} feedback rounds.`,
    metric && history.length ? `${metric.label} in the last ${history.length} Draft 1s, oldest first: ${history.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** The most recent finished session's reflection: what the student said they would try next. */
export function lastCommitment(sessions: Session[]): { date: string; text: string } | null {
  const s = sessions.filter((x) => x.completedAt && x.reflection).sort((a, b) => b.startedAt - a.startedAt)[0];
  return s?.reflection ? { date: s.date, text: s.reflection.slice(0, 400) } : null;
}
