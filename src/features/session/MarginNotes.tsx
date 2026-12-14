import type { FeedbackResult } from '../../data/types';
import { locate } from '../../ai/quotes';

export interface Span {
  start: number;
  end: number;
}

/**
 * Each priority, pinned to the passage it quotes. While you revise, it says whether that passage is
 * still in Draft 2 and takes you to it; once it is gone, the sentence has been changed or cut.
 */
export function MarginNotes({ result, text, onFind }: { result: FeedbackResult | undefined; text: string | null; onFind: (at: Span) => void }) {
  if (!result?.ok) return null;
  return (
    <details open style={{ margin: '12px 0' }}>
      <summary>Margin notes</summary>
      <ol className="list">
        {result.data.priorities.map((p, i) => {
          const missing = result.unverified?.includes(p.evidence);
          const at = missing || text === null ? null : locate(p.evidence, text);
          return (
            <li key={i}>
              <strong>{p.issue}</strong>
              <blockquote className="passage">{p.evidence}</blockquote>
              {missing ? (
                <span className="small muted">This quote was not in your text, so there is nothing to find.</span>
              ) : text === null ? null : at ? (
                <span className="small">
                  Still in Draft 2. <button onClick={() => onFind({ start: at.start, end: at.end })}>Find it</button>
                </span>
              ) : (
                <span className="small muted">No longer in Draft 2: changed or cut.</span>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
