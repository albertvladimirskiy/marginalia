# Marginalia

A daily writing tutor that makes you write. One button on the Today screen, a ~45-minute session (warm-up, short lesson, study, draft, feedback, mandatory revision, one-line reflection), and an AI mentor that judges your sentences and never writes your work.

Everything lives in your browser (IndexedDB). It works offline, installs as a PWA, and calls the Anthropic API only for feedback and generated lessons, with your own key or through your own sync Worker. To carry your work between a computer and a phone, deploy the small Worker in `worker/` (see *Sync between devices*).

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest: streak, word count, scheduler, feedback schema/repair, backup round trip
npm run lint
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ (service worker active)
```

Node 20+ (built with Node 25). The Worker and sync tests (`worker.test.ts`, `proxy.test.ts`, `sync-engine.test.ts`) run the real Worker against SQLite through `node:sqlite`, which needs Node 22.13+; on older Node they skip themselves.

### API key

Settings → *Anthropic API key*. Use a **dedicated key with a spending limit**. The key is stored in this browser's localStorage only, sent only to `api.anthropic.com`, and never included in backups. Without a key, the 67 hand-written lessons, writing, the self-check feedback path, the Studio and the Archive all work; the app tells you where a key would add mentor feedback.

Default models: feedback and chat on `claude-sonnet-5-5`, lesson generation on `claude-haiku-5-5`. Both are selectable in Settings (Haiku 5.5 / Sonnet 5.5 / Opus 5.5).

## Sync between devices

One Cloudflare Worker with one D1 database holds your data and, optionally, your Anthropic key. There is no account system: a single long random token is the login. The free tiers cover one person.

```bash
cd worker
npx wrangler login
npx wrangler d1 create marginalia          # copy the database_id into worker/wrangler.toml
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"   # your token
npx wrangler secret put SYNC_TOKEN         # paste the token
npx wrangler secret put ANTHROPIC_API_KEY  # optional: devices then need no key of their own
npx wrangler deploy
```

Then, on the device that already holds your writing, open Settings → *Sync between devices*, enter the Worker URL (printed by `wrangler deploy`) and the token, and press *Link*. Use *Copy link for another device* and open that link on your phone: it links the phone, scrubs the token from the address bar, and pulls everything down. On an iPhone, open the link from the installed Home Screen app, because Safari and the Home Screen app keep separate storage. A fresh device can also link from the onboarding screen.

If a device asks to be linked again, its browser dropped this site's storage (an iPhone clears Safari-tab sites that go unused, and the Home Screen app keeps its pages apart from Safari, so open the icon you linked from). Nothing is lost: your writing is on the Worker and your other device. On a device that still syncs, press *Copy link for another device* and paste it into the first field of the form; you never need the original token. If no device still has the link, run `npx wrangler secret put SYNC_TOKEN` with a new token and link again.

Use a dedicated Anthropic key with a spending limit for the Worker. Whoever holds the sync token can spend that key, so treat the link like a password.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository on the `main` branch.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` lints, tests, builds with `BASE_PATH=/<repo-name>/`, and deploys. The site appears at `https://<user>.github.io/<repo-name>/`.

Routing uses `#/hash` URLs, so Pages needs no SPA fallback. To serve from a custom domain at the root, set `BASE_PATH=/` in the workflow.

## Adding lessons

- **Syllabus entries** live in `src/curriculum/syllabus.ts`, one array per track. Append a row:
  ```ts
  { level: 2, title: 'The unsent letter', objective: 'One sentence.', masterLens: 'Seneca: …', exerciseSeed: '…' }
  ```
  The id (`e-19`), default prerequisite (the previous lesson in the track), default rubric and estimated minutes are filled in by `build()`. Override any of them on the row. Any entry without a written lesson is generated just-in-time by the Tutor and cached in IndexedDB.
