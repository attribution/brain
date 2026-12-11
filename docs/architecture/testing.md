# Testing

How this repository is tested, and what to run before you push. The product is Markdown (skills, shared documents,
brain configs); everything here exists to prove that Markdown says what it must, never drifts out of step with
itself, and never carries a customer's data.

## Tooling

- **TypeScript on Node 20+**, run with `tsx`; tests in **Vitest**. Dependencies are kept minimal (`gray-matter`,
  `marked`, TypeScript, Vitest): plain Node, conventional patterns, no build step, written so a person can debug it
  under pressure.
- **python3** for the suite's renderer tests and the export copy-check tests. The repository's one Python script,
  `renderer/render.py`, is standard-library Python, and the tests spawn it.
  It does not ship in the plugin: Attribution's MCP server runs it behind the Brain tools.
- **The `claude` CLI** for manifest validation and the plugin evals.

`package.json`'s scripts:

| Script | What it does |
| --- | --- |
| `npm run check` | The pre-push bundle: `lint`, `typecheck`, `test`, `name-check`, in that order. |
| `npm run lint` | The skill lint, `scripts/lint-skills.ts`. |
| `npm run typecheck` | `tsc --noEmit` over the tooling and tests. |
| `npm test` | The Vitest suite in `eval/`. |
| `npm run name-check` | The name check, `scripts/name-check.ts`. |
| `npm run validate-plugin` | `claude plugin validate --strict` on the repository (the marketplace) and on `plugin/attribution-brain`. |
| `npm run public-gate` | The release gate, `scripts/public-gate.ts`. |
| `npm run part-c` | The Part C report, `scripts/guards/part-c.ts`. |
| `npm run audit` | The full architecture audit, `scripts/guards/run.ts`: every section's tables. |
| `npm run audit-tokens` | Token counts for the measured reads, `scripts/guards/tokens.ts`. Local only: it needs `ANTHROPIC_API_KEY`. |
| `npm run plugin-evals` | The plugin evals, `scripts/run-plugin-evals.ts`. Real model calls. |
| `npm run validate-framework` | Checks a decision framework's structure (its section ids and named fields), `scripts/validate-framework.ts`. |
| `npm run capability-map` | Redraws the capability map's answer section, and the "What you can ask" list in `docs/quickstart/plugin.md`, from the map's tables. |
| `npm run quickstart` | Writes `served-docs/QUICKSTART.md` (and a printable HTML page under `dist/`) from `docs/quickstart/plugin.md`. |
| `npm run plugin-zip` | Archives the committed plugin folder for Claude chat's upload. |

`npm ci` also runs `prepare`, which points git at `.githooks/` so the pre-commit hook is live.

## The suite in `eval/`

Vitest cannot drive a model, so the suite tests the **source**: the skill files, the shared documents, the always-on
rules, the goldens, the fixtures, and the reference code in `eval/helpers/`. Its checks are **presence anchors**,
not exact prose: a test asserts that a required element (a refusal, a reference to a shared document, a label, a
config field name) is present, or that a forbidden one is absent, so the Markdown can be reworded freely as long as
the substance survives. Anchors run over whitespace-collapsed text, and inline markup is stripped where a check
needs it (the one-home check, the `flat` helpers), because the same phrase is hard-wrapped or bolded differently in different
files.

The kinds of test you will find:

- **Skill structure.** Discovery counts per brain, brain assignment, the frontmatter contract, trigger-phrase
  coverage and disambiguation between skills whose descriptions could collide (the suite cannot exercise Claude's
  skill selection, so it checks the descriptions and example phrases that selection reads).
- **Per-skill behaviour blocks.** For each skill, the promises its design makes, as anchors: the tools it composes
  and the config fields it reads (named, so a renamed field fails at test time), the refusals it must make (a cohort
  read on a backward view, an unbound view), the scope guards (a ratio the skill must never compute), the disclosures
  (default reliance, the Unknown-Source share), and the polling links and server Summary it must carry through.
- **Shared-document presence guards.** A shared document a family of skills applies (the cohort payback discipline,
  small-N verdict suppression, the zero-result protocol) must exist with its core anchors, and every skill that
  applies it must reference it. When a skill becomes a thin wrapper on a shared core, its anchors move to guard the
  core plus a floor on the wrapper, and the rest of the suite must stay green: that is the proof the refactor
  changed no behaviour.
