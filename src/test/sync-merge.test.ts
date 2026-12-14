import { describe, expect, it } from 'vitest';
import { decide, worthKeeping } from '../sync/merge';

describe('decide', () => {
  it('skips a version it already holds: its own push coming back, or an identical stamp', () => {
    expect(decide(100, 100, 100)).toBe('skip');
    // edited again since the push: the old push coming back is not a conflict
    expect(decide(200, 100, 100)).toBe('skip');
    expect(decide(100, undefined, 100)).toBe('skip');
  });

  it('takes the remote when nothing local changed since the last sync', () => {
    expect(decide(100, 100, 200)).toBe('apply');
    expect(decide(undefined, undefined, 200)).toBe('apply');
    expect(decide(undefined, 100, 200)).toBe('apply');
  });

  it('never lets an unedited seed (stamp 0) stand against a real edit', () => {
    expect(decide(0, undefined, 500)).toBe('apply');
  });

  it('calls it a conflict when both sides changed, and the newer stamp wins', () => {
    expect(decide(300, 100, 200)).toBe('conflict-local-wins');
    expect(decide(200, 100, 300)).toBe('conflict-remote-wins');
    // a record this device has never synced but already holds is local work too
    expect(decide(300, undefined, 200)).toBe('conflict-local-wins');
  });
});

describe('worthKeeping', () => {
  it('keeps a differing loser, ignores whitespace-only differences and empty text', () => {
    expect(worthKeeping('My text', 'Other text')).toBe(true);
    expect(worthKeeping('My  text\n', 'My text')).toBe(false);
    expect(worthKeeping('', 'Other')).toBe(false);
    expect(worthKeeping(undefined, 'Other')).toBe(false);
    expect(worthKeeping('Something', undefined)).toBe(true);
  });
});
