# Lumion clickthrough: working notes
 
Updated 21 Dec 2026.
 
## The two artifacts
| Artifact | What is in it |
|---|---|
| **Lumion Free Trial clickthrough** (main, deb09cac-e9f6-480b-a2e3-a4e909fe051e) | Free trial · proposed (T1–T12), Free trial · new design (N), Lumion alpha (live). Journey map, `#map`, `?live=1#map`. Plan doc links point here. |
| **Lumion journeys archive** (58d48ff6-b663-47ff-955e-99791d2d67fa) | Website today (W), Trial emails (E), Competitor · D5 Render (C), Purchase (P), Subscription (S), Other plan views (V). 28 journeys, 191 screens. No map. |
 
Screen codes are numbered per group (T1-04 = group T, journey 1, screen 4), so moving groups never renumbers T codes. Keep T codes stable: the plan doc links to them. New journeys go at the end (T13 next).
 
## Repo (from 21 Dec): work here first
Source for the main artifact is now in GitHub: `hushhushx123123/lumion-clickthrough` (private). Work on it in Claude Code; `CLAUDE.md` in the repo has the commands and workflow, and takes precedence over the rules below.
- Code and data are in git. Images are not: they stay in the published artifact, listed in `data/images.txt`. Publish in patch mode so they are never re-sent.
- `npm run check` = tests (page errors, broken links, no-way-in, tags, Back-to-map) + screen export (`data/screens.json`) + plan-doc drift report.
- Drift report: compares the clickthrough with the state the plan doc was last synced to (`data/plan-synced.json`) and lists the exact doc lines to change. No need to read the doc. Dev slices are in `data/slices.json`.
- First drift finding: slice C in the doc lists T3-03, which does not exist (Microsoft sign-up has two screens).
- Not done on purpose: flattening `screens-r5..r11` into plain data. The layers contain code that builds screens at load, so a flat file would change behaviour. Revisit only if edits stay expensive.
- The archive artifact (Website, Emails, Competitors, Purchase, Subscription, Other plans) is not in the repo yet.
 
## File map (main artifact)
- `index.html` — page code only (about 100 KB). Never read it whole; grep it.
- `live/data.js` — final journey data for T1–T4 and N: `D.flows`, `D.hot` (click areas), `D.topics`, `D.num`, `D.badge`, plus `MAIL`. Content edits go here.
- `live/screens-r5.js`, `screens-r6.js`, `ca-flow.js` — add T5 (floating seat pricing) and the alpha group at page load.
- `live/screens-r7.js` — adds T6–T12 at page load: journeys, topics, click areas, and the entry links on existing T screens (`ADD`). Also drops map gaps that T6–T12 now cover.
- `live/fonts.css` — brand font (base64). Never open.
- `live/img/<id>.webp` — Figma frames (N group). `live/*.jpg` — T mockups (`new-*`) and alpha (`rival-ca-*`).
- The archive has the same shell with its own `live/data.js` and no r5/r6/r7 scripts.
 
## Cheap-work rules (older, for work done inside claude.ai without the repo)
1. Fetch a local copy once with `read_file` using `paths`, then grep. Do not use `read_artifact` on index.html.
2. Change data with a small script, then `publish_files` (patch mode) with only the changed files.
3. Always cap command output (`head -c`, grep). One uncapped dump cost about 10 MB.
4. Check in headless Chrome: no page errors, every click target exists, Back-to-map returns to the same pan and zoom, no "No way in" gaps on new screens.
5. Sub-agents only for independent chunks (for example one per journey group, or the archive). Give each one file and one task.
 
## Conventions
- Screen id decides the image: `tn-<figma id>` → `live/img/<figma id>.webp` (T copy of a Figma frame); `new-*`/`rival-*` → `live/<id>.jpg`; `web-live-NN-name` → `live/NN-name.jpg`; `mail-N` → `live/mail-N.jpg`; anything else → `live/img/<id>.webp`.
- Click area format in `D.hot[id]`: `[x, y, w, h, targetId, label]`, values 0–1 of the screen. A label with "(not drawn)" makes the map show a gap.
- Screens with `LIVE[id].l` (mockups with a link list) take their map edges from that list. When adding a link to such a screen, add it to `D.hot` and to `LIVE[id].l`.
- Back returns to the map at the same pan and zoom if the screen was opened from the map.
- Click areas are on by default on every screen (`jrHL=true` in the shell; the header button still toggles them off).
- Hover tip on every click area (`live/tips.js`, loaded after `data.js`): bold label plus where it goes. Real URL when the target mockup shows one in its browser bar (read from `LIVE[id].h`, the `<b>host</b>/path` bar); otherwise a short description: email app (mail screens, "check your inbox"), Lumion Pro desktop app, Google or Microsoft sign-in window, prototype-only "Next screen", "Not drawn yet", else "Goes to the screen <name>". The wording rules are the regexes at the top of `tips.js`. To give a Figma screen a real URL, put a browser bar in its `LIVE` html or extend `url()` in `tips.js`.
- `tips.js` is the same in main and archive. The shell edits live in `build.js` (string replaces on the built html).
 
## Added 21 Dec: T6–T12, built from the new-design frames
| Code | Journey | Screens | Entry from |
|---|---|---|---|
| T6 | Verification code problems | 5 | T1-07 Send a new code; T4-01 Verify email |
| T7 | Existing account and sign-in | 3 | T1-06 email field; T4-04 Sign in with email |
| T8 | Reset password | 5 | T4-04 Reset password; T7-02 Forgot password |
| T9 | Device check before install | 3 | T1-12 Run the benchmark |
| T10 | Student or educator route | 3 (T10-03 is T4-05) | T1-06 email field |
| T11 | Country and email rules | 5 | T1-06 country and email fields |
| T12 | Trial days left and expiry | 4 | T1-45 Trial status, Home in the sidebar |
 