- **Golden checks.** Pinned outputs are checked for their shape where it matters (a briefing's sections in order,
  exactly one warranty, exactly one closing question), for the **number trace** (on each golden that has a source
  fixture, named in its test: every metric-looking number appears in that fixture or the brain config, the no-math
  rule made mechanical), and for the **jargon negative anchor** (over every golden: no internal term on its customer
  surface; audit lines are exempt).
- **Fixture-driven checks.** Reference code runs against fixtures: `eval/fixtures/` holds two captured dashboard
  responses on the synthetic demo project, and `eval/synthetic-fixtures/` holds crafted responses for the paths real
  data rarely reaches (a mid-range loss leaf, a corrupted tree glyph that must fail loudly, a structurally empty
  paths report, a look-forward cohort, briefing studies, plan files with open corrections). The renderer tests spawn
  python3 over synthetic page data and compare against the snapshots in `eval/visual-snapshots/`, then check that
  every number traces to the data file, the page carries no scripts or external assets, and the refusals fire.
- **Drawn-file sync.** Files written from a source (`served-docs/QUICKSTART.md`, the capability map's
  answer section) must equal what their script draws; a stale copy fails, and the fix is to rerun the script.
- **This folder's lint.** `eval/architecture-docs.test.ts` checks that every repository path these docs name exists
  and every relative link resolves.
- **No test-session citations, anywhere** (`eval/session-citations.test.ts`). Every tracked file is held to the
  plugin's citation rule, with the plugin folder's own pattern (`testSession` in `scripts/guards/leakage.ts`): a test,
  a comment, a doc or a file name says why a rule exists, never which test session found it. Its allowed list is the
  plan's "In flight" and "preflight", released versions in `CHANGELOG.md` and `package-lock.json`, and one
  `.gitignore` pattern that keeps a maintainer's note out of a commit by its name. It needs no secret, so a fork's pull request
  runs it too.

### The always-on guards

The always-on rules (`plugin/attribution-brain/always-on.md`) bind every turn whether or not a skill fires, so the
suite guards them more tightly than any skill:

- **One home** (`eval/one-home.test.ts`): each rule's anchors, listed in `scripts/guards/one-home-anchors.json`, must
  match in the rules file, and the anchors that match in more than one plugin file may not grow past the list's
  ceiling. The list came from blocks S and J, which guarded the rules' copies in `CLAUDE.md` and SPEC.md against
  each other until step 5(a) left the rules file the one copy.
- **The rules' content.** The tests named for each rule's amendment read the rules file (through `alwaysOnBlock()`
  in `scripts/plugin-paths.ts`) and assert the clause that rule carries.
- **The gate spans** (`eval/plugin-and-state.test.ts`). The marked spans must equal their recorded current text, each
  unit's `gate` field in `scripts/guards/floor-inventory.json`, sit inside a numbered rule and carry no file path. Like
  a snapshot test, a change inside a gate pair updates that record in the same commit; until it does, the test fails
  and names the span's id and the file.
