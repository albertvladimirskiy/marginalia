import { useEffect, useRef, useState } from 'react';
import { useRoute, navigate } from '../../lib/router';
import { linkDevice } from '../../sync/runtime';
import { LinkForm } from '../settings/SyncSettings';

/** `#/link?u=<worker>&t=<token>`: opened from a link made by another device. */
export function LinkDevice() {
  const { query } = useRoute();
  const params = useRef({ u: query.get('u') ?? '', t: query.get('t') ?? '' });
  const [state, setState] = useState<'linking' | 'failed' | 'manual'>(params.current.u && params.current.t ? 'linking' : 'manual');
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (state !== 'linking' || started.current) return;
    started.current = true;
    // The token must not stay in the address bar or the history.
    history.replaceState(null, '', `${location.pathname}${location.search}#/link`);
    linkDevice(params.current.u, params.current.t)
      .then(() => navigate('/'))
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : 'Could not link this device.');
        setState('failed');
      });
  }, [state]);

  return (
    <main style={{ maxWidth: 560, margin: '0 auto', padding: '8vh 16px 32px' }}>
      <h1>Link this device</h1>
      {state === 'linking' && <p className="lede">Linking and bringing your pages over…</p>}
      {state === 'failed' && <p className="note error" role="alert">{error}</p>}
      {state !== 'linking' && <LinkForm onLinked={() => navigate('/')} />}
    </main>
  );
}
