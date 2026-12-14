#!/usr/bin/env node
/**
 * VoltHub — static reference checker.
 *
 * Verifies that every path a page or script points at resolves to a real file:
 *   - src="..." and href="..." in every .html
 *   - root-relative path strings inside app JS (skips vendored *.min.js)
 *   - every entry of the SHELL array in sw.js
 *
 * Usage:  node check-refs.mjs [rootDir]      (default: current folder)
 * Exit:   0 = clean, 1 = broken references found.
 *
 * A few entries in sw.js SHELL point at files that are not in the repo at all
 * (they were already dead before any reorganisation). They are listed under
 * "known dead entries" and do not fail the check, so a clean result means
 * "nothing new is broken", which is what a move can actually guarantee.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(process.argv[2] || '.');
const SKIP_DIRS = new Set(['.git', 'node_modules']);
const KNOWN_DEAD = new Set([
  'student.js',
  'favicon.ico',
  'projects/lyrics/',
  'projects/lyrics/style.css',
  'projects/lyrics/script.js',
  'games/hextris/.gitignore',
  'games/hextris/.github/FUNDING.yml',
]);
const TOP_DIRS = new Set(['api', 'assets', 'css', 'data', 'docs', 'fonts', 'games', 'icons',
  'js', 'libs', 'pages', 'scripts', '.github', '.well-known']);
const ROOT_FILES = new Set(['index.html', 'sw.js', 'manifest.webmanifest', 'sitemap.xml',
  'robots.txt', 'favicon.svg', 'og-image.png', 'vercel.json', 'volthub.json', 'package.json']);
const SERVER_ROUTES = new Set(['v', 'verify']);   // /v/<id> and /verify/<code> are rewrites, not files

const files = [];
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) await walk(path.join(dir, e.name)); }
    else files.push(path.join(dir, e.name));
  }
}
await walk(ROOT);

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const fileSet = new Set(files.map(rel));
const dirSet = new Set(['']);
for (const f of fileSet) {
  const parts = f.split('/').slice(0, -1);
  let cur = '';
  for (const p of parts) { cur = cur ? cur + '/' + p : p; dirSet.add(cur); }
}

function resolves(p) {
  const q = p.replace(/^\.\//, '');
  if (q === '' || q === '.') return fileSet.has('index.html');
  const clean = q.replace(/\/+$/, '');
  return fileSet.has(clean) || fileSet.has(clean + '.html') || fileSet.has(clean + '.js') ||
         fileSet.has(clean + '/index.html');
}

const EXTERNAL = /^(https?:|\/\/|data:|blob:|about:|mailto:|tel:|javascript:|#|\?)/i;
const NOT_PATH = /[\s'"`+$<>{}()*|]/;
const PATHLIKE = /^(?:\/|\.\/|\.\.\/)[A-Za-z0-9_.\/-]+\.(?:js|mjs|css|html|json|webmanifest|png|jpe?g|webp|svg|ico|woff2?|pdf|xml|txt)$/;

const broken = [];
const dead = [];
const counts = { html: 0, js: 0, shell: 0 };

function classify(ref) {
  const t = ref.replace(/^\.\//, '');
  if (KNOWN_DEAD.has(t)) return 'dead';
  return 'live';
}

function check(file, line, raw, kind) {
  const ref = String(raw).trim();
  if (!ref || EXTERNAL.test(ref) || NOT_PATH.test(ref)) return;
  const core = ref.split('#')[0].split('?')[0];
  if (!core) return;
  const dir = path.posix.dirname(file) === '.' ? '' : path.posix.dirname(file);
  const target = core.startsWith('/') ? core.slice(1) : path.posix.normalize(path.posix.join(dir, core));
  if (target.startsWith('..')) { broken.push({ file, line, ref, why: 'escapes the repo root' }); return; }
  const firstSeg = target.split('/')[0];
  if (SERVER_ROUTES.has(firstSeg)) return;      // handled by the vercel.json rewrites
  if (resolves(target)) return;
  // a path inside a JS file is resolved by the page that loaded it, not by the file: try the root too
  if (kind === 'js' && resolves(core.replace(/^\.?\//, ''))) return;
  const entry = { file, line, ref, why: 'missing: ' + target };
  (classify(core.startsWith('/') ? core.slice(1) : core) === 'dead' ? dead : broken).push(entry);
}

// ---------- HTML ----------
const ATTR = /<[^>]*?\s(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi;
for (const f of files.filter((x) => x.endsWith('.html'))) {
  const r = rel(f);
  const s = await readFile(f, 'utf8');
  s.split('\n').forEach((line, i) => {
    let m; ATTR.lastIndex = 0;
    while ((m = ATTR.exec(line))) { counts.html++; check(r, i + 1, m[1], 'html'); }
  });
}

// ---------- app JS (vendored bundles excluded) ----------
const STR = /(['"`])((?:\/|\.\/|\.\.\/)[^'"`\n]{1,200})\1/g;
for (const f of files.filter((x) => (x.endsWith('.js') || x.endsWith('.mjs')) && !x.endsWith('.min.js'))) {
  const r = rel(f);
  if (r === 'sw.js') continue;
  const s = await readFile(f, 'utf8');
  s.split('\n').forEach((line, i) => {
    let m; STR.lastIndex = 0;
    while ((m = STR.exec(line))) {
      const raw = m[2];
      if (!PATHLIKE.test(raw)) continue;                 // not shaped like a file path
      const core = raw.split('#')[0].split('?')[0].replace(/^\.?\//, '');
      const top = core.split('/')[0];
      if (!TOP_DIRS.has(top) && !ROOT_FILES.has(core)) continue;   // not a real target namespace
      counts.js++;
      check(r, i + 1, raw, 'js');
    }
  });
}

// ---------- sw.js SHELL ----------
const sw = await readFile(path.join(ROOT, 'sw.js'), 'utf8');
const arr = sw.match(/const SHELL\s*=\s*\[([\s\S]*?)\n\];/);
if (!arr) broken.push({ file: 'sw.js', line: 0, ref: 'SHELL', why: 'could not find the SHELL array' });
else {
  const offset = sw.slice(0, arr.index).split('\n').length - 1;
  const re = /'([^']+)'/g;
  let m;
  while ((m = re.exec(arr[1]))) {
    const entry = m[1];
    counts.shell++;
    const line = offset + arr[1].slice(0, m.index).split('\n').length;
    check('sw.js', line, entry.replace(/^\.\//, ''), 'shell');
  }
}

// ---------- report ----------
console.log('VoltHub reference check — ' + ROOT);
console.log('  html attributes checked : ' + counts.html);
console.log('  js path strings checked : ' + counts.js);
console.log('  sw.js SHELL entries     : ' + counts.shell);
console.log('  total                   : ' + (counts.html + counts.js + counts.shell));
if (dead.length) {
  console.log('\nknown dead entries (they are missing on main today too, not caused by this change):');
  for (const d of dead) console.log('  ' + d.file + ':' + d.line + '  ' + d.ref);
}
if (!broken.length) {
  console.log('\nRESULT: clean — every live reference resolves to a real file.');
  process.exit(0);
}
console.log('\nRESULT: ' + broken.length + ' broken reference(s):');
for (const b of broken) console.log('  ' + b.file + ':' + b.line + '  ' + b.ref + '   (' + b.why + ')');
process.exit(1);
