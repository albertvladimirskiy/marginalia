# Marginalia — notes for Claude

Daily writing tutor PWA. Vite + React 19 + TypeScript (strict, `noUncheckedIndexedAccess`), Dexie, zod, plain CSS. Spec: `PROMPT.md` (local only, git-ignored; it may be absent). Plan: `PLAN.md`. User docs, assumptions and known limits: `README.md`.

## Commands

- `npm run dev` / `npm run build` / `npm run lint` / `npm test` / `npm run preview`
- All three of build, lint and test must pass before committing.

## Map

- `src/ai/client.ts` is the **only** place that talks to the Anthropic API (SDK lazy-imported, `dangerouslyAllowBrowser`). Errors are normalized to `AiError` with readable messages.
- Structured output: `output_config.format` from zod via `zodOutputFormat`, then `getStructured` (validate → one repair → raw fallback). Forced `tool_choice` is a 400 on Sonnet/Opus 5.5; don't use it.
- `src/ai/prompts.ts` holds the persona and task prompts. The Tutor never writes the student's prose. The student blurb comes from `settings.profile`, not from code.
- Mentor facts, not guesses: `src/lib/metrics.ts` (pure measurements) feeds the feedback prompt as `<measured_facts>` and the Progress tab; `src/lib/constraints.ts` turns checkable lesson constraints into the live strip; `src/ai/quotes.ts` verifies every quote the mentor gives (`verifyFeedback` / `verifyRound2`) and `getStructured`'s `check` hook uses it for the single repair. Never render a mentor quote that has not been through it.
- `src/ai/dimensions.ts`: the eight fixed score dimensions and their anchors (stored as `Feedback.dimensions`; rows from before they existed lack it, so read with `?? []`). `src/ai/focus.ts`: the standing focus (chosen in settings or suggested), pure.
- `src/data/db.ts`: Dexie schema v1 + first-run seed (novel project, reading log). Bump the version and add an upgrade if the schema changes.
- `src/data/drafts.ts`: `saveDraftText` is the single write path for writing. It logs positive word deltas to `wordLog` (streak/stats source) and snapshots versions (max 20).
- `src/sync/` (device sync) and `worker/` (Cloudflare Worker: D1 store + Anthropic proxy). Records carry `updatedAt`, stamped by Dexie hooks in `stamp.ts`. `merge.ts` (`decide`) is pure; `engine.ts` does pull → merge → push over an injected transport; `runtime.ts` owns triggers and link/unlink. `client.ts` falls back to the linked Worker's `/anthropic` proxy when there is no local key.
- `src/lib/scheduler.ts` (rotation) and `src/lib/streak.ts` are pure and unit-tested; keep them free of React and Dexie. `src/lib/drill.ts` (five-minute drills on the student's own sentences, `#/drill`) is pure too: it picks items and judges rewrites with `metrics.ts`, no model.
- `src/features/session/Session.tsx`: the step machine (warmup → lesson → study → draft → feedback → revise → reflect → done). Session drafts are created once via `ensureDraft`; read their ids from the live session row. A finished session renders `SessionRecord` (the history view); it must never trigger lesson generation.
- `src/data/sessionMarkdown.ts`: pure session → Markdown (feedback written out), used by the ZIP export.
- Curriculum: `src/curriculum/syllabus.ts` (rows per track), 67 written lessons in `foundations-*.ts`, `level1-*.ts` and `level2-*.ts` (a test requires every level-1 entry to have one; level-2 lessons are written in arrival order). Some model passages are labelled original demonstrations where no public-domain text fit.

## Conventions

- Synced tables: drafts, sessions, lessons, projects, readingLog, wordLog. Delete from them only through `deleteRecord` (`src/sync/stamp.ts`), which writes a tombstone; a bare `.delete()` never reaches the other device. Seeds carry `updatedAt: 0`. `wordLog` ids are per device (`date|projectId|deviceId`); read by summing rows, never by looking one up. `versions` is device-local.
- `onboarded` only ever goes false to true across devices (`applyRemoteSettings` drops a remote false), and a device still in setup offers no settings to sync (`settingsStamp`); otherwise a blank device's defaults overwrite real settings and hide every page behind the welcome screen.
- New synced setting keys go in `SYNCED_KEYS` in `src/lib/settings.ts`; `updateSettings` stamps `syncAt` for them. Anything that must not leave the device (key, theme, usage) stays out.
- A schema change needs a new Dexie version with `updatedAt` stamped in its upgrade; a new synced table also goes in `SYNC_TABLES` (`src/sync/protocol.ts`).
- The Editor must not blindly save over text another device changed: it tracks `base`/`own` and passes `baseText` to `saveDraftText`.

- A new mechanical lesson constraint form goes in `src/lib/constraints.ts` with a test, and in the forms listed in `LESSON_TASK` (`prompts.ts`) so generated lessons use it. Heuristic metrics must say "approximate" wherever they are shown or sent to the model.
- Feedback prompts must not include earlier scores or ask for consistency with them; scoring is against the written anchors only.
- Hash routes (`#/archive/:id`), see `src/lib/router.ts`.
- Inputs bound to Dexie rows use `src/lib/Field.tsx` (local state, so live queries don't move the cursor).
- Colors are CSS variables in `src/styles/global.css`; one accent. No emoji, badges or confetti anywhere, including UI copy.
- In JSX text, type real characters (’ —), not `\u` escapes; escapes only work inside JS strings.
- Copyright: original lesson prose; public-domain passages only; describe in-copyright authors in your own words.
- localStorage access goes through the guarded helpers in `src/lib/settings.ts`.
