import { useMemo } from 'react';
import { analyze, per100 } from '../../lib/metrics';
import type { Rule } from '../../lib/constraints';

/** The lesson's machine-checkable constraints, checked against the text as you write. */
export function ConstraintStrip({ rules, text }: { rules: Rule[]; text: string | null }) {
  const checks = useMemo(() => rules.map((r) => r.check(text ?? '')), [rules, text]);
  // Until the editor has loaded the page there is nothing to judge: no false "not met".
  if (!rules.length || text === null) return null;
  const met = checks.filter((c) => c.ok).length;
  return (
    <details open className="strip hide-in-focus">
      <summary>Constraint checks: {met} of {checks.length} met</summary>
      <ul className="list small">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? undefined : 'fail'}>
            <span className="status">{c.ok ? 'Met' : 'Not met'}</span> {c.label} <span className="muted">({c.detail})</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Plain counts for a draft. These are the same numbers the mentor is given as fact. */
export function MeasuredPanel({ text, title = 'Measured in this draft' }: { text: string; title?: string }) {
  const m = useMemo(() => analyze(text), [text]);
  if (!m.words) return null;
  const s = m.sentenceLength;
  const rows: [string, string][] = [
    ['Sentences', `${m.sentences}, averaging ${s.mean} words (shortest ${s.min}, longest ${s.max})`],
    ['Rhythm', `${s.under6} under 6 words, ${s.over30} over 30; variation ${s.spread}${s.spread < 0.4 ? ' (flat)' : ''}`],
    ['Filter words', `${m.filterWords} (saw, felt, noticed…)`],
    ['Forms of "to be"', `${m.toBe}, ${per100(m.toBe, m.words)} per 100 words`],
    ['Hedges and intensifiers', `${m.hedges + m.intensifiers}`],
    ['-ly words / possible passives', `${m.lyWords} / ${m.passives} (approximate)`],
  ];
  if (m.topOpener) rows.push(['Repeated opener', `“${m.topOpener.word}” begins ${m.topOpener.count} sentences`]);
  if (m.repeats.length) rows.push(['Repeated words', m.repeats.map((r) => `${r.word} ×${r.count}`).join(', ')]);
  return (
    <details className="small" style={{ margin: '12px 0' }}>
      <summary>{title}</summary>
      <table className="scores small">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><th scope="row" style={{ fontWeight: 'normal' }}>{k}</th><td>{v}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
