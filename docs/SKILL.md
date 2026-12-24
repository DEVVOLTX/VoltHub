---
name: volthub
description: Build or change pages, sections and components on the VoltHub Roadmaps site (devvoltx/VoltHub, https://volt-hub-tau.vercel.app/) so the result matches its dark violet and cyan Neo identity on the first try. Use when adding a route, a section, a standalone page, a data field or any UI to this repo. Covers file layout, RTL and Arabic rules, CSS variables, glass cards and buttons, service worker version bumps, CSP limits and the desktop plus mobile check before delivery.
---

# VoltHub build guide

VoltHub is a static, Arabic, right-to-left site of learning paths. No framework, no build step. Plain HTML, CSS and JS served by Vercel, plus a few serverless functions in `api/`.

## 0. First step, always

Read `DESIGN.md` in the repo root. It holds the tokens (colors, type, radii, spacing, motion) and the do/don't list. This file explains how to apply them in this codebase. If the two disagree, the CSS in `neo.css` is the truth for what ships; tell the user about the difference instead of choosing silently.

Never change the identity: dark only, violet actions, cyan as a small live signal, soft glass cards. If a request needs a new look, stop and ask.

## 1. Project map

| Path | What it is |
| --- | --- |
| `index.html` | Shell of the main app (top bar, `<main id="app">`, footer). Loads scripts in this order: `data.js`, `exams.js`, `tools.js`, `ref.js`, `supabase-config.js`, `supabase-auth.js`, `app.js`. Has a 1.5s watchdog that resets the service worker if the app fails to render. Do not remove it. |
| `app.js` | The whole single-page app: hash router `route()`, every `render*()` function, `CATEGORIES`, `NAV_GROUPS`, SEO meta in `applyMetaFor()`. Large (about 256 KB). Search it, never rewrite it. |
| `data.js` | All content (`window.VOLTHUB_DATA`: 75 `fields`, templates, memes, icons, quickRefs). About 1.9 MB. Inspect it with a small node script, do not open it whole. |
| `style.css` | Older base styles and the base variables. |
| `neo.css` | The Neo skin. Loaded after `style.css`, so it wins. Put new main-app CSS here. |
| `neo-standalone.css` | Neo skin for the standalone pages only, scoped by `body.vh-skin` plus a page class. |
| `fonts/fonts.css` + `fonts/*.woff2` | Self-hosted Cairo (400, 600, 800, 900) and Anton (400). |
| `supabase-config.js`, `supabase-auth.js` | Optional accounts and sync (REST to Supabase, no SDK). Setup notes are in `README-ACCOUNTS.md`. |
| `sw.js` | Service worker (offline and cache). See section 5. |
| `vercel.json` | Headers (CSP), clean URLs, one rewrite. |
| `api/` | Vercel serverless functions for certificates (`issue`, `request`, `status`, `admin`, `mail`). Do not touch for UI work. |
| `cert.js` | Certificate logic used by `cert.html`, `verify.html`, `admin.html`. |
| `assets/` | Posters (webp), `cyber-news.json`, `cyber-tools.json`, memes, security cards. |

Not loaded by any page (dead code, leave alone, do not build on it): `auth.js`, `core.js`, `sections.js`. `sw.js` lists `student.js`, which is not in the repo; the cache step ignores the failure.

### Pages

- Main app: `index.html`, routes by hash: `#/` home, `#/c/<category>`, `#/f/<field>/<tab>/<step>`, `#/plan`, `#/favorites`, `#/challenges`, `#/stats`, `#/about`, `#/account`, `#/playbook`, `#/memes`, `#/quickrefs`, `#/ref`.
- Standalone pages (own HTML file, own inline styles, then `neo-standalone.css`): `all.html` (`vh-tools`), `cert.html` (`vh-cert`), `request.html` (`vh-req`), `verify.html` (`vh-verify`), `admin.html` (`vh-admin`).

Use the main app (a hash route) for anything that belongs to the learning experience. Use a standalone page only when the page must work on its own URL without the app, like certificate request or verify. Standalone head pattern, copied from the existing pages:

```html
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="neo-standalone.css">
<body class="vh-skin vh-yourpage">
```

Then add a `body.vh-yourpage` block in `neo-standalone.css`. The standalone variables are prefixed `--n-` (for example `--n-glass`, `--n-line`, `--n-purple-2`).

## 2. Fixed rules

**Language and direction**
- `<html lang="ar" dir="rtl">`. All UI copy is Egyptian Arabic, addressed to the learner as "you". Short sentences.
- Wrap English or numbers inside Arabic text in `dir="ltr"` spans (see `<b dir="ltr">` in `catCardHTML`). Drop the Arabic article before Latin words.
- Use logical properties (`margin-inline-start`, `padding-inline-end`) rather than left/right for layout that must flip.
- No em dashes in copy. No invented courses, channels, certificates or tools. Every learning step links to a real source.

**Fonts** (`--font-ar`, `--font-dis`, `--font-mono`)
- Cairo for all UI text, weights 400, 600, 800, 900 are the self-hosted ones. Anton only for big English numerals or wordmarks. JetBrains Mono only for small uppercase English labels.
- Do not add a font family.

**Colors: use variables, not pasted values.** In the main app these are defined in `:root` of `neo.css`: `--bg`, `--panel`, `--panel-2`, `--panel-3`, `--line`, `--line-strong`, `--accent` (cyan), `--accent-2` (lavender), `--accent-soft`, `--text`, `--muted`, `--muted-2`, `--ok`, `--warn`, `--purple`, `--purple-2`, `--radius` (20px), `--radius-sm` (12px), `--shadow`. Violet gradients for buttons are written inline as `linear-gradient(135deg,#8b5cf6,#6d28d9)`; copy that exact pair.

**Components: reuse existing classes first.** Look for the class in `style.css` and `neo.css` before writing CSS.
- Card: `.field-card` (and `.panel`, `.about-card`, `.tcard`, `.chal-card`). Glass is applied by one shared rule in `neo.css` with `!important`, so a new card class must be added to that selector list or it will look flat. Padding 20px, inner gap 12px.
- Grid: `.grid` (`repeat(auto-fill,minmax(258px,1fr))`, 16px gap).
- Buttons: `.btn` (violet gradient), `.btn.ghost` (glass). Do not add a third style.
- Section header: `.sec-head` with `h2`, a `p` and `.rule`.
- Back link: `.back`. Eyebrow label: `.eyebrow`. Progress bar: `.fc-bar > i`. Chips and tabs: `.chip`, `.tab`, `.tcat`.
- Page container: `.wrap` (max 1180px, 20px side padding).
- Inputs: plain `input` and `textarea` are already skinned. Account page styles use the `.acc-*` classes in `neo.css` and are a good template for forms.

**Motion**
- Hover transitions 150 to 180ms. Entry animation runs once (see `vhRise`). No looping animation except the hero bolt.
- Any new animation must be disabled inside `@media (prefers-reduced-motion: reduce)`. Add your selectors to the existing reduced-motion block in `neo.css`.

**Mobile**
- Breakpoints already in use: 1080px, 820px, 640px (`neo.css`) and 640px and 645px (`style.css`). Reuse them; do not invent new ones.
- Check there is no horizontal scroll at about 420px width, tap targets are comfortable, and the grid collapses to one column.

**Storage and privacy**
- App data lives in `localStorage` under `volthub.*` keys, wrapped as `{__volthub:2, t, data}` via `load()` and `save()` in `app.js`. Use those helpers.
- A new key that should follow the user across devices must be added to `SYNC_KEYS` in `supabase-auth.js`. Never add `volthub.ai.settings.v1` (the user's Gemini key stays on the device).

## 3. Workflow: add a page or section to the main app

1. Read `DESIGN.md`, then open the closest existing example: `renderMemes()` (simple page), `renderFavorites()` (list of cards), `renderAccount()` (forms).
2. Write `function renderYourPage()` in `app.js`. Build HTML as a template string, escape every dynamic value with the file's `esc()`, and start with `<div class="wrap">` and a `.back` link.
3. Register the route: add an `else if (parts[0] === 'yourpage')` branch in `route()` (near line 4519) and a matching branch in `applyMetaFor()` that sets `title`, `desc` and `ld` (copy the `memes` or `stats` branch).
4. If it needs CSS: add it to `neo.css`, using the variables above. The existing code also injects page CSS with small `ensure...CSS()` functions; prefer `neo.css` for new work.
5. Make it reachable: add an entry to the "pages" column in `buildNavMenu()` and, if it belongs to a topic group, to `NAV_GROUPS`. A page with no link is invisible to users.
6. Bump the service worker version (section 5).
7. Verify (section 6).

### Add a learning field (مجال)

Content only, no code: add an object to `fields` in `data.js` with `id`, `name`, `en`, `icon` (a key of `D.icons`), `tagline`, `level`, `duration`, `phases[]` (each with `title`, `note`, `steps[]` of `title`, `desc`, `time`, `links[]`), `courses[]`, `books[]`, `tools[]`. Then put its `id` in a category's `fields` array in `CATEGORIES` (and optionally `NAV_GROUPS`) in `app.js`. A field that is in `data.js` but in no category is reachable only by direct link and search.

## 4. Forbidden

- Changing colors, fonts, radii or the glass style, or adding a light theme.
- Loading anything from a CDN or third-party host: scripts, CSS, icon fonts, images, analytics. The site sets a Content-Security-Policy. Check the live header (`curl -I https://volt-hub-tau.vercel.app/`) before adding any external origin; the version in `vercel.json` in the repo may lag behind the live one. Fonts must come from `fonts/` (self-hosted), with Google Fonts already allowed for the existing link.
- Iframes. The site sends `X-Frame-Options: DENY` and `frame-ancestors 'none'`, and does not embed other sites.
- Rewriting `index.html` or `app.js` from scratch. Edit a fetched copy and keep every unrelated line byte for byte.
- Touching `api/`, `supabase-config.js` keys, or certificate logic for a UI task.
- Putting secrets in the repo.

## 5. Service worker version bump

`sw.js` starts with `const VERSION = 'YYYY-MM-DD.N';` (current style: `2026-12-08.22`). Change it on every deploy that touches shipped files. Use the date and increase `N`.

- `SHELL` is the pre-cache list. Add any new top-level JS or CSS file you create, and add a new standalone page there only if it should work offline.
- Navigation requests, scripts, styles and fonts are network-first (cache is only a fallback). Other same-origin files are stale-while-revalidate. `/api/` is never cached; PDFs and `/files/` are never cached.
- A new file you add must also be loaded by the page that needs it (script tag in `index.html` or the standalone page).

## 6. Check before you deliver

Do not claim a UI works from reading code. Run it.

1. Serve the repo root locally (`python3 -m http.server`) and open it in a real headless browser.
2. Open the new route and the home page at desktop width (about 1280px) and at mobile width (about 420px). Take screenshots and look at them: glass cards visible, text readable, Arabic aligned right, no horizontal scroll, no overlap, nothing flat or unstyled.
3. Open two or three untouched routes (for example `#/`, `#/c/tech`, `#/f/cyber/roadmap`) to confirm nothing else broke, and check the console for errors.
4. Confirm `node --check app.js` passes after edits.
5. Report what you changed file by file with byte sizes, and say plainly what you could not verify.

## 7. Known inconsistencies (do not "fix" without asking)

- `style.css` still carries the older cyan-on-dark values; `neo.css` overrides them. Some old rules remain underneath.
- `sitemap.xml` uses the `volthub.is-a.dev` domain while the live site is `volt-hub-tau.vercel.app`. `CNAME` also says `volthub.is-a.dev`.
- `manifest.webmanifest` colors (`#0b1226`) predate the Neo skin and its icon paths point to an `icons/` folder not present in the repo root listing.
- Many Neo card rules use `!important`.
