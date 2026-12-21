// Prints which files to send to the artifact. It sends only what changed since the last publish (patch mode),
// so the ~160 published images are never re-sent. Run the checks first: npm run check
//   node tools/publish-plan.js                  print the plan (JSON for the publish_files tool)
//   node tools/publish-plan.js --accept VERSION  after a successful publish, record the new version and file hashes
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { ROOT } from './lib.js';

const PUB = path.join(ROOT, 'data/published.json');
const pub = JSON.parse(fs.readFileSync(PUB, 'utf8'));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex');

const files = ['index.html', ...fs.readdirSync(path.join(ROOT, 'live')).filter(f => /\.(js|css)$/.test(f)).map(f => 'live/' + f)];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!['node_modules', '.git', 'tools', 'data'].includes(e.name)) walk(p); } else if (/\.(jpg|webp|png)$/.test(e.name)) files.push(path.relative(ROOT, p).split(path.sep).join('/')); } })(ROOT);
const now = Object.fromEntries([...new Set(files)].sort().map(f => [f, sha(f)]));

if (process.argv.includes('--accept')) {
  const v = process.argv[process.argv.indexOf('--accept') + 1];
  if (!v) { console.error('Give the new version id: --accept VERSION'); process.exit(1); }
  pub.version = v; pub.files = { ...pub.files, ...now };
  fs.writeFileSync(PUB, JSON.stringify(pub, null, 1) + '\n');
  console.log('Recorded version', v, 'with', Object.keys(pub.files).length, 'tracked files');
  process.exit(0);
}

let dirty = '';
try { dirty = execSync('git status --porcelain', { cwd: ROOT }).toString().trim(); } catch (e) {}
if (dirty && !process.argv.includes('--force')) { console.error('Uncommitted changes. Commit first (publish from a clean commit), or pass --force.\n' + dirty); process.exit(1); }

const changed = Object.keys(now).filter(f => pub.files[f] !== now[f]);
if (!changed.length) { console.log('Nothing to publish: files match version ' + pub.version); process.exit(0); }
const plan = { slug: pub.slug, base_version: pub.version, mode: 'patch', files: changed.map(f => ({ as: f, path: path.join(ROOT, f) })) };
console.log(JSON.stringify(plan, null, 1));
console.error(`\n${changed.length} file(s) changed since version ${pub.version}. Send them with publish_files (patch mode), then run: node tools/publish-plan.js --accept NEWVERSION`);
