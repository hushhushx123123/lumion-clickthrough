# Lumion clickthrough: working rules

Source of the artifact "Lumion Free Trial clickthrough" (slug deb09cac-e9f6-480b-a2e3-a4e909fe051e).
The plan doc (Claude Doc "Free trial flows: dev scope", https://claude.ai/artifact/4G3Pb1QhokZcwJyfYiewcv) links to screen codes such as T1-04.

## Commands (run from the repo root, after `npm install`)
| Command | What it does |
|---|---|
| `npm test` | Loads the page in headless Chrome. Fails on page errors, new broken links, new "no way in" or "no link out" screens, untagged screens, duplicate codes, and Back-to-map not restoring pan and zoom. Known old problems are in `data/baseline.json`. |
| `npm run export` | Rewrites `data/screens.json`: every screen with page code, tags and links, taken from the final loaded page. Commit it with the change. |
| `npm run images` | Fails if a screen needs an image that is neither published (`data/images.txt`) nor in `live/`. |
| `npm run drift` | Compares the clickthrough with the plan doc's last synced state and lists what to change in the doc. |
| `npm run check` | test + export + drift. Run before every publish. |
| `npm run publish:plan` | Prints the files that changed since the last publish, for `publish_files` (patch mode). |

## Layout
- `index.html`: page shell and main script (about 100 KB). Never read it whole, grep it.
- `live/data.js`: journeys `D.flows`, click areas `D.hot`, side notes `D.topics`, numbers.
- `live/screens-r5..r11.js`, `ca-flow.js`: layers that add journeys at page load (T5 to T13, alpha). They run in the order listed in `index.html`; later layers override earlier ones.
- `live/tags.js`: one `row([...ids], purpose, source)` line per group of screens. `live/tips.js`: hover tip wording.
- `live/fonts.css`: base64 font. Never open it.
- `data/slices.json`: which screens belong to which dev slice (A to J). A person decides this; the plan doc must match.
- `data/screens.json`, `plan-synced.json`, `images.txt`, `published.json`, `baseline.json`: generated or recorded state. See below.
- Images are NOT in git. They live in the published artifact (`live/img/*.webp`, `live/*.jpg`); `data/images.txt` lists them. Put a new image in `live/` to test it, then publish it with the code.

## Workflow for a change
1. Branch. Edit with Edit or a small script, never by retyping a file.
2. `npm run check`. If `drift` reports changes, they are doc edits to make (step 5).
3. Commit (include the new `data/screens.json`).
4. Publish: `npm run publish:plan`, send the listed files with `publish_files` (patch mode, `slug` and `base_version` from the plan), then `node tools/publish-plan.js --accept NEWVERSION` and `npm run images -- --accept` if images were added. Commit those two data files.
5. Plan doc: apply the drift report as suggestions in the Claude Doc (use the Claude Docs tools). Edit only the lines the report names. Then `node tools/drift.js --mark-synced` and commit. A new screen also needs a slice in `data/slices.json`.

## Rules
1. Grep, do not read whole files. Cap command output (`head -c`).
2. Never read images with a tool that shows them: each one costs context. Check images with `npm run images`.
3. T codes are stable: new journeys go at the end (next is T14). The plan doc links to them. Within a journey a screen inserted in the middle renumbers the ones after it: that shows up in the drift report as "code shifted".
4. New screens need a tag row in `live/tags.js`, a slice in `data/slices.json`, and a link into it from another screen, or `npm test` fails with "no way in".
5. Publish from a clean commit on a branch that passed `npm run check`.
6. Do not edit `data/baseline.json` to hide a new problem. Update it (`node tools/test.js --update-baseline`) only for a problem you chose to leave, and say so in the commit.

## Conventions
- Screen id decides the image: `tn-<figma id>` > `live/img/<figma id>.webp`; `new-*` and `rival-*` > `live/<id>.jpg`; anything else > `live/img/<id>.webp`. `IMGALIAS` maps an id to another picture.
- Click area format in `D.hot[id]`: `[x, y, w, h, targetId, label]`, values 0 to 1. A label with "(not drawn)" shows as a gap on the map.
- Screens with `LIVE[id].l` (code-drawn mockups) take links from that list. When adding a link there, add it to `D.hot` as well.
- Page codes: group letter + journey number within the group + screen number (T1-04). `#T1-04` or `#<screen id>` in the address opens a screen; `#map` opens the journey map.
- More history and design notes: `claude/clickthrough-working-notes.md` in the Product Marketing project.
