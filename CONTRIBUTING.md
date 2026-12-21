# Contributing

Follow the [quick start](README.md) and work on a topic branch. Keep pull requests small. Include the learner need, changes, evidence, tests and any device limitations. Use synthetic data only. Keep discussion respectful and explain unfamiliar terms for beginners.

Licensed operators are especially welcome to check receive-only exercises, equipment assumptions and answer explanations. Include a dated primary source and a phone-only alternative. Preserve stable IDs and earlier revisions referenced by attempts. Keep the lesson Markdown headings in order and update narration whenever its transcript changes. Use original explanations. Never change official wording to fix a typo.

Run the checks in the README. Test narrow and wide layouts, keyboard focus, offline resume and restore. Report simulated and physical testing separately. Contributions use the applicable project license. Confirm rights to any new assets and update notices.

## Pool maintenance

Download the corrected DOCX linked in [attribution](ATTRIBUTION.md). With Python 3.11 or newer, run `python scripts/import_pool.py path/to/tech.docx` from the root. The script checks SHA-256 before parsing. Compare the generated files with Git and run `npm test`. A new release requires a separate revision, source review, updated import pin and tests. Preserve historical pools and compatible concept IDs. Never overwrite a revision in use.