- **Fully written lessons** (67: all twenty Foundations lessons, level 1 of every other track, and the first twenty-four lessons beyond it in the order the scheduler reaches them) live in `src/curriculum/foundations-a.ts`, `foundations-b.ts`, `foundations-c.ts`, `level1-*.ts` and `level2-*.ts` as `LessonContent` objects, registered in `WRITTEN_LESSONS` (`src/curriculum/index.ts`). A written lesson for any syllabus id overrides generation. The test suite checks every level-1 lesson is written, bodies are 350–600 words, passages are short and sourced, with 2 questions and 3 pitfalls.
- **Copyright:** lesson prose must be original. Model passages: public-domain texts in public-domain translations only, short excerpts.

## Adding masters

Append to `MASTERS` in `src/masters/masters.ts`: method paragraph, five techniques, what to steal/avoid, three exercise templates, reading order. Describe in-copyright authors in your own words. Epigraphs for Today are in `src/masters/epigraphs.ts` (public domain and certain, or labelled "after …").

## Manual test script: the Daily Session

1. Fresh browser profile → onboarding appears. Enter a name, keep Standard, leave the key blank → **Begin Day 0**.
2. Write 100+ words. The counter shows "target 100+". Click **Save it and go to Today**. The footer shows the total.
3. Today shows only the heading, one primary button, a quiet status line, and an epigraph. The lesson is *The plain sentence*.
4. **Begin today's session** → Warm-up (5:00 timer). Write a few lines. Wait a minute idle: a "keep the pen moving" prompt appears and nothing is deleted. Try **Focus** (Esc exits) and **History**.
5. **Continue to the lesson** → read → **Study the model passage** → the button stays disabled until both answers have a sentence.
6. **Go to the exercise** → Draft 1. **Submit Draft 1** stays disabled under the minimum word count.
7. Without a key: the Self-check appears. Score each rubric line and name your priority #1 → **Revise**.
   With a key: **Get feedback** → reader response, strongest moment, ≤3 priorities with quotes, revision challenge, scores, weakness tags.
8. Draft 2 is prefilled from Draft 1. **Finish revision** without changing anything → refused ("change something"). Edit, then finish. With a key, **Did my revision fix it?** returns yes/partially/no with evidence.
9. Reflect: one sentence → **Finish today's session** → Done screen with today's word total, followed by the full session record (study answers, both drafts, feedback, revision check, reflection, mentor chat).
9a. In the session record, **Draft 1 → Draft 2** shows both drafts side by side with cuts struck through and additions highlighted (works offline). **Check my revision** (with a key) runs the short second-round check even after the session ended: priority 1 verdict, one sentence on what got better and what got worse, and Draft 2 re-scored next to Draft 1's scores.
9b. Archive → **Sessions and feedback** lists every session; opening one shows the same record. Opening a Draft 1 or Draft 2 in the Archive links back to its session.
10. Archive: the streak is 1, the heat map has today, and search finds a word from your draft. **Export all as Markdown (.zip)** (drafts plus one file per session with its feedback written out) and **Download full backup (.json)** both download. **Restore from backup…** with the JSON restores it.
11. Reload offline (DevTools → Network → Offline, after one online load of the production build): Today, the written lessons, the editor and the Archive all work. A mentor action says you are offline.

## Dependencies

| Package | Why |
|---|---|
| react, react-dom | UI (required stack) |
| dexie, dexie-react-hooks | IndexedDB with live queries (required stack) |
| zod | Validates AI output and backup files (required stack) |
| jszip | Markdown ZIP export (required stack) |
| react-markdown | Renders lesson bodies and chapter previews (required stack) |
| @anthropic-ai/sdk | Official client for the Messages API: typed errors, streaming, retry with `retry-after`, browser header. Lazy-loaded on first mentor call |
| @fontsource-variable/literata | Self-hosted Literata (no font CDN) |
| vite, @vitejs/plugin-react, typescript, vite-plugin-pwa, vitest | Build, PWA, tests (required stack) |
| fake-indexeddb (dev) | Runs the real Dexie schema in tests for the export/import round trip |
| eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals (dev) | `npm run lint` |

No router, UI kit, or state library: hash routing is 20 lines (`src/lib/router.ts`), styling is plain CSS variables.

## Architecture

