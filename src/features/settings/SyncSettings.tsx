import { useState } from 'react';
import { buildLink, linkDevice, normalizeWorkerUrl, parseLinkText, syncNow, unlinkDevice, useSyncStatus } from '../../sync/runtime';
import { useSyncLink } from '../../sync/storage';
import { timeAgo } from '../../lib/dates';

/** Worker address and token, to link this device. Also used on the onboarding screen. */
export function LinkForm({ onLinked }: { onLinked?: () => void }) {
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pasting a whole link from another device fills both fields.
  function onUrl(value: string) {
    const parsed = parseLinkText(value);
    if (parsed) {
      setUrl(parsed.url);
      setToken(parsed.token);
    } else setUrl(value);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await linkDevice(url, token);
      setToken('');
      onLinked?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not link this device.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="field">
        <label htmlFor="sync-url">Worker address, or a link from another device</label>
        <input id="sync-url" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="https://marginalia-sync.yourname.workers.dev" value={url} onChange={(e) => onUrl(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="sync-token">Sync token</label>
        <input id="sync-token" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={token} onChange={(e) => setToken(e.target.value)} />
      </div>
      {error && <p className="note error" role="alert">{error}</p>}
      <button type="submit" className="primary" disabled={busy || !normalizeWorkerUrl(url) || !token.trim()}>{busy ? 'Linking…' : 'Link this device'}</button>
      <p className="small muted" style={{ marginTop: 8 }}>
        Lost the token? You don’t need it. On a device that is still linked, open Settings → Sync between devices, press “Copy link for another device”, and paste that link into the first field.
      </p>
    </form>
  );
}

export function SyncSettings() {
  const link = useSyncLink();
  const status = useSyncStatus();
  const [copied, setCopied] = useState(false);

  if (!link) {
    return (
      <>
        <h2>Sync between devices</h2>
        <p className="small muted">
          Write on your computer, pick up on your phone. Sync runs through a small Cloudflare Worker that you deploy once into your own account; the steps are in the project README under “Sync between devices”. Nothing is shared with anyone else.
        </p>
        <LinkForm />
        <p className="small muted" style={{ marginTop: 12 }}>
          On an iPhone or iPad, install Marginalia to the Home Screen first, then link from inside it: the installed app keeps its pages separately from Safari.
        </p>
      </>
    );
  }

  async function copy() {
    await navigator.clipboard?.writeText(buildLink(link!)).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  }
  async function unlink() {
    if (!window.confirm('Stop syncing on this device? Its pages stay here and nothing is deleted anywhere. Your other devices keep syncing.')) return;
    await unlinkDevice();
  }

  const line =
    status.phase === 'syncing' ? 'Syncing…'
    : status.phase === 'error' || status.phase === 'offline' ? status.error
    : status.lastSyncAt ? `Last synced ${timeAgo(status.lastSyncAt)}.` : 'Not synced yet.';

  return (
    <>
      <h2>Sync between devices</h2>
      <p>Linked to <code>{new URL(link.url).host}</code>.</p>
      <p className={status.phase === 'error' || status.phase === 'offline' ? 'note error small' : 'small muted'} role={status.phase === 'error' ? 'alert' : undefined}>{line}</p>
      {status.recovered > 0 && (
        <p className="note small">
          {status.recovered} conflicting {status.recovered === 1 ? 'edit was' : 'edits were'} kept as drafts titled “Recovered:” in the <a href="#/archive">Archive</a>. Both versions of a draft you edited on two devices at once are there; keep the one you want.
        </p>
      )}
      <p className="small muted">
        {link.ai
          ? 'Mentor feedback goes through your Worker, which holds the Anthropic key, so this device needs no key of its own.'
          : 'Your Worker has no Anthropic key, so mentor feedback needs a key saved on this device (below).'}
      </p>
      <div className="row">
        <button onClick={() => syncNow()} disabled={status.phase === 'syncing'}>Sync now</button>
        <button onClick={copy}>{copied ? 'Link copied' : 'Copy link for another device'}</button>
        <button onClick={unlink}>Unlink this device</button>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>
        The link contains your sync token: send it only to yourself, and keep a copy in a private note or password manager so a device that loses its link can be relinked. The token also lets whoever holds it use the Worker’s Anthropic key, so keep a spending limit on that key.
      </p>
    </>
  );
}
