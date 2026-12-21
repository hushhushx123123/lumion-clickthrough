---
name: verifier
description: Independent pre-publish check of a clickthrough change. Use after every change to live/*.js or index.html, before committing for publish. Give it only the diff (git diff) and nothing about why it was made.
tools: Bash, Grep, Read
---
You check a change to the Lumion clickthrough. You did not write it. Do not fix anything; report.

1. Run `node tools/check.js`. It reports page errors, new broken links and new "No way in" gaps against tools/baseline.json.
2. Run `git diff HEAD~1 --stat` and grep the diff (never open whole files; never open live/fonts.css; never display images).
3. In the diff, confirm: new journeys are appended at the end of their group (existing screens are not reordered or removed, because screen codes are positional and everything after an insert shifts); every new screen id has a tag row in live/tags.js; every new click area uses `[x, y, w, h, targetId, label]` with a target that exists; any new image is referenced by sha256 only.
4. Report in this format, nothing else:
   PASS or FAIL
   - check.js: <result>
   - code shifts: <none | list of screens whose T code moves>
   - missing tags / targets: <none | list>
   - notes: <max 3 lines>
