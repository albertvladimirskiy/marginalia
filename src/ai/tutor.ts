/** High-level Tutor operations. Each builds a small prompt and goes through client.callModel. */
import type { z } from 'zod';
import { callModel, jsonFormat } from './client';
import { analyze, changeForMentor, metricsForMentor } from '../lib/metrics';
import { effectiveFocus, FOCUS_METRIC, focusBrief, lastCommitment } from './focus';
import { quoteProblem, verifyFeedback, verifyImitation, verifyRound2 } from './quotes';
import { getStructured, type Structured } from './structured';
import {
  EDITOR_TASK, FEEDBACK_TASK, IMITATION_TASK, LESSON_TASK, MENTOR_CHAT_TASK, PREMISE_ADDENDUM,
  PREMISE_CARD_TASK, REPAIR_TASK, ROUND2_TASK, systemPrompt,
} from './prompts';
import {
  EditorNotesSchema, FeedbackSchema, ImitationJudgmentSchema, LessonContentSchema, PremiseCardSchema, Round2Schema,
  type EditorNotes, type Feedback, type ImitationJudgment, type LessonContentAI, type PremiseCard, type Round2,
} from './schemas';
import { getSettings } from '../lib/settings';
import { WEAKNESS_LABELS } from './schemas';
import { loadSessions, profileText, recentDraft1Metrics, rollingSummary } from './context';
import type { ChatMsg, LessonContent } from '../data/types';
import type { SyllabusEntry } from '../curriculum';
import type { Master } from '../masters/masters';

async function structured<T>(
  schema: z.ZodType<T>,
  task: string,
  user: string,
  model: string,
  effort: 'low' | 'medium' = 'medium',
  check?: (data: T) => string | null,
): Promise<Structured<T>> {
  const s = getSettings();
  const system = systemPrompt(s.intensity, task, s.profile);
  const format = await jsonFormat(schema);
  return getStructured({
    schema,
    check,
    call: async () => (await callModel({ model, system, effort, format, messages: [{ role: 'user', content: user }] })).text,
    repair: async (raw, error) =>
      (
        await callModel({
          model,
          system,
          effort: 'low',
          format,
          messages: [
            { role: 'user', content: user },
            { role: 'assistant', content: raw },
            { role: 'user', content: `${REPAIR_TASK}\n${error}` },
          ],
        })
      ).text,
  });
}

function lessonBlock(lesson: LessonContent, minWords: number, maxWords: number): string {
  return `<lesson>
Title: ${lesson.title}
Master lens: ${lesson.masterLens}
Exercise: ${lesson.exercise.prompt}
Constraints: ${[...lesson.exercise.constraints, lesson.microConstraint].filter(Boolean).join(' | ')}
Word range: ${minWords}-${maxWords}
Rubric: ${lesson.rubric.join(', ')}
</lesson>`;
}

async function studentContext(): Promise<string> {
  const sessions = await loadSessions();
  const focus = effectiveFocus(sessions, getSettings().focus);
  const metric = focus && FOCUS_METRIC[focus.tag];
  const history = metric ? (await recentDraft1Metrics(sessions, 3)).map((m) => metric.value(m)) : [];
  const commitment = lastCommitment(sessions);
  return `<weakness_profile>${profileText(sessions)}</weakness_profile>
<recent_sessions>
${rollingSummary(sessions)}
</recent_sessions>${focus ? `\n<standing_focus>${focusBrief(sessions, focus, history)}</standing_focus>` : ''}${commitment ? `\n<last_commitment>${commitment.date}: ${commitment.text}</last_commitment>` : ''}`;
}

