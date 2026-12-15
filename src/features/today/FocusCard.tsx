import type { Session } from '../../data/types';
import { WEAKNESS_LABELS } from '../../ai/schemas';
import { microText } from '../../ai/context';
import { effectiveFocus, focusCleared, focusTrend, lastCommitment } from '../../ai/focus';
import { useSettings } from '../../lib/settings';

/** The one skill being worked on, and what you said you would try last time. Quiet: two short paragraphs. */
export function FocusCard({ sessions }: { sessions: Session[] }) {
  const s = useSettings();
  const focus = effectiveFocus(sessions, s.focus);
  const said = lastCommitment(sessions);
  if (!focus && !said) return null;
  const trend = focus ? focusTrend(sessions, focus.tag) : null;
  const cleared = focus?.chosen && s.focusSince ? focusCleared(sessions, focus.tag, s.focusSince) : false;
  return (
    <div className="small" style={{ marginTop: 28, textAlign: 'left', maxWidth: 'var(--measure)', marginInline: 'auto' }}>
      {focus && trend && (
        <p style={{ margin: '0 0 8px' }}>
          <strong>Focus: {WEAKNESS_LABELS[focus.tag]}.</strong>{' '}
          <span className="muted">
            {microText(focus.tag)}
            {trend.of > 0 && ` Named in ${trend.hits} of your last ${trend.of} rounds.`}
          </span>
          {cleared && <> None of your last three rounds mention it. <a href="#/settings">Choose the next focus.</a></>}
          {' '}<a href="#/drill">Five-minute drill.</a>
        </p>
      )}
      {said && <p className="muted" style={{ margin: 0 }}>Last time you wrote: “{said.text}”</p>}
    </div>
  );
}
