# Lumion clickthrough: working rules

Source for the artifact "Lumion Free Trial clickthrough" (slug deb09cac-e9f6-480b-a2e3-a4e909fe051e).
The old plan doc ("Free trial flows: dev scope") was deleted on 22 Dec 2026; its questions, RACI and events now live in the clickthrough.

## Layout
- `index.html`: page shell only (about 100 KB). Never read it whole, grep it.
- `live/data.js`: journeys (`D.flows`), click areas (`D.hot`), side notes (`D.topics`), numbers.
- `live/screens-r5..r11.js`, `ca-flow.js`: layers that add journeys at page load (T5 to T13, alpha).
- `live/screens-r12.js` (T14 Buy on the website checkout), `live/screens-r13.js` (T15 trial emails): drawn screens, not captures.
- `live/questions-data.js`: starting list of questions (ids are permanent, answers are keyed by them). `live/questions.js`: the Questions view. Answers live in the artifact database, collection `questions`.
  An answered question is "to apply" until marked: `ap` = `applied` or `none`, `apfor` = the exact answer text it was marked for (a changed answer is to apply again), `apn` = what changed (screen codes become links), `apon` = date.
  To apply answers, when Hush asks: read the shared `questions` collection (owner answers: `st` = `answered`, `a`, `by`, `on`; a few start as `ans` in questions-data.js), make the changes, then add only the `ap*` fields to each doc. Never change the answers. `#questions=to-apply` lists what is left.
- `live/tags.js`: purpose and platform tag per screen. `live/tips.js`: hover tips.
- `live/register.js`: the "All screens" table (`#screens`), one row per screen of Free trial · proposed. `live/register-data.js`: owners per slice and
  events per code: the starting values of the RACI and Event tracking pages.
- `live/spec-data.js`: build spec (parameter types and values, HubSpot properties). An event's parameters are its `send` list in register-data.js.
- `live/plan.js`: the RACI and Event tracking pages (`#raci`, `#events`). Owner edits are saved in `settings/raci` and `settings/events` and feed All screens.
- Tracking and links: the 12 tracking tasks, "Built in" (`TEAMS`) and the event/question/task links are `TRACK` and the block after it in `live/plan.js`. An event belongs to the one build task of what it is built in. Owner, status and dates are saved only on the task (`settings/mptasks`, keyed by task id); never store them on events.
  Addresses use permanent ids and are plain `#name`: `#task-<id>`, `#task-<screen id>--<part>`, `#ev-page-view` (event id, `-` for `_`), `#built-<id>`, `#mp-<id>`, `#q144`, `#people` (the By person tab of Tasks). Never rename an id. In-page links use `data-addr` so Back returns. `tools/check-links.cjs` (run by the QA gate) must pass.
- `live/side.js`: the notes beside a screen. Sections open and close, and the owner can change a screen's purpose and platform tag (saved with its owners as `tp`, `platform`).
- `live/datepicker.js`: the start and due date picker (two months, Save, Cancel, Clear, Working Days Only); dates stay `yyyy-mm-dd`.
- `live/colorder.js`: drag (or Shift + arrows) to reorder any table's columns, remembered in the browser; column heading tips live here too.
- `live/icons.js`: viewer only. Tool logos before HubSpot, GA4, Mixpanel and Paddle in pages and side notes.
- `live/layout.js`: viewer only. Sticky header, and the journeys and notes sidebars can be minimized (remembered in the browser).
- `live/find.js`: viewer only. Header search by screen code or name, and the "Show on map" button.
- `tools/qa-screens.cjs`: the QA gate (rule 9). `tools/render-live-images.cjs`: makes pictures for drawn screens. `tools/artifact-images.txt`: every picture that exists in the published artifacts.
- `tools/check-plan.cjs`: drift check against the last known list of codes (see rule 6). `tools/plan-codes.txt` = that list, `tools/plan-accepted.txt` = accepted drift.
- `live/fonts.css`: base64 font. Never open it.
- Images are NOT in this repo. They live in the published artifact (`live/img/*.webp`, `live/*.jpg`).
  Publishing with `publish_files` in patch mode leaves them untouched, so publish only changed files.
  A new image made locally goes up with the same publish call.

## Rules
1. Grep, do not read whole files. Cap command output (`head -c`).
2. Change data with a small script or Edit, never by retyping a file.
3. Never read images with a tool that displays them: each one costs context. Check images by sha256 only.
4. Before publishing: no page errors in headless Chrome, every click target exists, no new "No way in" gaps.
5. T codes are stable: new journeys go at the end (next is T16). Questions, owners and events are keyed by them.
6. After any change to screens, links or tags, run `node tools/check-plan.cjs`. It rewrites `tools/screens.tsv`, compares with `tools/plan-codes.txt`, and checks page errors, click targets, tags. Update `plan-codes.txt` for any new code.
7. One commit per change, with a short message. Publish from a clean commit.
9. QA gate, no exceptions: before any file goes to staging or is shown to Hush, run `node tools/qa-screens.cjs` and it must print "QA passed".
   Every screen needs a picture: the page sizes the stage from it, and a screen without one shows as a big black box (this happened with T14 and T15).
   A new drawn screen therefore ships with its picture: `node tools/render-live-images.cjs <dir>`, publish `<dir>/live/img/*` with the code, add the paths to `tools/artifact-images.txt`.
   After each publish, `list_files` on the target and confirm every path QA needs is there. Report what QA ran; never say "done" on code alone.
   For new or changed screens also get an independent review by one subagent that sees only the page and the QA output, not my conclusions.
8. Publish to staging first (see `STAGING.md`), publish to the shared artifact only after Hush has tested it.

## Conventions
See the working notes in the Product Marketing project (`claude/clickthrough-working-notes.md`) for image ids,
click area format `[x, y, w, h, targetId, label]`, `LIVE[id].l` link lists, tips wording and tags.
