import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import ReactMarkdown from 'react-markdown';
import { db } from '../../data/db';
import { restoreVersion, saveDraftText } from '../../data/drafts';
import { countWords } from '../../lib/words';
import { useSettings } from '../../lib/settings';

const NUDGES = [
  'Write the worst sentence you can think of. Then the next one.',
  'What is in the room? Name one object.',
  'What does someone want right now?',
  'Skip ahead to the part you are avoiding.',
  'Write one sentence that is only true, not good.',
  'What happened next? Just the next thing.',
  'Describe a sound.',
  'Say it badly first.',
];

const IDLE_MS = 60_000;
const AUTOSAVE_MS = 1200;

interface Props {
  draftId: string;
  timerMinutes?: number;
  minWords?: number;
  maxWords?: number;
  placeholder?: string;
  preview?: boolean;
  label?: string;
  onWords?: (words: number) => void;
  /** Called with the text on every change, for live checks beside the editor. */
  onText?: (text: string) => void;
  /** Select this span of the text and scroll to it (a new object each time, so the same span can be asked for twice). */
  reveal?: { start: number; end: number } | null;
}

/** Copies the textarea's text metrics into a hidden mirror to find the caret's y offset. */
function caretTop(ta: HTMLTextAreaElement): number {
  const cs = getComputedStyle(ta);
  const div = document.createElement('div');
  for (const p of ['font-family', 'font-size', 'line-height', 'padding-top', 'padding-left', 'padding-right', 'width', 'letter-spacing', 'word-spacing', 'box-sizing']) {
    div.style.setProperty(p, cs.getPropertyValue(p));
  }
  Object.assign(div.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', top: '0', left: '-9999px' });
  div.textContent = ta.value.slice(0, ta.selectionEnd);
  const span = document.createElement('span');
  span.textContent = '​';
  div.appendChild(span);
  document.body.appendChild(div);
  const top = span.offsetTop;
  div.remove();
  return top;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Editor({ draftId, timerMinutes, minWords, maxWords, placeholder, preview, label = 'Your draft', onWords, onText, reveal }: Props) {
  const settings = useSettings();
  const [text, setText] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  const [remaining, setRemaining] = useState((timerMinutes ?? settings.timerMinutes) * 60);
  const [running, setRunning] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const latest = useRef<string | null>(null);
  /** The text this editor last loaded or saved; a stored text that differs came from elsewhere. */
  const base = useRef<string | null>(null);
  /** Recent texts this editor wrote, so its own saves are never mistaken for another device's edit. */
  const own = useRef(new Set<string>());
  const [remoteNote, setRemoteNote] = useState<string | null>(null);
  const dirty = useRef(false);
  const lastInput = useRef(Date.now());
  /** Set by typing so the layout effect knows to run the focus-mode typewriter scroll. */
  const typed = useRef(false);

  const versions = useLiveQuery(() => db.versions.where('draftId').equals(draftId).reverse().sortBy('savedAt'), [draftId]);
  const stored = useLiveQuery(async () => (await db.drafts.get(draftId))?.text, [draftId]);

  // Load once per draft.
  useEffect(() => {
    let alive = true;
    db.drafts.get(draftId).then((d) => {
      if (!alive) return;
      setText(d?.text ?? '');
      latest.current = d?.text ?? '';
      base.current = d?.text ?? '';
    });
    return () => {
      alive = false;
    };
  }, [draftId]);

  const flush = useCallback(
    (force = false) => {
      if (latest.current === null || (!dirty.current && !force)) return;
      dirty.current = false;
      const text = latest.current;
      const baseText = base.current ?? undefined;
      base.current = text;
      own.current.add(text);
      if (own.current.size > 8) own.current.delete(own.current.values().next().value!);
      saveDraftText(draftId, text, { forceSnapshot: force, baseText }).catch(() => undefined);
    },
    [draftId],
  );

  // Another device's edit arrives through sync while this page is open. With nothing unsaved here,
  // show it; otherwise keep typing (the next save puts their text in History first).
  useEffect(() => {
    if (stored === undefined || latest.current === null || base.current === null) return;
    if (stored === latest.current || stored === base.current || own.current.has(stored)) return;
    if (dirty.current) {
      setRemoteNote('This draft changed on another device while you were writing. Your version replaces it here; theirs is saved in History.');
      return;
    }
    setText(stored);
    latest.current = stored;
    base.current = stored;
    setRemoteNote('Updated from another device.');
  }, [stored]);
  useEffect(() => {
    if (!remoteNote) return;
    const t = setTimeout(() => setRemoteNote(null), 12_000);
    return () => clearTimeout(t);
  }, [remoteNote]);

  // Debounced autosave.
  useEffect(() => {
    if (text === null) return;
    const t = setTimeout(() => flush(), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [text, flush]);

  // Save on leave: unmount, tab hidden, page closing.
  useEffect(() => {
    const onHide = () => flush(true);
    const onVis = () => document.visibilityState === 'hidden' && flush(true);
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
      flush(true);
    };
  }, [flush]);

  // Focus mode hides chrome; Escape leaves it. A layout effect declared before the
  // auto-grow so the textarea is measured with the right CSS (focus mode adds padding).
  useLayoutEffect(() => {
    document.body.classList.toggle('focus-mode', focus);
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFocus(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('focus-mode');
      window.removeEventListener('keydown', onKey);
    };
  }, [focus]);

  // Auto-grow the page so the window scrolls, not the textarea.
  // Measuring means collapsing the textarea to 'auto' for a moment. On a long draft
  // that makes the page short, the browser clamps the scroll position, and the page
  // jumps up (then the caret drags it back down: the stutter). Holding the page at its
  // current height while measuring keeps the scroll position where it is.
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    const doc = document.documentElement;
    doc.style.minHeight = `${doc.scrollHeight}px`;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
    doc.style.minHeight = '';

    // Typewriter scroll in focus mode: keep the caret line near the middle, moving the
    // page only when the caret leaves the middle band, instantly (animation reads as jitter).
    if (focus && typed.current && document.activeElement === ta) {
      typed.current = false;
      const caretY = ta.getBoundingClientRect().top + caretTop(ta);
      const h = window.innerHeight;
      if (caretY < h * 0.3 || caretY > h * 0.6) {
        window.scrollTo({ top: window.scrollY + caretY - h * 0.45, behavior: 'instant' });
      }
    }
  }, [text, focus, showPreview]);

  // Timer.
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (remaining === 0) setRunning(false);
  }, [remaining]);

  // "Keep the pen moving": a gentle prompt after ~60s idle. Never deletes anything.
  useEffect(() => {
    if (!settings.nudge) return;
    const t = setInterval(() => {
      const idle = Date.now() - lastInput.current > IDLE_MS;
      const engaged = running || (latest.current?.length ?? 0) > 0;
      if (idle && engaged) setNudge((n) => n ?? NUDGES[Math.floor(Math.random() * NUDGES.length)]!);
    }, 5000);
    return () => clearInterval(t);
  }, [settings.nudge, running]);

  const words = text ? countWords(text) : 0;
  useEffect(() => onWords?.(words), [words, onWords]);
  useEffect(() => {
    if (text !== null) onText?.(text);
  }, [text, onText]);

  function onChange(value: string) {
    setText(value);
    latest.current = value;
    dirty.current = true;
    lastInput.current = Date.now();
    if (nudge) setNudge(null);
    typed.current = true;
  }

  useEffect(() => {
    const ta = taRef.current;
    if (!reveal || !ta) return;
    ta.focus();
    ta.setSelectionRange(reveal.start, reveal.end);
    const y = window.scrollY + ta.getBoundingClientRect().top + caretTop(ta);
    window.scrollTo({ top: Math.max(0, y - window.innerHeight * 0.3), behavior: 'smooth' });
  }, [reveal]);

  async function restore(versionId: number) {
    flush(true);
    const restored = await restoreVersion(draftId, versionId);
    if (restored !== undefined) {
      setText(restored);
      latest.current = restored;
      base.current = restored;
      own.current.add(restored);
      dirty.current = false;
    }
  }

  if (text === null) return <p className="muted">Opening the page…</p>;

  const target = minWords !== undefined ? ` · target ${minWords}${maxWords ? `–${maxWords}` : '+'}` : '';
  const under = minWords !== undefined && words < minWords;
  const over = maxWords !== undefined && words > maxWords;

  return (
    <div className="editor">
      <div className="editor-bar" role="toolbar" aria-label="Editor tools">
        <span className="count" aria-live="polite">
          {words} {words === 1 ? 'word' : 'words'}
          {target}
        </span>
        {under && <span className="small">({minWords! - words} to go)</span>}
        {over && <span className="small">(over the range — cut)</span>}
        <span style={{ flex: 1 }} />
        <span aria-label="Timer" className="count">{fmt(remaining)}</span>
        <button onClick={() => setRunning((r) => !r)} aria-pressed={running}>{running ? 'Pause' : 'Start timer'}</button>
        <button onClick={() => { setRunning(false); setRemaining((timerMinutes ?? settings.timerMinutes) * 60); }}>Reset</button>
        {preview && <button onClick={() => setShowPreview((p) => !p)} aria-pressed={showPreview}>{showPreview ? 'Edit' : 'Preview'}</button>}
        <button onClick={() => setShowVersions((v) => !v)} aria-pressed={showVersions} aria-expanded={showVersions}>History</button>
        <button onClick={() => setFocus((f) => !f)} aria-pressed={focus}>{focus ? 'Exit focus (Esc)' : 'Focus'}</button>
      </div>

      {remaining === 0 && <p className="nudge">Time. Finish your sentence; nothing is lost.</p>}
      {remoteNote && <p className="nudge" role="status">{remoteNote}</p>}

      {showVersions && (
        <div className="card small" style={{ margin: '12px 0' }}>
          <strong>Version history</strong> <span className="muted">(last 20, saved every couple of minutes and when you leave)</span>
          {versions?.length ? (
            <ul className="list">
              {versions.map((v) => (
                <li key={v.id} className="spread">
                  <span>{new Date(v.savedAt).toLocaleString()} · {v.words} words</span>
                  <button onClick={() => restore(v.id!)}>Restore</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No versions yet. Keep writing.</p>
          )}
        </div>
      )}

      {showPreview ? (
        <div className="prose" style={{ margin: '16px auto' }}>
          <ReactMarkdown>{text || '*Nothing written yet.*'}</ReactMarkdown>
        </div>
      ) : (
        <textarea
          ref={taRef}
          className="page"
          aria-label={label}
          value={text}
          placeholder={placeholder ?? 'Begin.'}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => flush(true)}
          spellCheck
          autoFocus
        />
      )}
      {nudge && <p className="nudge" role="status">{nudge}</p>}
    </div>
  );
}