Fixed on the way: T4-05 Continue with the trial pointed at a missing screen; it now goes to Questions step 1 (T1-10).
 
## Added 21 Dec: shared sign-up kit (`live/screens-r8.js`, loaded after r7)
- `LUMSIGNUP.panel()` is the one definition of the left side of every sign-up, sign-in and code screen (One free account for all of Lumion, four ticks, No credit card needed). It is re-applied at load to the screens that already had a panel (T1-06 and friends, `new-07e` browser sign-in) and used to build the screens that were Figma pictures. Edit the copy in `COPY` at the top of r8.
- Rebuilt as live screens (ids `tn-108-22973/22925/23406/23459/23310/23132/23185/23079/23026`, `tn-471-11382`, `tn-462-10277/10771/10686/10609/10478`): same layout as Create account, Continue with Google + Continue with Microsoft, flag in the country field, Lumion logo. Code screens use a dashed Prototype only panel for the wrong-code branches.
- Flags: Netherlands, Hungary, France, United States, Pakistan, Turkey in `LUMSIGNUP.flag`. Add a country there when a new one is shown.
- Lumion Cloud logo: Figma pictures with it baked in (T9 benchmark, T12 home screens) are wrapped so the Lumion logo covers it.
- Left alone on purpose: Free trial · new design (N) is the Figma record, unchanged, and still has the Cloud logo and the old panel; `new-04m`, `new-04m2` (Mac or phone) keep their Lumion AI copy because the Pro trial text does not apply; Reset password (T8) has no left panel.
- Side-panel notes on these screens carry the rules (shared panel, Microsoft next to Google, flags, logo).
 
## Added 21 Dec: tagging system (`live/tags.js`, loaded after r8)
- Every screen has one **purpose** (14 values in 5 stages: Find, Account, Get running, Use, Trial and billing) and one **source** (8 values: Lumion.com, Account page, Web app, Pro app, Installer, Email, Google/MS, Support site). All 160 screens in all groups are tagged; `TAGS.missing()` lists any that are not.
- One table: `ROWS` in `tags.js`, keyed by screen id. `tn-` copies share the tag of the Figma frame they copy. To tag a new screen add its id to a `row([...], purpose, source)` line.
- "Where exactly" comes from the browser bar on the live screen when it has one, otherwise from the source description.
- Clickthrough: chips next to the page code and a Tags block (purpose meaning, where) in the side panel.
- Journey map (`index.html`): chips above every screen, a Tags checkbox, Purpose and Source filters, Clear, and an "N of M screens" count. Matching screens get a ring, the rest fade; clicking a chip filters by it. The hover preview shows both tags. Gold-path gap boxes were moved up to make room for the chips (`TG` in `build()`).
- Tags page (header button, `#tags`): the taxonomy with counts, Show on map buttons, and a purpose-by-source grid whose numbers open the map filtered.
- Open idea: a third tag for state (main, edge, error).
 
## Added 21 Dec: T13 Mac or phone route (`live/screens-r9.js`, loaded after r8)
- Continues T4-08 (new-04m, Mac or phone: start free). Start free and Email me the Pro link now open Verify your email (same steps as Pro: code email, code entered, two questions). Google and Microsoft skip the code and go to the questions.
- The shared Pro screens are copied as `mac-03a/03e/03/q1/q2` (`window.IMGALIAS` in r9 points each to its picture; `src()` in index.html and `base()` in tags.js use it). The last question leads to Lumion AI is ready (new-04m2), not You are all set.
- Lumion AI is ready, Open Lumion AI, now opens the Alpha capture web home (rival-ca-01), then AI Tools (05) and Image Generator (06). new-06 is still reached from new-17.
- T4 numbering is unchanged.
- `live/screens-r10.js` (loaded after r9) adds the **First AI edit guide** between Lumion AI is ready and the web home: `ai-g0` welcome (like the Pro welcome screen), then seven guide steps, then `ai-g9` guide complete. It is built like the First render guide in Pro: a white card on the real screen, one click per step, Step n of 7, progress bar, Skip guide (leaves to web home). Steps: open a sample render (Renders already holds three sample renders, built over the Alpha capture Renders screen; the card says users can add their own with Add render), open AI Edits, choose Enhance, check the image, settings and Enhance, while you wait, first AI edit ready (the first moment of value), share. Screens 2 to 5 and share reuse the Pro web pictures (`new-k1` to `k5`, `k8`) with a new card laid over the old one; the welcome, result and complete screens are built in code.
- The copied sign-up screens (`mac-*`) now say Lumion AI: the left panel is the Lumion AI one from `new-04m`, the code email says start Lumion AI, the questions intro says AI tools. The Send a new code branch still goes to the shared Pro code screens (T6).
- Not drawn: before and after compare on the result, a way to restart the guide from Help, phone layout of the guide.
 
## Still open
- Not drawn, on purpose flagged on the map: virtual machine options and Contact support (T9-03), education licence application, trial extension confirmation, password rules on T8-03.
- Plan doc suggestions are laid in the doc (waiting for someone with edit access to accept): scope T1 to T12, 93 unique screens (62 plus 27 new plus 4 for T5), code date 21 Dec. T5 got a Decision and a Gap under slice H.
- Pre-existing links that leave T or point at ids in no flow: `new-ca1→new-09`, `new-13→new-04`, `new-04m2→new-06`, `new-17→new-06`. Check and fix.
- Event tracking tab: 8 suggested rows (T5 to T12, 36 events or groups in all) plus a gap note that the event names are proposals. Names and properties need confirming by product and analytics.
