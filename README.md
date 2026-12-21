# Learning Ham Radio

**Learn. Listen. Transmit.** An independent, receive-only introduction to US Technician study. The v0.4 pilot offers ten lessons of about 15 minutes each. No account, radio or keys required.

## Quick start

Use Node 24.24.0 and npm 10 or 11. From a clean checkout run

```sh
npm ci
npm run dev
```

Open the localhost URL Vite prints. Development uses live reload. For offline use and installation run

```sh
npm run build
npm run preview
```

Visit the preview URL, wait for **Ready offline**, then reopen the same URL in the same browser profile. Use the browser’s install or Add to Home Screen command where supported. A physical phone needs a secure origin such as HTTPS or device-local localhost. Plain HTTP on a laptop LAN address cannot provide the offline experience.

Use one lesson tab. Each scheme, hostname and port has separate storage. To move from development to preview or a new profile, use **Progress → Export JSON**, then **Progress → Restore JSON**. Make a backup before replacing data. Reopening Today resumes even after missed study days. Choose Listen for audio and transcript. Playback and answer review never finish a lesson.

## Independent practice

Choose Learn and then Practice question bank to search all 409 prompts by ID, text or group. Check an answer, mark guesses and revisit misses using the review filter. Bank practice is unavailable during an active exam. Lab lets you adjust squelch and volume against four timed signals, compare wavelengths and look up a local receive-only exercise. Lab controls reset on leaving. Only explicit lesson completion changes course completion.

## Technician exam

Open Exam and select a date covered by the installed pool. Each test samples 35 questions, one per group, avoiding the previous exam's questions. Flag uncertain answers and use the number grid to revisit them. Leave the tab or pause to return later via Exam. Answer all 35 before submitting. The score history tracks passes at 26/35 and the personal target of three consecutive scores of 30 or more. Course completion and lesson scores are independent. Exam history is included in guest backups.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Local end-to-end tests use installed Google Chrome. CI uses Playwright Chromium. The suite launches a production preview on 127.0.0.1 port 4193. It checks keyboard activation, narrow and wide screens, axe accessibility scans, offline reopening, time changes, audio position and transfer between profiles. Check a physical phone, actual audio, installation and receiver behavior before release.

## Structure

- `src/content` holds readable lessons, stable course and activity metadata, explanations and the corrected 409-item pool. The first two weeks cover 41 unique questions with original explanations. The demo pins that revision. The domain selector resolves supported dates, jurisdiction and element.
- `src/domain` contains framework-independent transitions and projections. The ordered IndexedDB event log in `src/storage.ts` records unique IDs and question revisions. Keep version 1 backups readable when adding migrations.
- `src/main.tsx` renders Today, Learn and Progress. Vite builds a versioned cache from local assets using `worker/offline.js`. Close old tabs to activate an updated worker.
- `worker/index.ts` serves an optional same-origin health endpoint at `/api/health`. Guest mode is entirely static. The Worker configuration is for later hosting. No deployment, D1, sign-in, reminders or sync is configured.

Open Learn to switch lessons. Each saves its own step, choices and listening position. Finish prompts are optional. Progress includes approximate foreground study minutes sampled every ten seconds, unique question coverage and a quick review of up to five missed or guessed items from finished checks. Time alone cannot advance the course.

## First two weeks

1. [Why is my radio silent?](src/content/01.md) — interactive
2. [Where does a voice come from?](src/content/02.md) — reading draft
3. [Channel or frequency?](src/content/03.md) — reading draft
4. [How long is a wave?](src/content/04.md) — reading draft
5. [Why did the signal fade?](src/content/05.md)
6. [Which way should I hold it?](src/content/06.md)
7. [How far can I hear?](src/content/07.md)
8. [Where does the audio go?](src/content/08.md)
9. [FM or single sideband?](src/content/09.md)
10. [Which filter fits the voice?](src/content/10.md) — reading draft

See [contributing](CONTRIBUTING.md), [security](SECURITY.md), [MIT code license](LICENSE), [CC BY teaching materials](CONTENT-LICENSE.md) and [source credits](ATTRIBUTION.md).
