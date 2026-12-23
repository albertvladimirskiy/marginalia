import { useSyncExternalStore } from 'react';
import type { Usage } from '../data/types';
import type { Slot } from './scheduler';
import { DEFAULT_ROTATION } from './scheduler';

export type Intensity = 'gentle' | 'standard' | 'blunt';

/** The student's own account of who they are as a writer: the mentor reads it before every round. */
export const DEFAULT_PROFILE =
  'I am a college student (finance major, data science minor) training to become a serious writer of essays, fiction, philosophical prose, screenplays and eventually a novel. I admire Dostoevsky, Sartre, Camus, Nietzsche, Tolstoy, Hemingway and Seneca.';

export interface Settings {
  name: string;
  writingTime: string;
  intensity: Intensity;
  theme: 'system' | 'light' | 'dark';
  fontSize: number;
  warmup: boolean;
  nudge: boolean;
  timerMinutes: number;
  model: string;
  lessonModel: string;
  /** Indexed by Date.getDay(): 0 = Sunday. */
  rotation: Slot[];
  onboarded: boolean;
  /** Who you are as a writer, in your words. Read by the mentor. */
  profile: string;
  /** A weakness tag you chose as your standing focus; '' lets the app suggest one from the trend. */
  focus: string;
  /** The date (YYYY-MM-DD) the chosen focus was set. */
  focusSince: string;
  lastBackupAt: number | null;
  usageTotal: Usage;
  /** When a synced setting last changed on any device (ms). 0 = never. Not user-facing. */
  syncAt: number;
}

/** Settings that follow you between devices. Theme, font size, backup time and cost stay per device. */
export const SYNCED_KEYS = ['name', 'writingTime', 'intensity', 'warmup', 'nudge', 'timerMinutes', 'model', 'lessonModel', 'rotation', 'onboarded', 'profile', 'focus', 'focusSince'] as const;

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  writingTime: '21:00',
  intensity: 'standard',
  theme: 'system',
  fontSize: 20,
  warmup: true,
  nudge: true,
  timerMinutes: 25,
  model: 'claude-sonnet-5-5',
  lessonModel: 'claude-haiku-5-5',
  rotation: DEFAULT_ROTATION,
  onboarded: false,
  profile: DEFAULT_PROFILE,
  focus: '',
  focusSince: '',
  lastBackupAt: null,
  usageTotal: { inputTokens: 0, outputTokens: 0, costUsd: 0 },
  syncAt: 0,
};

const KEY = 'marginalia.settings';
const API_KEY = 'marginalia.apiKey';
/** localStorage can be missing, stubbed, or throw (private modes, blocked storage). */
export function read(key: string): string | null {
  try {
    return typeof localStorage?.getItem === 'function' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}
export function write(key: string, value: string | null): void {
  try {
    if (typeof localStorage?.setItem !== 'function') return;
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage unavailable: settings live in memory for this visit
  }
}

function load(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(read(KEY) ?? '{}') as Partial<Settings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

let current = load();
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  return current;
}

export function updateSettings(patch: Partial<Settings>): void {
  const touchesSynced = SYNCED_KEYS.some((k) => k in patch);
  current = { ...current, ...patch, ...(touchesSynced && !('syncAt' in patch) ? { syncAt: Date.now() } : {}) };
  write(KEY, JSON.stringify(current));
  listeners.forEach((l) => l());
}

/** The synced subset, as the data that travels. */
export function syncedSettings(): Record<string, unknown> {
  return Object.fromEntries(SYNCED_KEYS.map((k) => [k, current[k]]));
}

/** Take another device's settings. Unknown keys and wrong types are ignored; syncAt is theirs, not now. */
export function applyRemoteSettings(data: Record<string, unknown>, at: number): void {
  const patch: Record<string, unknown> = {};
  for (const k of SYNCED_KEYS) {
    const v = data[k];
    const want = DEFAULT_SETTINGS[k];
    if (v !== undefined && typeof v === typeof want && Array.isArray(v) === Array.isArray(want)) patch[k] = v;
  }
  if (patch.onboarded === false) delete patch.onboarded; // one-way: no device can send another back to the welcome screen
  updateSettings({ ...patch, syncAt: at } as Partial<Settings>);
}

/** The time stamp this device offers its settings under. Zero until setup is done, so a blank device never overwrites real settings. */
export function settingsStamp(): number {
  return current.onboarded ? current.syncAt : 0;
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}

/** The API key lives only in this browser's localStorage, under its own key, never in backups. */
export function getApiKey(): string {
  return read(API_KEY) ?? '';
}

export function setApiKey(key: string): void {
  write(API_KEY, key.trim() || null);
  listeners.forEach((l) => l());
}

export function useApiKey(): string {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getApiKey,
  );
}
