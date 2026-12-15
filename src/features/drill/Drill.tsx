import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { WEAKNESS_LABELS } from '../../ai/schemas';
import { effectiveFocus } from '../../ai/focus';
import { DRILLS, drillKindFor, pickItems } from '../../lib/drill';
import { useSettings } from '../../lib/settings';

const SOURCES = new Set(['freewrite', 'warmup', 'draft1', 'draft2', 'chapter']);

/** Three of your own sentences that trip the current focus. You rewrite them; code measures the result. */
export function Drill() {
  const settings = useSettings();
  const data = useLiveQuery(async () => ({
    sessions: await db.sessions.toArray(),
    drafts: await db.drafts.orderBy('updatedAt').reverse().filter((d) => SOURCES.has(d.kind) && d.words >= 30).limit(20).toArray(),
  }), []);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  if (!data) return null;

  const focus = effectiveFocus(data.sessions, settings.focus);
  const kind = drillKindFor(focus?.tag);
  const spec = DRILLS[kind];
  // Derived from saved drafts, which do not change while you rewrite.
  const items = pickItems(data.drafts.map((d) => d.text), kind);

  return (
    <div>
      <p className="small"><a href="#/">← Today</a></p>
      <h2 style={{ marginTop: 0 }}>Five-minute drill: {spec.title.toLowerCase()}</h2>
      <p className="muted">
        {focus ? `Your focus is ${WEAKNESS_LABELS[focus.tag].toLowerCase()}. ` : 'No focus yet, so this is the economy drill. '}
        {spec.task} Counts are approximate and come from code. They cannot tell whether you kept the meaning; that part is yours to judge.
      </p>
      {items.length === 0 ? (
        <p>{data.drafts.length ? 'None of your recent sentences trip this drill. Nothing to fix today.' : 'Write a few drafts first. The drill uses your own sentences.'}</p>
      ) : (
        <>
          {items.map((item, i) => {
            const before = spec.measure(item);
            const after = spec.measure(answers[i] ?? '');
            const done = checked && (answers[i] ?? '').trim() !== '';
            return (
              <section className="card" key={item} style={{ marginTop: 16 }}>
                <blockquote className="passage" style={{ marginTop: 0 }}>{item}</blockquote>
                <p className="small muted">{spec.noun}: {before}</p>
                <label className="sr-only" htmlFor={`drill-${i}`}>Your rewrite of sentence {i + 1}</label>
                <textarea id={`drill-${i}`} rows={3} value={answers[i] ?? ''} onChange={(e) => { setChecked(false); setAnswers((a) => { const next = [...a]; next[i] = e.target.value; return next; }); }} />
                {done && (
                  <p className="small" style={{ marginBottom: 0 }}>
                    {spec.noun}: {before} → {after}. {spec.better(before, after) ? 'Better.' : 'Not yet. Try again.'}
                  </p>
                )}
              </section>
            );
          })}
          <p><button className="primary" onClick={() => setChecked(true)}>Check my rewrites</button></p>
        </>
      )}
    </div>
  );
}
