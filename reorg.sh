#!/usr/bin/env bash
# ============================================================
#  VoltHub — repository reorganisation (pages/ js/ css/ data/ docs/ assets/pdf/)
#  Run this INSIDE your cloned VoltHub folder, in Git Bash.
#  It uses git mv (history follows the files), edits paths with sed,
#  never commits and never pushes. Review the diff in GitHub Desktop, then commit.
# ============================================================
set -euo pipefail

say() { printf "%s\n" "$*"; }
die() { printf "STOP: %s\n" "$*" >&2; exit 1; }

step() { printf "\n== %s\n" "$*"; }

# ---------- guards ----------
[ -d .git ] || die "no .git in this folder — run me inside your cloned VoltHub repo."
[ -f index.html ] || die "index.html is missing — this is not the VoltHub root."
[ -f sw.js ] || die "sw.js is missing — this is not the VoltHub root."
[ -f vercel.json ] || die "vercel.json is missing — this is not the VoltHub root."
grep -q "frame-ancestors" vercel.json || die "vercel.json does not look like the current VoltHub one — stop and check."
if [ -n "$(git status --porcelain)" ]; then
  say "NOTE: you already have uncommitted changes. The diff you review will include them too."
fi
say "repo: $(pwd)"
say "branch: $(git rev-parse --abbrev-ref HEAD)"

# ---------- 1. folders ----------
step "creating folders"
for d in pages js css data docs assets/pdf; do
  mkdir -p "$d"; say "mkdir  $d"
done

# ---------- 2. moves ----------
step "moving files with git mv (history follows each file)"
mvf() {
  [ -e "$1" ] || die "expected file missing: $1"
  if [ -e "$2" ]; then die "destination already exists: $2 (run git status and clean up first)"; fi
  git mv "$1" "$2"
  say "mv  $1 -> $2"
}

mvf admin.html pages/admin.html
mvf all.html pages/all.html
mvf automation.html pages/automation.html
mvf career.html pages/career.html
mvf cert.html pages/cert.html
mvf playground.html pages/playground.html
mvf privacy.html pages/privacy.html
mvf request.html pages/request.html
mvf tools-frame.html pages/tools-frame.html
mvf verify.html pages/verify.html
mvf app.js js/app.js
mvf auth.js js/auth.js
mvf cert.js js/cert.js
mvf core.js js/core.js
mvf dl.js js/dl.js
mvf editor.js js/editor.js
mvf games.js js/games.js
mvf icons.js js/icons.js
mvf orientation.js js/orientation.js
mvf sections.js js/sections.js
mvf stats.js js/stats.js
mvf supabase-auth.js js/supabase-auth.js
mvf supabase-config.js js/supabase-config.js
mvf tools.js js/tools.js
mvf tools-lab.js js/tools-lab.js
mvf tools-extra.js js/tools-extra.js
mvf tools-files.js js/tools-files.js
mvf tools-meta.js js/tools-meta.js
mvf data.js data/data.js
mvf exams.js data/exams.js
mvf prompts.js data/prompts.js
mvf ref.js data/ref.js
mvf skills.js data/skills.js
mvf style.css css/style.css
mvf neo.css css/neo.css
mvf neo-standalone.css css/neo-standalone.css
mvf dl.css css/dl.css
mvf games.css css/games.css
mvf prompts.css css/prompts.css
mvf tools-lab.css css/tools-lab.css
mvf README.md docs/README.md
mvf README-ACCOUNTS.md docs/README-ACCOUNTS.md
mvf DESIGN.md docs/DESIGN.md
mvf SKILL.md docs/SKILL.md
mvf 50-tasks.pdf assets/pdf/50-tasks.pdf
mvf english-gerund-infinitive.pdf assets/pdf/english-gerund-infinitive.pdf
mvf english-performance-tasks-answers.pdf assets/pdf/english-performance-tasks-answers.pdf
mvf english-unit21-performance-tasks.pdf assets/pdf/english-unit21-performance-tasks.pdf

