/**
 * "Exact quote" is a rule for the model, not a guarantee. These functions check each quote against
 * the student's text, snap near-misses (curly quotes, case, whitespace, dashes, ellipses) to the
 * words actually on the page, and report the rest as unverified. Pure.
 */
import type { Feedback, ImitationJudgment, Round2 } from './schemas';

/** Lowercased, straightened, whitespace-collapsed text with, for each char, where it came from. */
function fold(s: string): { text: string; at: number[] } {
  let text = '';
  const at: number[] = [];
  const push = (chars: string, i: number) => {
    for (const c of chars) {
      text += c;
      at.push(i);
    }
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (/\s/.test(c)) {
      if (!text.endsWith(' ')) push(' ', i);
    } else if ('‘’'.includes(c)) push("'", i);
    else if ('“”'.includes(c)) push('"', i);
    else if ('—–'.includes(c)) push('-', i);
    else if (c === '…') push('...', i);
    else push(c.toLowerCase(), i);
  }
  return { text, at };
}

/** Strip the marks models put around a quote: surrounding quotation marks, spaces, leading or trailing ellipses. */
function core(folded: string): string {
  return folded.replace(/^[\s"'.]+|[\s"'.]+$/g, '');
}

/** The student's sentence ends with its full stop: if the model's quote ended with one, keep the draft's. */
function withStop(quote: string, draft: string, end: number): number {
  if (!/[.!?…]["”’'")]*\s*$/.test(quote)) return end;
  return end + (draft.slice(end).match(/^[.!?…]+["”’'")]*/)?.[0].length ?? 0);
}

export interface Located {
  start: number;
  end: number;
  /** The words as the student wrote them, when the quote is one contiguous passage. */
  text: string | null;
}

/** Where the quote sits in the draft, or null when it is not there. Fragments joined by "..." must appear in order. */
export function locate(quote: string, draft: string): Located | null {
  const q = core(fold(quote).text);
  if (!q) return null;
  const d = fold(draft);
  const whole = d.text.indexOf(q);
  if (whole >= 0) {
    const start = d.at[whole]!;
    const end = withStop(quote, draft, d.at[whole + q.length - 1]! + 1);
    return { start, end, text: draft.slice(start, end) };
  }
  const parts = q.split('...').map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  let from = 0;
  let first = -1;
  let last = -1;
  for (const p of parts) {
    const i = d.text.indexOf(p, from);
    if (i < 0) return null;
    if (first < 0) first = i;
    from = i + p.length;
    last = from - 1;
  }
  return { start: d.at[first]!, end: withStop(quote, draft, d.at[last]! + 1), text: null };
}

export type QuoteStatus = 'exact' | 'snapped' | 'missing';

export function verifyQuote(quote: string, draft: string): { status: QuoteStatus; text: string } {
  if (quote && draft.includes(quote)) return { status: 'exact', text: quote };
  const at = locate(quote, draft);
  if (!at) return { status: 'missing', text: quote };
  return { status: 'snapped', text: at.text ?? quote };
}

/** Feedback with every quote snapped to the draft, and the quotes that could not be found. */
export function verifyFeedback(f: Feedback, draft: string): { feedback: Feedback; unverified: string[] } {
  const unverified: string[] = [];
  const fix = (quote: string) => {
    const v = verifyQuote(quote, draft);
    if (v.status === 'missing') unverified.push(quote);
    return v.text;
  };
  return {
    feedback: {
      ...f,
      strongest_moment: { ...f.strongest_moment, quote: fix(f.strongest_moment.quote) },
      priorities: f.priorities.map((p) => ({ ...p, evidence: fix(p.evidence) })),
    },
    unverified,
  };
}

export function verifyRound2(r: Round2, draft2: string): { round2: Round2; unverified: string[] } {
  const v = verifyQuote(r.evidence, draft2);
  return { round2: { ...r, evidence: v.text }, unverified: v.status === 'missing' ? [r.evidence] : [] };
}

export function verifyImitation(j: ImitationJudgment, attempt: string): { judgment: ImitationJudgment; unverified: string[] } {
  const v = verifyQuote(j.evidence, attempt);
  return { judgment: { ...j, evidence: v.text }, unverified: v.status === 'missing' ? [j.evidence] : [] };
}

/** The message the model gets when quotes are not verbatim, or null when all are. */
export function quoteProblem(unverified: string[]): string | null {
  if (!unverified.length) return null;
  return `These quotes do not appear word for word in the student's text: ${unverified.map((q) => `"${q}"`).join('; ')}. Replace each with words copied exactly from the student's text (at most 25 words), or choose a different example. Do not change anything else.`;
}