```
src/
  ai/           client.ts (the only API gateway), prompts.ts, schemas.ts (zod), structured.ts (validate → repair once → raw), tutor.ts, context.ts,
                dimensions.ts (the eight fixed score dimensions and anchors), quotes.ts (verbatim-quote verification), focus.ts (standing focus)
  curriculum/   syllabus.ts (122 entries), foundations-a/b/c.ts + level1-*.ts + level2-*.ts (67 written lessons), types.ts
  masters/      masters.ts (20), epigraphs.ts
  data/         db.ts (Dexie schema + seed), drafts.ts (autosave, word log, versions), backup.ts (JSON + Markdown ZIP), types.ts
  sync/         protocol.ts (wire types), stamp.ts (updatedAt hooks, deleteRecord), merge.ts (pure decide), engine.ts (pull, merge, push), storage.ts, runtime.ts (triggers, link/unlink)
worker/         index.ts (D1 sync store + Anthropic proxy), wrangler.toml
  lib/          streak.ts, scheduler.ts, words.ts, dates.ts, settings.ts, ics.ts, router.ts, Field.tsx,
                metrics.ts (deterministic measurements), constraints.ts (live constraint checks), trend.ts
  features/     today, session, editor, lessons, library, studio, archive, settings, onboarding
  styles/       global.css
```

Domain logic (`lib/`, `data/`, `ai/`, `curriculum/`) has no React imports except the settings hook, so it can move into another app (e.g. FORGE) as plain modules.

## Assumptions