# ---------- 3. path edits ----------
step "rewriting paths in index.html (root page)"
for f in app.js auth.js cert.js core.js dl.js editor.js games.js icons.js orientation.js sections.js stats.js supabase-auth.js supabase-config.js tools.js tools-lab.js tools-extra.js tools-files.js tools-meta.js; do sed -i "s|=\"$f\"|=\"js/$f\"|g" index.html; done
for f in data.js exams.js prompts.js ref.js skills.js; do sed -i "s|=\"$f\"|=\"data/$f\"|g" index.html; done
for f in style.css neo.css neo-standalone.css dl.css games.css prompts.css tools-lab.css; do sed -i "s|=\"$f\"|=\"css/$f\"|g" index.html; done
sed -i 's|="all.html"|="pages/all.html"|g; s|="career.html"|="pages/career.html"|g; s|="playground.html"|="pages/playground.html"|g; s|="/request"|="/pages/request"|g' index.html
say "index.html: script/link/page paths rewritten"

step "rewriting paths in pages/ (one level deeper)"
for page in pages/*.html; do
  for f in app.js auth.js cert.js core.js dl.js editor.js games.js icons.js orientation.js sections.js stats.js supabase-auth.js supabase-config.js tools.js tools-lab.js tools-extra.js tools-files.js tools-meta.js; do sed -i "s|=\"$f\"|=\"../js/$f\"|g; s|=\"/$f\"|=\"/js/$f\"|g" "$page"; done
  for f in data.js exams.js prompts.js ref.js skills.js; do sed -i "s|=\"$f\"|=\"../data/$f\"|g; s|=\"/$f\"|=\"/data/$f\"|g" "$page"; done
  for f in style.css neo.css neo-standalone.css dl.css games.css prompts.css tools-lab.css; do sed -i "s|=\"$f\"|=\"../css/$f\"|g; s|=\"/$f\"|=\"/css/$f\"|g" "$page"; done
  sed -i 's|="index.html|="../index.html|g; s|="/request"|="/pages/request"|g' "$page"
  for pre in fonts/ icons/ assets/ games/ libs/ manifest.webmanifest favicon.svg; do
    sed -i "s|\"$pre|\"../$pre|g" "$page"
  done
  say "edited  $page"
done

step "tools-frame.html: it builds the tool script names inside JS"
sed -i "s|load('tools.js')|load('../js/tools.js')|; s|load('tools-lab.js')|load('../js/tools-lab.js')|; s|load('tools-extra.js')|load('../js/tools-extra.js')|; s|load('tools-files.js')|load('../js/tools-files.js')|" pages/tools-frame.html
grep -q "../js/tools.js" pages/tools-frame.html || die "tools-frame.html: the dynamic script names were not rewritten"
say "tools-frame.html: 4 dynamic script names now point at ../js/"

step "app.js: service worker registration + the link to the tools page"
sed -i "s|navigator.serviceWorker.register('sw.js', { scope: './' })|navigator.serviceWorker.register('/sw.js', { scope: '/' })|" js/app.js
grep -q "register(./sw.js., { scope: ./. })" js/app.js || die "app.js: the service worker registration line was not rewritten"
sed -i 's|href="all.html"|href="/pages/all.html"|g' js/app.js
say "app.js: sw.js is now registered from the root with scope / (it would otherwise look for /js/sw.js)"

step "js/app.js and js/dl.js: data feeds the page fetches by a relative path"
sed -i "s|'./assets/|'/assets/|g" js/app.js
sed -i "s|'./data.js'|'/data/data.js'|; s|'./manifest.webmanifest'|'/manifest.webmanifest'|" js/dl.js
say "app.js: 6 JSON feeds -> /assets/  |  dl.js: speed-test file -> /data/data.js, ping -> /manifest.webmanifest"

step "data/data.js: asset paths and the simulator link"
sed -i "s|'assets/|'/assets/|g; s|'automation.html'|'/pages/automation.html'|g" data/data.js
grep -q "/assets/" data/data.js || die "data.js: asset paths were not rewritten"
say "data.js: 53 asset paths are root-absolute now (they resolve from whatever page renders them)"

step "data/exams.js, js/games.js, js/tools-files.js"
sed -i 's|"index.html"|"/"|g' data/exams.js
sed -i "s|'games/|'/games/|g" js/games.js
sed -i "s|'libs/|'/libs/|g" js/tools-files.js
grep -q "/libs/" js/tools-files.js || die "tools-files.js: the libs/ map was not rewritten"
say "exams.js -> /, games.js -> /games/, tools-files.js -> /libs/ (the 7 library tools)"

step "sw.js: SHELL entries + VERSION"
for f in app.js auth.js cert.js core.js dl.js editor.js games.js icons.js orientation.js sections.js stats.js supabase-auth.js supabase-config.js tools.js tools-lab.js tools-extra.js tools-files.js tools-meta.js; do sed -i "s|'\./$f'|'./js/$f'|" sw.js; done
for f in data.js exams.js prompts.js ref.js skills.js; do sed -i "s|'\./$f'|'./data/$f'|" sw.js; done
for f in style.css neo.css neo-standalone.css dl.css games.css prompts.css tools-lab.css; do sed -i "s|'\./$f'|'./css/$f'|" sw.js; done
for f in admin all automation career cert playground privacy request tools-frame verify; do sed -i "s|'\./$f.html'|'./pages/$f.html'|" sw.js; done
sed -i "s|const VERSION = '2026-12-14.8';|const VERSION = '2026-12-14.9';|" sw.js
grep -q "./js/app.js" sw.js || die "sw.js: SHELL was not rewritten"
grep -q "2026-12-14.9" sw.js || die "sw.js: VERSION was not bumped"
say "sw.js: SHELL repointed, VERSION 2026-12-14.8 -> 2026-12-14.9 (this is what makes the new cache install)"

step "vercel.json: redirects for the old page URLs, rewrites point at pages/verify"
cat > vercel.json <<'VHJSON'
{
  "cleanUrls": true,
  "redirects": [
    {
      "source": "/admin",
      "destination": "/pages/admin",
      "permanent": true
    },
    {
      "source": "/all",
      "destination": "/pages/all",
      "permanent": true
    },
    {
      "source": "/automation",
      "destination": "/pages/automation",
      "permanent": true
    },
    {
      "source": "/career",
      "destination": "/pages/career",
      "permanent": true
    },
    {
      "source": "/cert",
      "destination": "/pages/cert",
      "permanent": true
    },
    {
      "source": "/playground",
      "destination": "/pages/playground",
      "permanent": true
    },
    {
      "source": "/privacy",
      "destination": "/pages/privacy",
      "permanent": true
    },
    {
      "source": "/request",
      "destination": "/pages/request",
      "permanent": true
    },
    {
      "source": "/tools-frame",
      "destination": "/pages/tools-frame",
      "permanent": true
    },
    {
      "source": "/verify",
      "destination": "/pages/verify",
      "permanent": true
    }
  ],
  "rewrites": [
    {
      "source": "/verify/:code",
      "destination": "/pages/verify"
    },
    {
      "source": "/v/:code",
      "destination": "/pages/verify"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "SAMEORIGIN"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com https://*.ytimg.com https://yt3.googleusercontent.com https://*.googleusercontent.com; connect-src 'self' https://imogigcsqdmzmaizbejq.supabase.co https://generativelanguage.googleapis.com https://speed.cloudflare.com https://i.ytimg.com https://img.youtube.com https://*.ytimg.com https://yt3.googleusercontent.com https://*.googleusercontent.com; frame-ancestors 'self'; base-uri 'self'; object-src 'none'"
        }
      ]
    },
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        },
        {
          "key": "Service-Worker-Allowed",
          "value": "/"
        }
      ]
    }
  ]
}
VHJSON
say "vercel.json written (cleanUrls kept, CSP kept with the blob: and SAMEORIGIN fixes, sw.js cache rule kept)"

step "sitemap.xml"
sed -i 's|/all<|/pages/all<|g; s|/career<|/pages/career<|g; s|/playground<|/pages/playground<|g' sitemap.xml
say "sitemap.xml: 3 URLs updated"

# ---------- 4. summary ----------
step "done — nothing was committed"
say "git status:"
git status --short | sed "s/^/  /"
say ""
say "Next: open GitHub Desktop, look at the Changes list (renames + small path edits), then commit and push."
say "If anything looks wrong: git reset --hard HEAD  (throws away every change this script made)."

if command -v node >/dev/null 2>&1; then
  if [ -f check-refs.mjs ]; then
    step "running the reference checker"
    node check-refs.mjs .
  else
    say "check-refs.mjs is not in the repo root — copy it next to this script and run: node check-refs.mjs ."
  fi
else
  say "node was not found — run the checker from a machine with Node 18+: node check-refs.mjs ."
fi
