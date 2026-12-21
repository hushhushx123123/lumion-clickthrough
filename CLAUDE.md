# Lumion clickthrough: working rules

Source for the artifact "Lumion Free Trial clickthrough" (slug deb09cac-e9f6-480b-a2e3-a4e909fe051e).
The plan doc (Claude Doc "Free trial flows: dev scope") links to its screen codes (T1-04 etc.).

## Layout
- `index.html`: page shell only (about 100 KB). Never read it whole, grep it.
- `live/data.js`: journeys (`D.flows`), click areas (`D.hot`), side notes (`D.topics`), numbers.
- `live/screens-r5..r11.js`, `ca-flow.js`: layers that add journeys at page load (T5 to T13, alpha).
- `live/tags.js`: purpose and source tag per screen. `live/tips.js`: hover tips.
- `live/fonts.css`: base64 font. Never open it.
- Images are NOT in this repo. They live in the published artifact (`live/img/*.webp`, `live/*.jpg`).
  Publishing with `publish_files` in patch mode leaves them untouched, so publish only changed files.
  A new image made locally goes up with the same publish call.

## Rules
1. Grep, do not read whole files. Cap command output (`head -c`).
2. Change data with a small script or Edit, never by retyping a file.
3. Never read images with a tool that displays them: each one costs context. Check images by sha256 only.
4. Before publishing: no page errors in headless Chrome, every click target exists, no new "No way in" gaps.
5. T codes are positional (group letter, journey number, screen number): inserting or removing a screen or journey shifts every code after it, and the plan doc quotes them. So new journeys go at the end (next is T14), new screens are appended to a journey where possible, and any change that shifts codes must be followed by a doc update. The stable key is the screen id.
6. After any change to screens, links, tags or page questions: run the scope-auditor agent (see Doc sync below).
7. One commit per change, with a short message. Publish from a clean commit.

## Conventions
See `claude/clickthrough-working-notes.md` (in this repo) for image ids, click area format `[x, y, w, h, targetId, label]`,
`LIVE[id].l` link lists, tips wording, tags and what each layer file adds.

The notes were written before the tools in `tools/` existed. Where they differ, this file wins:
- They mention `npm run check`, `data/images.txt`, `data/screens.json`, `data/plan-synced.json`, `data/slices.json` and `build.js`. None of these are in the repo. The equivalents are `tools/check.js`, `manifest.json`, `sync.json` and `qids.json`.
- Their file map stops at r7; the repo also has `screens-r8..r11.js` (sign-up kit, tags in `tags.js`, T13 Mac or phone route, First AI edit guide, Lumion AI alpha screens).
- "New journeys go at the end (T13 next)": T13 now exists, so the next is T14.
- Codes are numbered per group, so a new journey at the end of T never renumbers the others, but inserting a screen or journey in the middle does. Keep that in mind for the plan doc.
- The notes say the doc lists T3-03; that was fixed in the doc on 21 Dec and the doc is synced (`sync.json`).
- Their open list of pre-existing broken links matches the 3 in `tools/baseline.json`.

## Tools (`tools/`, need playwright)
- `node tools/check.js`: page errors, new broken links, new "No way in" gaps (baseline in `tools/baseline.json`; `--update-baseline` only when a gap is accepted on purpose).
- `node tools/manifest.js`: writes `manifest.json` (code, id, name, tags, links, questions per screen) from the page itself.
- `node tools/doc-parse.js ...` then `node tools/drift.js`: compare manifest with the plan doc and with `sync.json`.
- `node tools/qids.js`: gives page questions stable ids (`Q-<topic>-NN`, registry `qids.json`, readable list `questions.md`). Run after manifest.js whenever questions are added, answered or reworded. To reword a question and keep its id: `node tools/qids.js rename Q-x-01 "new wording"` first.
- `node tools/sync.js "<doc note>"`: records that doc and clickthrough match. Refuses while drift.js has hard errors.

## Agents (`.claude/agents/`)
- `verifier`: fresh read-only check after each change (runs check.js, reviews the diff). Give it the diff only.
- `scope-auditor`: compares the plan doc with the clickthrough and proposes doc edits. Run per batch and before publishing.
The main session builds. It never marks its own work as checked.

## Doc sync
The clickthrough owns screens, codes, titles, links and tags. The plan doc owns scope decisions and answers to open questions.
Flow: change -> verifier -> commit -> scope-auditor -> apply the proposed doc edits as suggestions (user confirms) -> re-run auditor until drift.js has 0 hard errors -> `node tools/sync.js` -> commit sync.json -> publish.
Questions: refer to them by id (`Q-newhome-01`) in the plan doc and in comments. An answered question leaves the page list, so its id turns "retired" and drift.js asks for the answer to be recorded in the doc. The doc may only mention ids that exist.
Commit messages end with `Doc: synced` or `Doc: none`. `none` is only valid if drift.js shows no doc impact.
Never publish while drift.js shows hard errors or doc impact that has not been synced.
