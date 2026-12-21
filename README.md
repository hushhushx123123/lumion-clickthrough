# Lumion clickthrough

Source for the internal Lumion free trial clickthrough (a claude.ai artifact).

## Work on it in Claude Code
```
git clone https://github.com/hushhushx123123/lumion-clickthrough
cd lumion-clickthrough
npm install
claude            # reads CLAUDE.md
```
Needs Node 20+ and Google Chrome (set `CHROME=/path/to/chrome` if it is not found).

## Publishing
Publishing goes through the claude.ai artifact tools (`publish_files`). In Claude Code this needs the claude.ai artifacts connection to be available;
if it is not, run `npm run publish:plan` and ask a Claude chat that has the artifact tools to send the listed files.
Images are not in git: see CLAUDE.md.
