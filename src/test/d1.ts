/** A stand-in for Cloudflare's D1 binding over node:sqlite, so tests run the Worker's real SQL. */
import type { D1Like, D1Statement } from '../../worker';

interface Sql {
  prepare(q: string): { all(...p: unknown[]): unknown[]; run(...p: unknown[]): unknown };
  exec(q: string): void;
}
type RunnableStatement = D1Statement & { run(): Promise<void> };

/** Resolves to null on a Node without node:sqlite (before 22.13); the suites using it then skip. */
export async function makeD1(): Promise<D1Like | null> {
  const name = 'node:sqlite'; // computed, so neither tsc nor Vite tries to resolve it at build time
  const mod = await import(/* @vite-ignore */ name).catch(() => null);
  if (!mod) return null;
  const sql = new (mod.DatabaseSync as new (path: string) => Sql)(':memory:');
  const statement = (q: string, params: unknown[] = []): RunnableStatement => ({
    bind: (...v) => statement(q, v),
    all: async <T>() => ({ results: sql.prepare(q).all(...params) as T[] }),
    run: async () => void sql.prepare(q).run(...params),
  });
  return {
    prepare: (q) => statement(q),
    async batch(list) {
      sql.exec('BEGIN');
      try {
        for (const s of list) await (s as RunnableStatement).run();
        sql.exec('COMMIT');
      } catch (e) {
        sql.exec('ROLLBACK');
        throw e;
      }
      return [];
    },
  };
}
