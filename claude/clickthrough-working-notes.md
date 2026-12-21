# Lumion clickthrough: working notes

Checked against the repo on 21 Dec 2026. Workflow and rules are in `CLAUDE.md` (it wins on any conflict). This file keeps only what describes the code and data. Facts that could not be checked from the repo are marked (unchecked).

## The two artifacts
| Artifact | What is in it |
|---|---|
| **Lumion Free Trial clickthrough** (main, deb09cac-e9f6-480b-a2e3-a4e909fe051e) | Free trial · proposed (T1 to T13), Free trial · new design (N), Lumion alpha (live). Journey map `#map`, `?live=1#map`. The plan doc links point here. This repo is its source. |
| **Lumion journeys archive** (58d48ff6-b663-47ff-955e-99791d2d67fa) | Website today (W), Trial emails (E), Competitor · D5 Render (C), Purchase (P), Subscription (S), Other plan views (V). Not in this repo. Same shell, own `live/data.js`, no map (unchecked). |

Screen codes are numbered per group: T1-04 = group T, journey 1, screen 4. Adding a journey at the end of a group renumbers nothing. Inserting a screen or journey in the middle shifts every code after it, and the plan doc quotes the codes, so run the doc sync (see `CLAUDE.md`).

## File map
- `index.html`: page code only (about 100 KB). Grep it, never read it whole. `window.__mapModel()` is a read-only hook used by `tools/`.
- `live/data.js`: journeys for T1 to T4 and N: `D.flows`, `D.hot` (click areas), `D.topics` (side notes), `D.num`, `D.badge`, plus `MAIL`.
- `live/tips.js`: hover tips (loaded after `data.js`). `live/tags.js`: tags.
- Layers that add content at page load, in load order:
  - `screens-r5.js`: embedded pictures and T5 (floating seat pricing) (large, about 860 KB).
  - `screens-r6.js`: pricing template. `window.PRICING` holds the prices and every pricing screen follows it.
  - `ca-flow.js`: the Lumion alpha group (web alpha capture).
  - `screens-r7.js`: T6 to T12, plus entry links on existing T screens (`ADD`).
  - `screens-r8.js`: shared sign-up kit (`LUMSIGNUP`).
  - `screens-r9.js`: T13, Mac or phone route.
  - `screens-r10.js`: First AI edit guide inside T13.
  - `screens-r11.js`: upgrade and usage prompts on the Lumion AI web app (T13).
- `live/fonts.css`: base64 font. Never open.
- Images are not in the repo (they stay in the published artifact).
- Not flattened on purpose: the layers contain code that builds screens at load, so a flat data file would change behaviour.

## Conventions
- Click area format in `D.hot[id]`: `[x, y, w, h, targetId, label]`, values 0 to 1 of the screen. A label with "(not drawn)" makes the map show a gap.
- Screens with `LIVE[id].l` (mockups with a link list) take their map edges from that list. When adding a link to such a screen, add it to `D.hot` and to `LIVE[id].l`.
- Click areas are on by default (`jrHL=true`; the header button toggles them).
- Back returns to the map at the same pan and zoom when the screen was opened from the map (`mapRestore`).
- Hover tip on every click area: bold label plus where it goes. The wording rules are the regexes at the top of `tips.js`: email app, Lumion Pro desktop app, Google or Microsoft sign-in window, prototype-only "Next screen", "Not drawn yet", otherwise "Goes to the screen <name>". A real URL is used when the target mockup shows one in its browser bar (read from `LIVE[id].h`).
- Image by screen id (unchecked, images are not in the repo): `tn-<figma id>` is `live/img/<figma id>.webp`; `new-*` and `rival-*` are `live/<id>.jpg`; `mail-N` is `live/mail-N.jpg`; `web-live-NN-name` is `live/NN-name.jpg`; anything else is `live/img/<id>.webp`. `window.IMGALIAS` (set in `screens-r9.js`) points copied screens at the picture of the original; `src()` in `index.html` and `base()` in `tags.js` use it.

## T6 to T12 (`screens-r7.js`)
| Code | Journey | Screens | Entry from |
|---|---|---|---|
| T6 | Verification code problems | 5 | T1-07 Send a new code; T4-01 |
| T7 | Existing account and sign-in | 3 | T1-06 email field; T4-04 |
| T8 | Reset password | 5 | T4-04; T7-02 Forgot password |
| T9 | Device check before install | 3 | T1-12 Run the benchmark |
| T10 | Student or educator route | 3 (T10-03 is T4-05) | T1-06 email field |
| T11 | Country and email rules | 5 | T1-06 country and email fields |
| T12 | Trial days left and expiry | 4 | T1-45 Trial status, Home in the sidebar |

## Shared sign-up kit (`screens-r8.js`)
- `LUMSIGNUP.panel()` is the one definition of the left side of every sign-up, sign-in and code screen. Copy is in `COPY` at the top of the file. It is re-applied at load to screens that already had a panel and used to build screens that were Figma pictures (ids `tn-108-*`, `tn-471-11382`, `tn-462-*`).
- Flags are in `FLAGS` (used through `LUMSIGNUP.flag`). Add a country there when a new one is shown.
- Pictures with the Lumion Cloud logo baked in (T9 benchmark, T12 home screens) are wrapped so the Lumion logo covers it.
- Left alone on purpose: Free trial · new design (N) is the Figma record; `new-04m` and `new-04m2` (Mac or phone) keep their Lumion AI copy; Reset password (T8) has no left panel.

## Tags (`live/tags.js`)
- One purpose (14 values in 5 stages) and one source (8 values) per screen. Table `ROWS`, keyed by screen id; `tn-` copies share the tag of the Figma frame they copy. `TAGS.missing()` lists untagged screens (none today). To tag a new screen add its id to a `row([...], purpose, source)` line.
- Shown as chips by the page code, a Tags block in the side panel, chips on the map with Purpose and Source filters, and the Tags page (`#tags`).
- Open idea: a third tag for state (main, edge, error).

## T13: Mac or phone route (`screens-r9.js` to `screens-r11.js`)
- Continues T4-08 (Mac or phone: start free). Start free and Email me the Pro link open Verify your email (same steps as Pro: code email, code entered, two questions). Google and Microsoft skip the code and go to the questions.
- The shared Pro screens are copied as `mac-03a/03e/03/q1/q2` so the route ends in Lumion AI, not in the Pro download. The copies say Lumion AI. Send a new code still goes to the shared Pro code screens (T6).
- First AI edit guide: `ai-g0` welcome, seven steps (`ai-g1` to `ai-g7`), `ai-g8` share, `ai-g9` Guide complete. A white card on the real screen, one click per step, Step n of 7, progress bar, Skip guide leaves to the web home.
- After the guide: the alpha web home (`rival-ca-01`), AI Tools, Image Generator, then the free-plan upgrade and usage prompts from `screens-r11.js`.
- `new-04m2` is referenced by the code (Lumion AI is ready) but is not a step id in any journey (unchecked why).
- Not drawn: before and after compare on the result, a way to restart the guide from Help, phone layout of the guide.

## Known gaps
- Pre-existing, accepted in `tools/baseline.json`: 3 broken links (T4-03, T4-06, T4-09) and 7 "No way in" screens. Fix them on purpose, then run `node tools/check.js --update-baseline`.
- "Not drawn" flags on the map: grep `not drawn` in `live/`.