/** What the student wrote before Draft 1 today, so the mentor reads the whole session and not only the draft. */
export interface SessionExtras {
  warmup?: string;
  study?: { question: string; answer: string }[];
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

export type FeedbackOutcome = { ok: true; data: Feedback; unverified: string[] } | { ok: false; raw: string };

export async function getFeedback(lesson: LessonContent, draft: string, range: { min: number; max: number }, extras: SessionExtras = {}): Promise<FeedbackOutcome> {
  const warmup = extras.warmup?.trim() ? `\n<warmup_freewrite>\n${clip(extras.warmup.trim(), 1200)}\n</warmup_freewrite>` : '';
  const study = extras.study?.some((s) => s.answer.trim())
    ? `\n<study_answers>\n${extras.study.map((s) => `Q: ${s.question}\nA: ${clip(s.answer.trim(), 500)}`).join('\n\n')}\n</study_answers>`
    : '';
  const user = `${lessonBlock(lesson, range.min, range.max)}
<measured_facts>
${metricsForMentor(analyze(draft))}
</measured_facts>
${await studentContext()}${warmup}${study}
<draft1>
${draft}
</draft1>`;
  const r = await structured(FeedbackSchema, FEEDBACK_TASK, user, getSettings().model, 'medium', (f) => quoteProblem(verifyFeedback(f, draft).unverified));
  if (!r.ok) return r;
  const { feedback, unverified } = verifyFeedback(r.data, draft);
  return { ok: true, data: feedback, unverified };
}

export interface RevisionInput {
  lessonTitle: string;
  draft1: string;
  draft2: string;
  /** Priority 1 from the mentor, or the student's own from the self-check. */
  priority: string;
  challenge?: string;
  criteria: string[];
  /** Draft 1 scores by criterion, when there are any. */
  before: Record<string, number> | null;
}

export type Round2Outcome = { ok: true; data: Round2; unverified: string[] } | { ok: false; raw: string };

export async function getRound2(r: RevisionInput): Promise<Round2Outcome> {
  const before = r.before ? r.criteria.map((c) => `${c}: ${r.before![c] ?? 'not scored'}`).join('\n') : 'Draft 1 was not scored.';
  const challenge = r.challenge ? `\nRevision challenge: ${r.challenge}` : '';
  const user = `<lesson>${r.lessonTitle}</lesson>
<priority>
${r.priority}${challenge}
</priority>
<criteria>${r.criteria.join(', ')}</criteria>
<draft1_scores>
${before}
</draft1_scores>
<measured_change>
${changeForMentor(analyze(r.draft1), analyze(r.draft2))}
</measured_change>
<draft1>
${r.draft1}
</draft1>
<draft2>
${r.draft2}
</draft2>`;
  const out = await structured(Round2Schema, ROUND2_TASK, user, getSettings().model, 'medium', (x) => quoteProblem(verifyRound2(x, r.draft2).unverified));
  if (!out.ok) return out;
  const { round2, unverified } = verifyRound2(out.data, r.draft2);
  return { ok: true, data: round2, unverified };
}

export async function generateLesson(entry: SyllabusEntry, longform: boolean): Promise<Structured<LessonContentAI>> {
  const sessions = await loadSessions();
  const focus = effectiveFocus(sessions, getSettings().focus);
  const user = `<syllabus_entry>
Track: ${entry.track} (level ${entry.level} of 4)
Title: ${entry.title}
Objective: ${entry.objective}
Master lens: ${entry.masterLens}
Exercise seed: ${entry.exerciseSeed}
Rubric: ${entry.rubricCriteria.join(', ')}
Word range: ${longform ? '800-1500 (long-form day)' : '200-600'}
</syllabus_entry>
<weakness_profile>${profileText(sessions)}</weakness_profile>${focus ? `\n<standing_focus>${WEAKNESS_LABELS[focus.tag]}</standing_focus>` : ''}`;
  return structured(LessonContentSchema, LESSON_TASK, user, getSettings().lessonModel, 'low');
}

export type ImitationOutcome = { ok: true; data: ImitationJudgment; unverified: string[] } | { ok: false; raw: string };

export async function judgeImitation(master: Master, technique: string, attempt: string): Promise<ImitationOutcome> {
  const user = `<master>${master.name}</master>
<technique>${technique}</technique>
<method_notes>${master.method}</method_notes>
<attempt>
${attempt}
</attempt>`;
  const r = await structured(ImitationJudgmentSchema, IMITATION_TASK, user, getSettings().model, 'medium', (j) => quoteProblem(verifyImitation(j, attempt).unverified));
  if (!r.ok) return r;
  const { judgment, unverified } = verifyImitation(r.data, attempt);
  return { ok: true, data: judgment, unverified };
}

export async function editorNotes(premise: string, passage: string): Promise<Structured<EditorNotes>> {
  const user = `<premise>${premise}</premise>
<passage>
${passage}
</passage>`;
  return structured(EditorNotesSchema, EDITOR_TASK, user, getSettings().model);
}

export async function draftPremiseCard(premise: string, transcript: ChatMsg[]): Promise<Structured<PremiseCard>> {
  const user = `<original_premise>${premise}</original_premise>
<workshop_transcript>
${transcript.map((m) => `${m.role === 'user' ? 'STUDENT' : 'MENTOR'}: ${m.content}`).join('\n\n')}
</workshop_transcript>`;
  return structured(PremiseCardSchema, PREMISE_CARD_TASK, user, getSettings().model);
}

/** Streams a chat reply. `context` is prepended to the first user turn. */
export async function chat(kind: 'mentor' | 'premise', context: string, history: ChatMsg[], onText: (d: string) => void, signal?: AbortSignal): Promise<string> {
  const s = getSettings();
  const task = kind === 'mentor' ? MENTOR_CHAT_TASK : PREMISE_ADDENDUM;
  const messages = history.map((m, i) => ({ role: m.role, content: i === 0 ? `${context}\n\n${m.content}` : m.content }));
  const { text } = await callModel({ model: s.model, system: systemPrompt(s.intensity, task), effort: 'low', maxTokens: 4000, messages, onText, signal });
  return text;
}
