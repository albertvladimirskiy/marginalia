import { beforeEach, describe, expect, it } from 'vitest';
import { settingsPort } from '../sync/runtime';
import { applyRemoteSettings, DEFAULT_SETTINGS, getSettings, settingsStamp, updateSettings } from '../lib/settings';

// A device that had not finished setup used to push "onboarded: false" as its newest settings,
// and every other device adopted it and showed the welcome screen over its own pages.
beforeEach(() => updateSettings({ ...DEFAULT_SETTINGS }));

describe('settings that travel between devices', () => {
  it('never sends a finished device back to the welcome screen', () => {
    updateSettings({ onboarded: true, name: 'A' });
    applyRemoteSettings({ onboarded: false, name: '' }, 5_000);
    expect(getSettings().onboarded).toBe(true);
    expect(getSettings().name).toBe(''); // the rest of the record still follows last-write-wins
  });

  it('lets a device in setup take the finished settings from another device', () => {
    applyRemoteSettings({ onboarded: true, name: 'A' }, 7_000);
    expect(getSettings().onboarded).toBe(true);
    expect(getSettings().name).toBe('A');
  });

  it('offers nothing to sync until setup is finished', () => {
    updateSettings({ name: 'typed during setup' }); // stamps syncAt, but onboarded is still false
    expect(getSettings().syncAt).toBeGreaterThan(0);
    expect(settingsStamp()).toBe(0);
    expect(settingsPort.read().at).toBe(0); // what the sync actually reads
    updateSettings({ onboarded: true });
    expect(settingsStamp()).toBe(getSettings().syncAt);
    expect(settingsPort.read().at).toBe(getSettings().syncAt);
  });
});
