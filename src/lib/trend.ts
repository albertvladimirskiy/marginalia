/** First-versus-latest for a series: the mean of the first and last few values (up to 3 each), oldest first. */
export function trend(values: number[]): { first: number; last: number; delta: number } | null {
  const n = values.length;
  if (!n) return null;
  const w = Math.max(1, Math.min(3, Math.floor(n / 2)));
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const first = n === 1 ? values[0]! : mean(values.slice(0, w));
  const last = n === 1 ? values[0]! : mean(values.slice(-w));
  const r = (x: number) => Math.round(x * 10) / 10;
  return { first: r(first), last: r(last), delta: r(last - first) };
}