1. **Structured feedback uses `output_config.format` (JSON schema), not forced tool use.** Current docs: forcing `tool_choice` returns HTTP 400 on Sonnet 5.5 and Opus 5.5. Structured outputs give the same guarantee. Zod still validates, one repair call follows a failure, then the raw text is shown.
2. **Refusal fallback is on** for Sonnet/Opus (`fallbacks: "default"` with the `server-side-fallback-2026-07-01` beta), so a safety-classifier false positive is retried server-side on another model. Haiku has no server-side fallback. Remove it in `src/ai/client.ts` if unwanted.
3. Thinking is left adaptive (Opus 5.5 cannot disable it). Effort: `medium` for feedback, `low` for chat, lesson generation and repairs.
4. The "first 14 days fixed at Foundations" means the first 14 *completed lessons*, so a missed day never skips a lesson.
5. A day counts for the streak at **100 words added** that day (across any writing). Deleting never subtracts. Weeks run Monday–Sunday; one missed day per week is a rest; a second breaks the streak; today never breaks it.
6. "Words written" counts positive deltas on save. Draft 2's prefilled copy of Draft 1 does not count; only what you add does.
7. The rolling summary of the last 10 sessions is computed (lesson, average score, tags, revision outcome, reflection), not generated: zero cost, offline.
8. Weakness Profile = tag counts over the last 20 feedback rounds. The **standing focus** is one weakness you work on across sessions: chosen in Settings, or suggested when a tag appears in at least 2 of the last 8 rounds (newer rounds weigh more). Written lessons get that weakness's micro-constraint from a fixed map; generated lessons are asked to write one in a checkable form. A chosen focus looks cleared when three rounds since it was set are behind it and none of the last three name it.
9. Without a key, the Feedback step becomes a self-check (rubric self-scores plus your own priority #1) so revision stays mandatory and meaningful.
10. Sunday review picks the oldest untouched Draft 1/Draft 2/freewrite that is 3+ days old, 50+ words, and not reviewed before. If none exist, a lesson runs instead.
11. Friday (Long Project) opens the Studio's Daily 500 instead of a lesson. Saturday long-form cycles fiction → essay → novel → screenwriting → philosophy → compression, at 800–1,500 words.
12. Ungenerated lessons start generating automatically when a session opens on them (with a key). Without a key you can still do the exercise from the syllabus entry's objective and seed; the app says so plainly.
13. Settings live in localStorage and are included in the JSON backup; the API key is stored separately and never exported.
14. Cost estimates use list prices per million tokens: Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20.
15. Model passages are public domain in the US: Garnett, Maude, Long, Trotter and Zimmern translations, the KJV, and works published before 1930 (including *A Farewell to Arms*, "Hills Like White Elephants", and *Mrs Dalloway*). Status differs in other countries.
16. UI sans-serif is the system font stack (nothing to download); Literata is used for reading and the editor.
17. Versions are snapshotted at most every 2 minutes while typing, plus on blur, tab hide and leaving the page; 20 kept per draft.
18. Second-round (revision) feedback is deliberately short: under ~120 words, no reader response or new priorities. It re-scores Draft 2 on the same criteria Draft 1 was scored on (the mentor's, or your self-check's), and is told to move a score only when the writing changed.
19. An unfinished session can be set aside from Today; its drafts stay in the Archive, and opening it from Sessions makes it the session Today offers to resume again. Word ranges from AI-written lessons are kept achievable (minimum 50–800 words, maximum at least 100 above it).
20. New versions install in the background but wait until you choose to reload: a quiet banner says when one is ready (an installed app checks hourly). An open page never has its files swapped out from under it; if a lazy load ever fails because the page is older than the server's files, the app says so and offers a reload instead of showing the browser's error.

21. **Sync is per-record last-write-wins.** Every record carries `updatedAt`, set by Dexie hooks on each write. Seed rows are stamped 0, so a fresh device never overwrites real data. Each device remembers the version it last pushed or pulled (`syncBase`), so a change on both sides is detected as a conflict instead of silently overwritten.
22. **Drafts never lose text in a conflict.** When two devices edited the same draft, the later edit wins and the other text is kept as a new scratch draft titled "Recovered: …" (the footer links to them). Other tables (projects, reading log, sessions, lessons) are plain last-write-wins: the same project edited on two devices between syncs keeps one edit.
23. Deletes sync as tombstones, and only through `deleteRecord`. Editing something another device deleted brings it back as a Recovered copy.
24. The open editor adopts a newer text from another device when you have not typed since the last save ("Updated from another device."). If you have typed, your text wins and the other device's text is saved to that draft's History first.
25. Word-log rows are per device (`date|project|device`) and every reader sums them, so two devices never overwrite each other's counts. Version history (`versions`) stays on the device that made it. Theme, text size and cost totals are per device; name, models, goals and the like sync.
26. Sync runs on open, after local writes (throttled to once per 8 seconds), when the tab becomes visible or the network returns, and every 60 seconds while visible. Restoring a backup while linked is a merge: restored rows are stamped now and win over older remote copies.
27. Link the device that holds your writing first. A second device that already has real data of its own merges per record, so nothing is dropped, but the first link is cleanest from the device you have been using.
28. **Counting is code, judging is the mentor.** `lib/metrics.ts` measures sentence length and variation, filter words, forms of "to be", hedges, intensifiers, -ly words, possible passives, repeated openers and words, and the share of text in quotation marks. The feedback and revision prompts receive these as `<measured_facts>` and `<measured_change>` and are told never to recount or contradict them. -ly words and passives are heuristics and are labelled approximate. Sentences split after . ! ? … when a capital, digit or opening quote follows (so `"Are you coming?" he asked.` is one sentence and `Mr. Smith` is not split).
29. **Live constraint strip.** While you draft or revise, the lesson's mechanically checkable constraints are checked against your text as you type: "No sentence longer than N words", "No paragraph longer than N sentences", "Banned: …" / "No filter verbs: …", "At most N uses of …" (including "to be"), "At least N sentences under/over M words", and "At least N% dialogue" (quoted text only; blind to screenplay format). Other constraints stay written instructions, unchecked. Generated lessons are asked to phrase constraints in those forms. About a sixth of the written lessons currently have at least one checkable constraint; a recurring-weakness micro-constraint adds more.
30. **Quotes are verified in code.** Every quote the mentor gives (strongest moment, each priority's evidence, the revision-check evidence) is searched for in your text. Near-misses (curly versus straight quotes, case, whitespace, dashes, an ellipsis joining separated pieces) are snapped to your exact words. If a quote is not in your text, the model is asked once to replace it; if it still is not, the feedback is kept and that quote is marked "Not found word for word in your text".
31. **Eight fixed dimensions** (clarity, concreteness, economy, precision, rhythm, structure, voice, depth) are scored 1–5 on every mentor round against written anchors at 1, 3 and 5, alongside the lesson's own rubric. The prompt no longer shows earlier scores or asks the model to stay consistent with them, because that anchored scores to the model's own past numbers. The Archive's Progress tab shows each dimension's trend (the first and last few rounds averaged) and the measured numbers over time; rounds scored before this existed have no dimensions and are left out.
32. **The mentor reads the whole session**, not only Draft 1: your warm-up freewrite (as unedited voice), your study answers, your standing focus (with its measured trend where one exists), and what you said you would try in your last reflection. A `follow_through` note says whether the draft shows it. The student blurb is no longer hardcoded: Settings → "About you as a writer", synced between devices.
33. During revision, each priority is pinned to the passage it quotes: a margin note says whether that passage is still in Draft 2 and "Find it" selects it in the editor; once it is gone, the note says it was changed or cut.
34. **Foundations 15–20 take the Thursday style slot** after the fortnight, about six weeks, then the slot returns to the style track. If your rotation in Settings already has a Foundations day, nothing changes. The Imitation Gym's evidence quote is verified like the mentor's other quotes: a near-miss is snapped to your words, and one that cannot be found is labelled as the mentor's paraphrase.
35. **Five-minute drill** (`#/drill`, linked from the focus card on Today): three sentences from your own recent drafts that trip your standing focus, which you rewrite. Code measures each rewrite with the same approximate counters as the Progress tab (filter words, forms of “to be”, hedges and possible passives, sentence-length variation, or word count for a cut-by-a-third economy drill). No key needed, nothing is sent anywhere, and nothing is saved. It cannot tell whether you kept the meaning.
36. **Review days pick the draft that shows your focus most.** When the standing focus has a counter (filter words, “to be”, hedges and passives, sentence-length variation), Sunday's review offers the eligible draft with the worst number first; otherwise it is the oldest untouched draft, as before.

## Known limits

- **Live API calls were not exercised during the build** (no key was available). Request shapes follow the installed SDK's types and the current docs; the parsing, repair and fallback logic is unit-tested with a mocked model, and the prompts the mentor receives are asserted in tests. The no-key and offline paths were checked in a browser. Check one feedback round on first use. In particular, how the real model scores the eight dimensions against their anchors, and how often it needs the one quote repair, are untested; a small eval set (a few drafts with planted flaws) is the next thing to build once a key is available.
- Feedback now carries more: about 600 more input tokens for the dimension anchors, the measured facts and the session context, and eight more scored fields in the output. Expect roughly 10–20% more per round than before; the cost card in Settings shows the real figure.
- Quotes are verified in first-round feedback, the revision check and the Imitation Gym. Editor-mode notes are free text with no structured quote field, so they are not checked.
- Model passages were transcribed from well-known public-domain texts; spot-check them against Project Gutenberg if exact wording matters to you.
- **Lessons beyond level 1 are being written in the order the scheduler reaches them** (30 of 85 so far; the other 55 are still generated). Where no public-domain text fit, the passage is an original demonstration and says so in its source line. Quoted public-domain lines were typed from memory and have not been checked against Gutenberg.
- **Sync was verified against a real Worker handler on SQLite and in two browser profiles, not against a deployed Cloudflare Worker, and not on a real iPhone.** `wrangler deploy --dry-run` bundles the Worker. First run: link two devices and edit the same draft on both.
- Sync is eventual, not live: a change reaches the other device within about a minute while it is open and visible, or on its next open. Offline edits sync when the connection returns.
- Backups still work independently of sync; without a link, restoring replaces everything.
- Structured feedback shows a "Reading your draft…" state rather than streaming tokens (partial JSON isn't readable). Chat streams.
- Archive search is an in-memory substring match (fine for thousands of drafts).
- Daily reminders are an `.ics` calendar file only, by design (no push server).
- Browsers may decline `navigator.storage.persist()`; the Archive shows the status.
- Main bundle is ~329 kB gzipped (React, Dexie, zod, Markdown, and the text of 67 written lessons); the SDK (~80 kB) loads on first mentor call.
- `npm audit` reports moderate/low advisories in build-time tooling only (typescript-eslint, workbox-build); `npm audit --omit=dev` is clean.
- Not built (stretch): Cloudflare Worker proxy, spaced repetition of techniques, weekly review report.
