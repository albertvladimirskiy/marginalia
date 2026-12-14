import { db } from '../data/db';
import { analyze, type Metrics } from '../lib/metrics';
import type { Session } from '../data/types';
import { syllabusById } from '../curriculum';
import { WEAKNESS_LABELS, type WeaknessTag } from './schemas';

export interface WeaknessCount {
  tag: WeaknessTag;
  count: number;
}

/** Weakness tags from the last 20 feedback rounds, most frequent first. */
export function weaknessProfile(sessions: Session[]): WeaknessCount[] {
  const counts = new Map<WeaknessTag, number>();
  const recent = sessions.filter((s) => s.feedback1?.ok).sort((a, b) => b.startedAt - a.startedAt).slice(0, 20);
  for (const s of recent) {
    if (s.feedback1?.ok) for (const t of s.feedback1.data.weakness_tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
}

/** Offline micro-constraints for written lessons, keyed by weakness. */
export const MICRO_CONSTRAINTS: Record<WeaknessTag, string> = {
  abstraction: 'Recurring weakness — abstraction: no abstract noun may stand as the subject of a sentence.',
  cliche: 'Recurring weakness — cliché: after drafting, find every phrase you have heard before and replace it with something observed.',
  'hedging-passive': 'Recurring weakness — hedging/passive: Banned: seemed, somewhat, perhaps, maybe, rather, quite. Use no passive voice.',
  'telling-not-showing': 'Recurring weakness — telling: name no emotion anywhere in the piece.',
  'monotone-rhythm': 'Recurring weakness — rhythm: At least two sentences under 5 words. At least one sentence over 35 words.',
  'over-explaining': 'Recurring weakness — over-explaining: delete your final paragraph before submitting.',
  'vague-emotion': 'Recurring weakness — vague emotion: every feeling must be carried by a physical action or object.',
  'dialogue-as-exposition': 'Recurring weakness — exposition in dialogue: no character may say something the other already knows.',
  'weak-ending': 'Recurring weakness — endings: end on a concrete image or action, not a reflection.',
  'borrowed-voice': 'Recurring weakness — borrowed voice: use no word you would not say aloud to a friend.',
  'filter-words': 'Recurring weakness — filter words: Banned: saw, heard, felt, noticed, realized, watched.',
  'flat-verbs': 'Recurring weakness — flat verbs: At most three forms of "to be" in the piece.',
  'unclear-stakes': 'Recurring weakness — stakes: by the end of the first paragraph the reader must know what could be lost.',
  'structural-drift': 'Recurring weakness — drift: write a one-line purpose above the draft and cut anything that does not serve it.',
  'unsupported-claim': 'Recurring weakness — unsupported claims: every claim gets a concrete example in the same paragraph.',
};

/** The practice instruction for a weakness, without the "Recurring weakness — x:" lead. */
export const microText = (tag: WeaknessTag): string => MICRO_CONSTRAINTS[tag].replace(/^Recurring weakness — [^:]+: /, '');

/** Compressed rolling summary of the last ~10 sessions. Deterministic: no AI call needed. */
export function rollingSummary(sessions: Session[]): string {
  const done = sessions.filter((s) => s.completedAt).sort((a, b) => b.startedAt - a.startedAt).slice(0, 10);
  if (!done.length) return 'No previous sessions.';
  return done
    .map((s) => {
      const title = s.lessonId ? (syllabusById.get(s.lessonId)?.title ?? s.lessonId) : 'Review session';
      const f = s.feedback1?.ok ? s.feedback1.data : undefined;
      const avg = f ? (f.scores.reduce((n, x) => n + x.score, 0) / f.scores.length).toFixed(1) : '-';
      const tags = f?.weakness_tags.length ? f.weakness_tags.join(', ') : 'none';
      const fixed = s.feedback2?.ok ? s.feedback2.data.resolved : '-';
      const refl = s.reflection ? ` Reflection: "${s.reflection.slice(0, 140)}"` : '';
      return `${s.date} ${title}: avg ${avg}; tags ${tags}; revision fixed p1: ${fixed}.${refl}`;
    })
    .join('\n');
}

export function profileText(sessions: Session[]): string {
  const p = weaknessProfile(sessions).slice(0, 5);
  return p.length ? p.map((w) => `${WEAKNESS_LABELS[w.tag]} (${w.count})`).join(', ') : 'Not enough feedback yet.';
}

/** Measurements of the last `n` Draft 1s of finished lessons, oldest first. */
export async function recentDraft1Metrics(sessions: Session[], n: number): Promise<Metrics[]> {
  const ids = sessions
    .filter((s) => s.completedAt && s.draft1Id)
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, n)
    .map((s) => s.draft1Id!);
  const drafts = await db.drafts.bulkGet(ids);
  return drafts.flatMap((d) => (d ? [analyze(d.text)] : [])).reverse();
}

export async function loadSessions(): Promise<Session[]> {
  return db.sessions.toArray();
}
