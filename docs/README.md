# VoltHub

> منصة مسارات عربية: مسار خطوة بخطوة لكل مجال، كورسات وشهادات، خطة أسبوعية، أدوات جاهزة، وملاحظات بتتحفظ عندك.

VoltHub is an Arabic-first (RTL) learning platform. Every field gets an ordered roadmap with real sources, the courses and books that teach it, the tools and templates that go with it, stage exams, and a verifiable certificate at the end. Progress is saved on the learner's device and synced to their account when they sign in.

**Live site:** https://volt-hub-tau.vercel.app/

![live](https://img.shields.io/badge/live-volt--hub--tau.vercel.app-7c3aed)
![license](https://img.shields.io/badge/license-MIT-blue)
![stack](https://img.shields.io/badge/stack-vanilla%20HTML%2FCSS%2FJS-yellow)
![pwa](https://img.shields.io/badge/PWA-offline%20ready-green)

![VoltHub](og-image.png)

**76 fields · 587 courses · 184 certificates · 1,865 practical steps**

## Features

### Learning maps

- 76 fields in 6 categories (technology, trades, creative work, study and work, hobbies, religion), each with phases, ordered steps, and the source behind every step.
- Each field carries its own courses (free and paid, marked), books, tools, templates and content creators.
- Skill-tree view of a field, with phases that unlock in order.
- An explain button on every step, answered in Arabic through a Gemini key the visitor supplies and stores in their own browser.

### Study plan

Pick a field, the hours per day you can give it, and a target date. VoltHub spreads the steps over the days and keeps the plan on your device.

### Discover your field

A 6-question quiz that suggests 3 fields, a side-by-side comparison of any two fields, and 10 to 15 minute mini-experiences so a learner can try the work before committing.

### Certificates

- One exam per stage and one per field, built from that unit's own content.
- The learner requests a certificate, the admin approves it, the server issues a code with a QR, mails the certificate, and anyone can check it at `/verify/<CODE>`.

### Playground

- HTML, CSS and JavaScript run in the browser, inside a sandboxed frame, with the console and errors under the preview. They work offline.
- Python, C, C++, Java, C#, Go, Rust, PHP, Ruby, TypeScript, SQL, Bash and Lua run through a free public compile service, so those need a connection.

### Tools

Calculators, unit converters, ciphers, date and time, subnet, JSON and CSV, statistics, medical calculators and reference ranges, BMI, calories, water, flashcards, quizzes, image and text utilities. All of it runs in the browser; nothing is sent anywhere.

### Download manager

Direct downloads with pause and resume, a link grabber for m3u8 and mp4, and a speed test.

### Cybersecurity

A book library, a daily news feed (`assets/cyber-news.json`), security reference cards, and a feed of new tools (`assets/cyber-tools.json`). Editing either JSON file refreshes the section without touching code.

### Accounts

Email and password sign-up through Supabase Auth. Progress moves to a `user_progress` table guarded by row level security, and `localStorage` stays as the offline copy.

### More

- Arcade with 12 offline games, each a standalone page.
- A library of ready-made prompts with a copy button.
- Medical reference for learning only, with no dosages and no drug recommendations.
- Quick reference tables and a memes page.
- PWA: installable, works offline, and shows an update banner instead of forcing a reload.
- Arabic RTL interface, violet theme, and a fullscreen landscape helper for phones.

## Running locally

The site is static. Clone it and serve the folder:

```bash
git clone https://github.com/DEVVOLTX/VoltHub.git
cd VoltHub
python3 -m http.server 8080
```

Then open http://localhost:8080.

Opening `index.html` directly works for most of the site, but the service worker and the absolute paths used by the certificate pages need a server.

Certificate issuing runs on Vercel functions. To run those locally:

```bash
npm install
npx vercel dev
```

The functions read these environment variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `GMAIL_FROM_NAME`, `CERT_ISSUE_SECRET`, `SITE_URL`. Without them the site still runs; only requesting, issuing and mailing a certificate is unavailable.

## Project structure

| Path | What it is |
| --- | --- |
| `index.html` | App shell, RTL, loads the scripts |
| `app.js` | Router, field pages, search, progress, plan, favorites, challenges |
| `data.js` | All learning content (76 fields, about 2.2 MB) |
| `exams.js` | Stage and field exam bank and engine |
| `tools.js` | Every in-browser tool, one file in commented sections |
| `all.html` | The tools page |
| `dl.js`, `dl.css` | Download manager |
| `games.js`, `games.css`, `games/` | Arcade shell, with one standalone page per game |
| `ref.js` | Medical reference |
| `prompts.js`, `prompts.css` | Ready-made prompt library |
| `uv-card.css` | Video card (Uiverse · EddyBel stale-mule-90, MIT) used in the videos tab |
| `channels.js`, `assets/channels/` | YouTube channel avatars (64×64 webp) for the video card, keyed by channel name |
| `ui-prompts.js` | UI prompt library (384 prompts, 53 sections) inside the prompt-engineering field, its own tab |
| `pixelfx.js`, `pixelfx.css` | Pixel effects lab: 58 animated effects, live preview, transparent PNG / sprite-sheet export |
| `suggest.js`, `api/suggest.js` | Suggestions page (`#/suggest`): free text, 1–5 stars, optional type, queued locally if sending fails |
| `general-prompts.js` | General prompt library (612 prompts, 54 sections) in the prompt-engineering field, tab `#/f/prompt/gen` |
| `fields-pack-2026-12-16.js` | Eight extra fields, loaded right after `data.js` |
| `docs/sql-suggestions.sql` | One-time SQL for the `suggestions` table in Supabase |
| `orientation.js` | Fullscreen and landscape helper for phones |
| `playground.html` | HTML/CSS/JS playground |
| `career.html` | Discover your field: quiz, comparison, mini-experiences |
| `cert.js`, `cert.html` | Certificate data, in-page QR, certificate card |
| `request.html` | Certificate request form |
| `admin.html` | Admin review and approval |
| `verify.html` | Public certificate check at `/verify/<CODE>` |
| `supabase-config.js`, `supabase-auth.js` | Accounts and progress sync |
| `neo.css`, `style.css`, `neo-standalone.css` | Theme and layout |
| `sw.js`, `manifest.webmanifest` | Service worker and PWA manifest |
| `api/` | Serverless functions: request, admin, issue, mail, status, link grabber, shared helpers |
| `assets/` | Posters, security cards, book covers, memes, `cyber-news.json`, `cyber-tools.json` |
| `fonts/` | Self-hosted fonts |
| `vercel.json` | Clean URLs, rewrites, security headers and CSP |
| `DESIGN.md` | Design tokens for the VoltHub Neo identity |
| `README-ACCOUNTS.md` | Notes on the account and sync setup |

`core.js`, `sections.js`, `editor.js` and `auth.js` are older helpers that the current pages do not load.

## Tech

- Front end: plain HTML, CSS and JavaScript. No framework, no bundler, no build step. A hash router in `app.js` reads one content file, `data.js`.
- Offline: `sw.js` caches the shell and assets. Change `VERSION` in `sw.js` whenever cached files change.
- Hosting: Vercel serves the static site and the Node functions in `api/`. Certificate records live in Supabase Postgres, and mail goes out through Gmail SMTP with nodemailer.
- Accounts: Supabase Auth with email and password.
- Security: CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy` and `Permissions-Policy` are set in `vercel.json`, and certificate lookup works by code only.
- Fonts are self-hosted in `fonts/`, with Google Fonts loaded alongside.

## Contributing

- Content lives in `data.js`. Keep the field shape: `id`, `name`, `en`, `tagline`, `phases` (each with a title and its steps), `courses`, `books`, `tools`, `templates`, `creators`.
- Mark paid courses as paid and free ones as free. Use `cert: true` only where the course really issues a certificate, and `cert: 'وسام'` where the platform gives a profile badge instead.
- Keep the interface Arabic and RTL.
- Change `VERSION` in `sw.js` when you touch a cached file, or returning visitors keep the old copy.
- Open an issue before a large change. Content corrections and small fixes are welcome as pull requests.

## License

MIT, 2026, Amr Taha (DevVoltX).

## Credits

Designed and built by Amr Taha (DevVoltX). Design by A. Essam.

Portfolio: https://amressam.is-a.dev/
