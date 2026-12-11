# The test suite

Vitest tests for the plugin's source: the skills, the shared documents, the always-on rules, the goldens and the page
renderer. Run them with `npm test` (or `npm run check`, which adds the lint, the type check and the name check).

Vitest cannot drive a model, so the suite tests what the model reads: it asserts that a required element is present
(a refusal, a pointer to a shared document, a config field's name, a label) or that a forbidden one is absent, over
whitespace-collapsed text, so the Markdown can be reworded as long as the substance stays. The kinds of test and how
they are built are in [testing](../docs/architecture/testing.md).

## Layout

```
eval/
  <subject>.test.ts          one file per subject: a skill, a brain, a shared rule, the renderer, the release
  fixtures/                  the captured pair, from Attribution's demo project
  synthetic-fixtures/        authored responses and data files for the paths real data rarely reaches
  helpers/                   reference implementations, readers and stub backends the tests share
  goldens/<skill>/           the goldens: pinned example outputs, by the skill they exercise
  visual-snapshots/          the renderer's pages, compared byte for byte
```

Tests reach a skill, a document, a golden or the renderer through `scripts/plugin-paths.ts`, never by spelling a
path, so a layout change is one edit there.

## Fixtures (captured)

The two files in `fixtures/` are the suite's one captured pair: `get_dashboard_report` responses from Attribution's
own demo project, an invented watch store, with synthetic ids. Every other fixture is authored, in
`synthetic-fixtures/`.

- `fixtures/get_dashboard_report.2024-07-01_2024-07-07.json`: the default view (5678), linear, Order Paid, demo
  project 9999. Used by profit-leak-finder, weekly-pacing-review (the current window), winning-creative-amplifier,
  platform-vs-attributed-credit-check (the Attribution side), budget-reallocation-grounded and ai-referral-tracker.
- `fixtures/get_dashboard_report.2024-06-24_2024-06-30.json`: the same view, the week before. Used by
  weekly-pacing-review (the prior window).

Their ROAS column was added to match the shape the server serves; it is frozen test data (Revenue ÷ Spend), not a
calculation the brain makes.

## Synthetic fixtures

Each is authored for a path the captured pair cannot reach, and says so in its own header. Among them:

- **profit-leak-finder:** a mid-range loss leaf, so the Fix bucket is tested, not only Kill and Watch
  (`profit-leak-finder.fix-bucket.json`); and a corrupted tree glyph, so the leaf walk fails loudly rather than
  mis-bucketing (`profit-leak-finder.indent-corrupted.json`).
- **winning-creative-amplifier:** four leaves, each failing or passing one of the three thresholds
  (`winning-creative-amplifier.three-threshold-gate.json`).
- **Cohorts, paths and B2B:** look-forward cohort reads, a structurally empty paths report, the B2B closed-won,
  deal-won and opportunity reads.
- **The briefing and the plan:** the briefing study's reads, plan files with open corrections, ramped lines, staged
  tests, keyword purposes, scope refusals.
- **The renderer:** page data files under `visual/`, each with its snapshot in `visual-snapshots/`.

## Helpers

- **Reference implementations**, the executable form of a rule a skill states in prose:
  - the leaf walk (`leaf-walker.ts`), the three-threshold gate (`threshold-gate.ts`);
  - the step cap and spend steps (`step-cap.ts`, `spend-steps.ts`), test eligibility (`test-eligibility.ts`);
  - the export's copy check and batches (`copy-check.ts`, `export-batches.ts`), open corrections
    (`open-corrections.ts`).

  The brain never runs them; tests run them over fixtures to prove the stated method gives the stated answer. When
  the rule changes in the skill, change the helper in the same commit.
- **Readers:** `skill-parser.ts` (frontmatter and sections), `number-extractor.ts` (the number trace: every
  metric-looking number in a golden must be in its source fixture or the brain config), `jargon.ts` (a reply's
  customer surface and the banned-term scan).
- **Stub backends:** `state-backend.ts` and `project-backend.ts` give the state rules a code form, so the state tests
  run against code rather than prose.
- `turn-checks.ts` holds checks over one turn of the brain's output: a question count, a repeated label, a duplicate write, a scoped link without its note.

## The brain config

The committed `brain-config.md` of each brain is a template with placeholders; a customer's values live in their
Claude Project or a gitignored `brain-config.local.md`. The suite reads the template, so it runs in CI with no
account, and treats it as the allowed source for any threshold a golden prints. No test depends on a
`brain-config.local.md` existing.
