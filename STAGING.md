# Staging copy of the clickthrough

Private artifact "Lumion Free Trial clickthrough (staging)", slug `8d456f93-553c-4a79-9e4d-7ff58359b788`, owner only.
It is a full copy of the shared one (slug `deb09cac-e9f6-480b-a2e3-a4e909fe051e`), images included, with an orange STAGING tag.

Flow for every change:
1. Commit on the branch, run `node tools/check-plan.cjs` (no page errors, no new gaps).
2. Publish the changed files to **staging** (patch mode). `index.html` goes up via `python3 tools/make-staging-index.py`, so it carries the STAGING tag and title.
3. Hush tests on staging.
4. On approval, publish the same changed files to the **shared** artifact. There `index.html` is the plain repo file.
5. Update the plan doc and `tools/plan-codes.txt` if codes changed.

A new image goes up to staging first, then to shared with the same file.