- **The Claude directory's submission checks** (`eval/directory-rules.test.ts`), over the plugin folder: the file
  types (Markdown, text, JSON, YAML and images, besides the licence and orientation's `VERSION`; no code file), the
  manifest's and the MCP file's fields, a privacy policy URL, and the size limits. The portal's Validate, run on the
  plugin folder, is the authority.

Why these rules are always-on rather than skill-level is in [always-on rationale](always-on-rationale.md).

### Helpers

`eval/helpers/` holds three kinds of code:

- **Reference implementations**: the executable form of a rule a skill states in prose (the leaf walk, the
  three-threshold gate, the spend-step and step-cap methods, the copy check, the open-corrections sweep). The brain
  never runs them; tests run them over fixtures to prove the stated method gives the stated answer. If the rule
  changes in the skill, change the helper in the same commit.
- **Readers**: `eval/helpers/skill-parser.ts` (frontmatter and sections), `eval/helpers/number-extractor.ts` (the
  number trace), `eval/helpers/jargon.ts` (the customer surface of an output, and the banned-term scan).
- **Stub backends**: `eval/helpers/state-backend.ts` and `eval/helpers/project-backend.ts` give the state rules a
  code form (the Project backend stubs the `Projects` tool's signatures), so the state tests run against code
  rather than prose.

### Goldens

A golden is a pinned example output, built from synthetic fixtures, that lives in its skill's folder under
`eval/goldens/<name>/` (for one that spans skills, the skill whose step produces its opening line). Goldens sit
outside the plugin and are read only by tests; the guards read them with the plugin's files (`shippedFiles()` in
`scripts/guards/lib.ts`), so they are held to the same checks. Tests never spell a golden's path; they reach it
through `scripts/plugin-paths.ts`:

- `golden(skill, name)`: the path from the home skill and the file name;
- `goldenPath(name)`: the path from the name alone, for a test that builds the name from a variable (it throws on an
  unknown name);
- `goldenNames()`: every golden's file name, for checks that run over all of them.

The same module holds every other location a test needs (`skillPath`, `docPath`, `brainDocPath`, `RENDER_PATH`,
`pluginSkills()`), so a layout change is one edit.

## The skill lint

`scripts/lint-skills.ts` (`npm run lint`) holds every skill file (`plugin/attribution-brain/skills/<name>/SKILL.md`) to the skill template:
claude.ai's frontmatter keys only, with `brain`, `version` and `required_tools` under `metadata`; a kebab-case name
matching the folder; a description of 60 to 85 words with one "Do not use for" line (W2f, the range in
`scripts/guards/listing.json`); the required sections; step 0 (load the always-on rules when they are not in context); the
references the no-math and look-forward documents require. Errors fail the run; warnings (a long Protocol section)
report and pass. It also lints the customer surfaces: the fenced templates of the recap, dashboard and hand-off
skills and two root documents, and those skills' goldens, may not carry the library's own vocabulary; no golden may
carry a sign and a loss word together; and a briefing's close may not ask extra questions.

Two committed files are the lint's vocabulary of external tools:

- `scripts/mcp-tool-surface.json`: the stable Attribution MCP tools. Every tool a skill names in `required_tools`
  must be listed there, which catches a tool rename at build time. It is a
  maintained snapshot of the live surface, not derived from `.mcp.json`, which lists no tools.
- `scripts/project-tool-surface.json`: the Claude Projects tool's methods. A skill or shared document may name only a
  listed method, and a method the brain never calls only on a line that says so.

## Keeping customer data out

Every tracked file may be published, so the repository is checked for real account data. `CLAUDE.md` states the
policy (synthetic examples only: Acme, projects 1234, 5678 and 9999, example.com).

- **The name check** (`scripts/name-check.ts`). Skill names match their folders, and the tree carries no real
  account: no string from the deny list, no real id from the local setup, no project id outside the synthetic set,
  no report link or report id that is not a synthetic example, no real-looking filter id or MCP-style `(ID: n)`. It
  reads the whole tree by default; `--base <ref>` reads the range's added lines as well; `--staged` reads only the
  staged files and skips the skill-name check. The deny list is never in the tree: locally it is each maintainer's gitignored `name-check.local.txt`,
  in CI the `NAME_CHECK_DENY_LIST` secret written to a file outside the checkout. A finding names a file, a line and
  a class, never the string.
- **The pre-commit hook** (`.githooks/pre-commit`) runs the name check with `--staged`, so a banned string never
  enters history.
- **CI** (`.github/workflows/ci.yml`) runs the lint, the type check, the tests, `npm run validate-plugin`, the Part C
  report and the release gate on every pull request and on `main`. The gate reads every tracked file against the
  deny list and blocks on a hit. Every run that can have the secret requires it; a fork's pull request gets no
  secrets, so the gate says so in one line and skips the names, and the maintainer's review stands in.

### The release gate

`scripts/public-gate.ts` (`npm run public-gate`) checks that every tracked file is publishable. It reads the tree at
HEAD (an archive of HEAD, so an untracked or ignored file is never read) and runs: names and ids against the deny
list, e-mails, the licence and security files, the CHANGELOG, the plugin's file-count guard, the package and manifest
URLs, the version agreeing across `package.json`, orientation's `VERSION` and
`plugin/attribution-brain/.claude-plugin/plugin.json`, no forbidden paths (and a `.gitignore` that ignores them), file
sizes, no binaries, `claude plugin validate --strict`, and gitleaks over the tree. The forbidden paths are a
maintainer's `*.local.md` notes, field notes, `runs/`, `exports/`, a design folder, images and archives; the
synthetic plan fixtures under `eval/synthetic-fixtures/` are tracked on purpose. `--tree <dir>` checks another
checkout the same way. The release procedure around it is `docs/dev/RELEASING.md`.

### Live validation

Skills are developed against a real connected account; the operator harness that drives scripted passes against one
lives in the private repository attribution/brain-ops. Live material never lands in a tracked file here: exports go to
`exports/`, working notes and the account binding to `*.local.md` files (`brains/<brain>/brain-config.local.md`),
all gitignored. Tests never assert live numbers; fixtures and goldens are synthetic. Before a new account's first run
its name, ids and copied strings go into both deny lists.

## Plugin validation

`npm run validate-plugin` runs `claude plugin validate --strict` on the marketplace (`.claude-plugin/marketplace.json`
at the repository root) and on the plugin folder. The suite runs the same check when the `claude` CLI is installed
locally and skips it otherwise; CI runs `npm run validate-plugin` as its own step.

## Diff classifiers

Some changes rewrite shipped instruction text mechanically across many files: re-rooting paths, removing citations,
rewording one clause in many places. A reviewer cannot read hundreds of hunks for a stray behaviour change, so such a
change runs a classifier: it diffs the old text against the new, assigns every change to one of a named list of edits,
and fails on anything UNCLASSIFIED, blank lines alone included.

`scripts/guards/clause-diff.ts` is the one kept here, the clause classifier. The change is written first as a JSON list:

```json
{ "base": "<commit>", "clauses": [{ "id": "<a short name>", "file": "skills/briefing/SKILL.md", "old": "<the text, once in the base>", "new": "<what replaces it>", "why": "<the reason>" }] }
```

Each clause's `file` is relative to the plugin folder (`skills/briefing/SKILL.md`, not `plugin/attribution-brain/skills/...`).
Against that base,
each listed file's change must be its listed clauses, in order, each old text found exactly once; no SKILL.md's
frontmatter may change (a description change is measured by the listing check instead); any unlisted change (in a
golden, the rules file or the hook as anywhere else), a new or deleted file, or a clause left undone is UNCLASSIFIED. A
listed clause classifies in any file, so the list is where a reviewer sees a golden, the rules file or the hook change.

- `npx tsx scripts/guards/clause-diff.ts --edits <list.json>` classifies the tree against the list and exits 1 on
  anything UNCLASSIFIED. Put its output and the list itself in the pull request (its body or a comment), so a reviewer
  reads every clause, a golden's, the rules file's or the hook's included; the list is not committed.
- `--apply` writes the listed clauses onto the base's text, so the list is the edit and the classifier its proof.
- `--selftest` runs its own cases; `eval/clause-diff.test.ts` runs them in the suite.

A rewrite the clause form cannot express (a moved section, a merged sentence) gets its own classifier on this pattern
and runs it in its pull request.

## The Part C report

`npm run part-c` prints a table of architecture measures, each beside its committed baseline (in `scripts/guards/`) and
its target: content citations left in the plugin folder, by pattern (a test session cited under any spelling among
them); rule numbers; path violations; skill
bodies over the line limit; the skill listing's size and descriptions outside the word range; whether `claude plugin
validate --strict` passes; how many of the one-home anchors (`scripts/guards/one-home-anchors.json`) match in more
than one plugin file (a measure of whether each rule has one home). The script
always exits 0, and CI prints it to the run summary on every pull request in a step marked `continue-on-error`. The
plugin folder here is the brain's text wherever it sits: the guards read the plugin, the served documents (each by its
path from the plugin root) and the goldens as one tree, through `shippedFiles()` in `scripts/guards/lib.ts`.

Since step 5(a) the rows at their target block, through tests in `npm test` rather than through the report:
`eval/part-c.test.ts` holds content citations in the plugin folder to the committed allow list
(`scripts/guards/citation-allow.json`),
always-on.md's citations and the "must not diverge" sentences to 0, rule numbers outside golden bodies to 0, path
violations (a reference not in its owner's folder among them, since 6(d2)) and swaps to 0, paths left to check by hand to 0, every topic and reference path to a file that exists, and
every bare `*.md` name in prose to a plugin file, a customer's `*.local.md` or an entry of
`scripts/guards/bare-name-allow.json`; `eval/one-home.test.ts` holds the one-home count to the list's ceiling (5 since
6(a), which tightened the anchors into phrases of each rule's own sentence; each anchor that still matches elsewhere
names its restatements, and the ceiling falls as each becomes a pointer); `eval/part-c.test.ts` holds the SKILL.md
bodies over the line limit to a ratchet (since 6(c): none outside `scripts/guards/over-lines-allow.json`, which names
each with its reason, and no more than its ceiling, 2) and the bodies over the word limit to the same kind of ratchet
(since 6(d): `scripts/guards/over-words-allow.json`, ceiling 8); `eval/part-c.test.ts` holds every description to the
word range (since 6(e)). The listing's total reports against
`scripts/guards/listing.json`'s ceiling, which blocks since 6(e) at 9,631, the figure the cold-start listing step
measured with no brain skill without its description in chat; a change that raises the total needs that step again. Claude Code at a 200K
window lists every brain skill by name only whatever the descriptions say (step 6(e) measured why), so the limit is the
chat figure. `--write-baseline <path>`
records a new baseline. Words are counted in CI; tokens need `npm run audit-tokens` locally. Words per run print on
two measures until step 6 ends: the read-verb measure (Phase 1's: a document counts when a read verb comes just before
it), and the named measure (every document, topic file and reference the body names; its baseline is
`scripts/guards/words-named-2026-11-01.json`, `main` at 434e3ac).

## The plugin evals

`npm run plugin-evals` runs `claude plugin eval` over the cases in `plugin/evals/`. Each case is a folder with a
prompt and its graders (pattern graders over the reply or the trace, and LLM judges, some marked advisory). The runner copies the plugin
folder to `dist/plugin-evals/attribution-brain/`, copies the cases in as its evals folder, gives every case except
`empty-state` the shared Attribution mocks in `plugin/evals/_mocks/attribution/`, and runs with `--scaffold` (so the
saved-account cases get their setup file) and `--no-publish`. The Attribution server is never started: every tool
call is answered by a mock, and a tool with no mock is unavailable, which is how `empty-state` runs unconnected.

These are **real model calls, billed to the account running them**. `--max-cost-usd` caps a run (default 10);
`--runs N`, `--case <name>` and `--ablation` narrow or widen it. They are not part of `npm run check` or CI. Run them
when you change first-contact behaviour, the briefing's shape, or a gated write.

**The triggering set (step 6(e))** is generated from `plugin/evals/triggering.json` and runs only by its tag:
`npm run plugin-evals -- --runs 3 --tag triggering --ablation none -j 5 --keep-temp`, and `--tag w2c` for the five
first messages in a folder with no brain state. Per skill, one `fires` case and three `not` cases, each graded on the
Skill call (`tool_used` with `input_match` on `attribution-brain:<skill>`). A first message runs the first-contact
gate and loads no analysis skill, so each case but orientation's own resumes the saved-account opening in
`plugin/evals/_history/`, made from one eval run's trace by `scripts/eval-history.ts`; remake the histories when the
opening changes. Run it when a description changes, on `main` and on the branch under the same Claude Code. The
hand-written cases each carry a with-only firing indicator. The harness runs every case as
Claude Code, never as Claude chat, so chat-only behaviour is left to the manual run below (`plugin/evals/README.md`
says which case covers what).

## The cold-start chat run

`docs/acceptance/coldstart-chat.md` is the manual acceptance check for Claude chat, which no harness can drive. A maintainer
installs the plugin zip (`npm run plugin-zip`) on a claude.ai account with no brain and no connector, follows the
Quickstart literally, and walks the steps from first message through connection, the briefing, the plan, the recap
and pages, scheduled runs and settings, scoring each PASS, FAIL or PARTIAL with its evidence against the baseline;
one step scoring worse is a no-go. It is run by hand after a change to how the plugin behaves in chat. The release
checklist in `docs/dev/RELEASING.md` names its own checks (the stranger install test, a chat on the staging build).

## Before you push

1. `npm run check`: lint, type check, tests, name check. All must pass.
2. If you edited the capability map's tables, run `npm run capability-map` and then `npm run quickstart` (the first
   rewrites `docs/quickstart/plugin.md`, from which the second writes `QUICKSTART.md`); if you edited only
   `docs/quickstart/plugin.md`, `npm run quickstart`. Commit what they write; the suite fails on a stale copy.
3. If you touched a manifest, `npm run validate-plugin` (the suite skips it without the `claude` CLI).
4. If your change is a mechanical rewrite of shipped text, its classifier, with the result in the pull request.
5. If you changed behaviour a model must exhibit, `npm run plugin-evals` for the affected cases, and for chat
   behaviour the matching steps of the cold-start chat run.
6. `npm run part-c` to see your change against the baseline; `npm run public-gate` before a release.
