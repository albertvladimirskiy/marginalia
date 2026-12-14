import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { DIMENSIONS, DIMENSION_LABELS, type Dimension } from '../../ai/dimensions';
import { analyze, per100, type Metrics } from '../../lib/metrics';
import { trend } from '../../lib/trend';

/** A bare line of the values, oldest to newest. The numbers beside it say the same thing. */
function Spark({ values, label }: { values: number[]; label: string }) {
  if (values.length < 2) return <span className="muted small">—</span>;
  const w = 120;
  const h = 24;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * (w - 4) + 2).toFixed(1)},${(hi === lo ? h / 2 : h - 3 - ((v - lo) / (hi - lo)) * (h - 6)).toFixed(1)}`).join(' ');
  return (
    <svg width={w} height={h} role="img" aria-label={label} style={{ display: 'block' }}>
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

const describe = (t: { first: number; last: number; delta: number }) =>
  t.delta === 0 ? `steady at ${t.last}` : `${t.first} → ${t.last} (${t.delta > 0 ? 'up' : 'down'} ${Math.abs(t.delta)})`;

const MEASURES: { label: string; value: (m: Metrics) => number }[] = [
  { label: 'Average sentence length (words)', value: (m) => m.sentenceLength.mean },
  { label: 'Sentence-length variation', value: (m) => m.sentenceLength.spread },
  { label: 'Filter words per 100 words', value: (m) => per100(m.filterWords, m.words) },
  { label: 'Forms of "to be" per 100 words', value: (m) => per100(m.toBe, m.words) },
  { label: 'Hedges and intensifiers per 100 words', value: (m) => per100(m.hedges + m.intensifiers, m.words) },
  { label: '-ly words per 100 words', value: (m) => per100(m.lyWords, m.words) },
];

export function Progress() {
  const data = useLiveQuery(async () => {
    const sessions = (await db.sessions.toArray()).filter((s) => s.completedAt || s.feedback1).sort((a, b) => a.startedAt - b.startedAt);
    const drafts = await db.drafts.bulkGet(sessions.map((s) => s.draft1Id ?? ''));
    const measured = sessions.flatMap((_, i) => {
      const d = drafts[i];
      return d && d.words >= 50 ? [analyze(d.text)] : [];
    });
    const dims = new Map<Dimension, number[]>();
    let rounds = 0;
    for (const s of sessions) {
      if (!s.feedback1?.ok || !s.feedback1.data.dimensions?.length) continue;
      rounds++;
      for (const d of s.feedback1.data.dimensions) dims.set(d.dimension, [...(dims.get(d.dimension) ?? []), d.score]);
    }
    return { measured, dims, rounds };
  }, []);
  if (!data) return null;
  const { measured, dims, rounds } = data;

  return (
    <div className="stack" style={{ marginTop: 16 }}>
      <section>
        <h2>Core dimensions</h2>
        {rounds === 0 ? (
          <p className="muted">After your first mentor round, eight fixed dimensions are scored every time against written anchors, so you can see them move over weeks.</p>
        ) : (
          <>
            <table className="scores small">
              <tbody>
                {DIMENSIONS.map((d) => {
                  const v = dims.get(d) ?? [];
                  const t = trend(v);
                  return (
                    <tr key={d}>
                      <th scope="row" style={{ fontWeight: 'normal' }}>{DIMENSION_LABELS[d]}</th>
                      <td>{t ? describe(t) : '—'}</td>
                      <td><Spark values={v} label={`${DIMENSION_LABELS[d]} over ${v.length} rounds`} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="small muted">{rounds} {rounds === 1 ? 'round' : 'rounds'} scored. 3 is competent, 5 is rare. One round is noise; look at the line.</p>
          </>
        )}
      </section>
      <section>
        <h2>Measured in your Draft 1s</h2>
        {measured.length < 2 ? (
          <p className="muted">These are counted, not judged. They appear once you have two sessions of at least 50 words.</p>
        ) : (
          <>
            <table className="scores small">
              <tbody>
                {MEASURES.map((m) => {
                  const v = measured.map(m.value);
                  const t = trend(v);
                  return (
                    <tr key={m.label}>
                      <th scope="row" style={{ fontWeight: 'normal' }}>{m.label}</th>
                      <td>{t ? describe(t) : '—'}</td>
                      <td><Spark values={v} label={`${m.label} over ${v.length} drafts`} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="small muted">Computed from your own text, so it holds with no mentor and no API key. Filter words and hedges are not wrong by themselves; watch the direction, not the number.</p>
          </>
        )}
      </section>
    </div>
  );
}
