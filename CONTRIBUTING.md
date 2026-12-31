# Contributing

Follow the [quick start](README.md) and work on a topic branch. Keep pull requests small. Include the learner need, changes, evidence, tests and any device limitations. Use synthetic data only. Keep discussion respectful and explain unfamiliar terms for beginners.

Licensed operators are especially welcome to check receive-only exercises, equipment assumptions and answer explanations. Include a dated primary source and a phone-only alternative. Preserve stable IDs and earlier revisions referenced by attempts. Keep the lesson Markdown headings in order and update narration whenever its transcript changes. Use original explanations. Never change official wording to fix a typo.

Contributions use the applicable project license. Confirm rights to any new assets and update notices.

## Preview and test

Run these commands from the repository root after the [local setup](README.md#run-locally).

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright uses an installed copy of Google Chrome and starts a preview on port 4193. For manual testing, run `npm run preview` after the build. Open the printed URL and wait for "Ready offline" before disconnecting. Development and preview use different ports, so each has its own progress. Export a backup under Progress to transfer study history.

Use the [pilot checklist](docs/REVIEW.md) to test narrow and wide layouts, keyboard focus, offline resume and restore. Report simulated and physical testing separately.

## Credits and licenses

When dependencies change, run `npm run notices` after installing from the updated lockfile. Review the changes to `THIRD-PARTY-NOTICES.txt` and commit them with the lockfile. CI runs `npm run notices:check`. If a package has unusual terms or no license file, review it before adding it.

For new media, record the creator, source, license and changes in [the credits](ATTRIBUTION.md). Check that the license covers redistribution and offline use. The app displays these credits under Progress.

## Where to make changes

- [Course content](src/content) holds lessons, the question pool and explanations. See the [course outline](docs/course.md) for individual files.
- [Study logic](src/domain) handles progress and practice. [Browser storage](src/storage.ts) saves the event history in IndexedDB. Keep version 1 backups readable.
- [The app](src/main.tsx) renders the screens. [Routes](src/routes.tsx) handle navigation.
- [Worker code](worker) handles offline caching and optional account services. [Migrations](migrations) define the D1 schema.

## Lesson introductions

Add an entry in `src/content/introductions.ts` for every lesson number. Start with a familiar situation, explain any new terms needed to make a prediction and tell the learner what they will compare or try. Leave the prediction open. Add definitions and alternate spellings in `src/content/glossary.ts`. Introduce a concept in the lesson itself even when a definition is available.

Learn uses the narrated text by default. For a longer written explanation or a comparison chart, add an entry by lesson ID in `src/content/explanations.ts`. Use positive values in the same unit for each bar. The introduction and expanded reading are separate from the audio transcript.

## Navigation and radio profiles

Give each new tab a stable link and derive its selected state from the route. Check direct entry, reload, Back, Forward and offline use. Keep answers, private records and unfinished key sequences out of URLs.

Follow [Add a radio to the repeater lab](docs/radio-profiles.md) to register a model and test its key sequences.

## Pool maintenance

Download the corrected DOCX linked in [attribution](ATTRIBUTION.md). With Python 3.11 or newer, run `python scripts/import_pool.py path/to/tech.docx` from the root. The script checks SHA-256 before parsing. Compare the generated files with Git and run `npm test`. A new release requires a separate revision, source review, updated import pin and tests. Preserve historical pools and compatible concept IDs. Never overwrite a revision in use.
