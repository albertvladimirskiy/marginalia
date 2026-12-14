/** Local calendar date as YYYY-MM-DD. */
export function localDate(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Parse YYYY-MM-DD as a local date at noon (noon avoids DST edge cases). */
export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12);
}

export function addDays(s: string, n: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return localDate(d);
}

/** Monday of the week containing s (weeks run Monday–Sunday). */
export function weekStart(s: string): string {
  const d = parseDate(s);
  const offset = (d.getDay() + 6) % 7;
  return addDays(s, -offset);
}

export function weekday(s: string): number {
  return parseDate(s).getDay();
}

/** "just now", "5 min ago", "3 h ago", or the date for anything older than a day. */
export function timeAgo(ms: number, now = Date.now()): string {
  const min = Math.floor((now - ms) / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} h ago`;
  return new Date(ms).toLocaleDateString();
}
