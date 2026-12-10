# Testing

How this repository is tested, and what to run before you push. The product is Markdown (skills, shared documents,
brain configs). The tests check the repository's real files and tools: that the plugin loads, that every path and
section the brain names exists, that the generated files match their sources, that the contracts with the Attribution
MCP hold, and that no customer's data is in the tree. No test checks the brain's answers: the repository holds no
made-up reports or example outputs to check them against. How well the brain answers is judged on real accounts,
read-only, by the owner (the procedure lives in the private repository attribution/brain-ops).

## Tooling

- **TypeScript on Node 20+**, run with `tsx`; tests in **Vitest**. Dependencies are kept minimal (`gray-matter`,
  `marked`, TypeScript, Vitest): plain Node, conventional patterns, no build step.
- **The `claude` CLI** for manifest validation.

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
| `npm run validate-framework` | Checks a decision framework's structure (its section ids and named fields), `scripts/validate-framework.ts`. |
| `npm run served-manifest` | Prints, from a commit (HEAD, or `--ref <commit>`; a `--ref` with no commit is refused), the plugin version and the sha256 of every served document, `QUICKSTART.md`, `served-refs.json` and `brain-tools.json`: what the Attribution MCP's re-sync is checked against, `scripts/served-manifest.ts`. A listed file the commit lacks prints as "absent" and the run exits 2. |
| `npm run served-refs` | Writes `served-refs.json` from the brain's text: every path it names for a document, with the document it means and any section as its heading is written (`scripts/build-served-refs.ts`). |
| `npm run brain-tools` | Writes `brain-tools.json` from the brain's text: every Attribution tool and Projects method it uses, with the parameters it names and whether it is used only when the connection offers it (`optional`) (`scripts/build-brain-tools.ts`). |
| `npm run capability-map` | Redraws the capability map's answer section, and the "What you can ask" list in `docs/quickstart/plugin.md`, from the map's tables. |
| `npm run quickstart` | Writes the plugin's `QUICKSTART.md` (and a printable HTML page under `dist/`) from `docs/quickstart/plugin.md`. |
| `npm run plugin-zip` | Archives the committed plugin folder for Claude chat's upload. |

`npm ci` also runs `prepare`, which points git at `.githooks/` so the pre-commit hook is live.

## The suite in `eval/`

Seven files, each about one part of the system:

| File | What it checks |
| --- | --- |
| `eval/plugin-loads.test.ts` | The plugin and the marketplace load: the manifests, the skills and their frontmatter, the skill counts per brain, `.mcp.json`, one version in every place it is written, and `claude plugin validate --strict` (skipped without the `claude` CLI). |
| `eval/directory-rules.test.ts` | The plugin folder meets the directory's rules: under 512,000 bytes of text, only the files `always-on.md` says stay in the plugin, no file in both the plugin and `served-docs/`, no code in either, lines under 2,000 characters, a dollar amount escaped in a skill's main file; and in the brain's code, no search outside the working folder (rule 15) and no here-doc with a quoted-key dict or set. |
| `eval/paths.test.ts` | Every path, reference and section the brain names exists, in the form the plugin's path rules allow; every served document is named by a brain file; every path and link in these architecture docs resolves. |
| `eval/generated-files.test.ts` | The capability map's drawn sections, `QUICKSTART.md`, `served-refs.json` and `brain-tools.json` equal what their builders write from their sources; every reference in `served-refs.json` names a file of one tree and a heading as written, and `brain-tools.json` carries every skill's required tools. |
| `eval/contract.test.ts` | The contracts with the tools: every `required_tools` entry is a stable Attribution MCP tool, the Projects methods named are listed ones, the decision frameworks have their section ids and fields, and every settings row names a field its brain's template has. |
| `eval/no-account-data.test.ts` | The safety checks: the name check, the release gate and the pre-commit hook refuse an account's data. |
| `eval/hygiene.test.ts` | Repository rules: what is gitignored, what the scripts may write, the `check` wiring, `CODEOWNERS`, `AGENTS.md` equal to `CLAUDE.md`. |

Most tests reach a skill or a document through `scripts/plugin-paths.ts`, never by spelling a path. See
[plugin structure](plugin-structure.md) for what each file is.

Two rules keep the suite honest:

- **Real files only.** A test reads the repository's own files. The safety checks are the one place a test makes up an
  input, and then only artificial tokens (`deny-test-token-1`), never a name, figure or link that looks like an
  account's.
- **Each check can fail.** Where a check could pass by reading nothing, a second test breaks a temporary copy of a real
  file (a missing manifest field, a broken link, a renamed heading, a dropped framework field) and expects the check
  to name it.

## The skill lint

`scripts/lint-skills.ts` (`npm run lint`) holds every skill file (`plugin/attribution-brain/skills/<name>/SKILL.md`) to
the skill template: claude.ai's frontmatter keys only, with `brain`, `version` and `required_tools` under `metadata`; a
kebab-case name matching the folder; a description of 1 to 1,024 characters and within the word range in
`scripts/guards/listing.json`; a version of the form MAJOR.MINOR.PATCH; the required sections; and only the Projects
methods `scripts/project-tool-surface.json` lists, in every skill, reference and shared document. Errors fail the run;
warnings (a long Protocol section) report and pass.

Two committed files are the lint's vocabulary of external tools:

- `scripts/mcp-tool-surface.json`: the stable Attribution MCP tools. Every tool a skill names in `required_tools`
  must be listed there, which catches a tool rename at build time.
- `scripts/project-tool-surface.json`: the Claude Projects tool's methods. A skill or shared document may name only a
  listed method, and a method the brain never calls only on a line that says so.

## Keeping customer data out

Every tracked file may be published, so the repository is checked for real account data. `CLAUDE.md` states the
policy.

- **The name check** (`scripts/name-check.ts`). Skill names match their folders, and the tree carries no real
  account: no string from the deny list (whole words, with a plural or possessive ending), no real id from the local
  setup, no project id written into the text, no report link or report id that is not a placeholder or example, no
  real-looking filter id or MCP-style `(ID: n)`. It reads the whole tree by default; `--base <ref>` reads the range's
  added lines as well; `--staged` reads only the staged files and skips the skill-name check. The deny list is never
  in the tree: locally it is each maintainer's gitignored `name-check.local.txt`, in CI the `NAME_CHECK_DENY_LIST`
  secret written to a file outside the checkout. A finding names a file, a line and a class, never the string.
- **The pre-commit hook** (`.githooks/pre-commit`) runs the name check with `--staged`, so a banned string never
  enters history.
- **CI** (`.github/workflows/ci.yml`) runs the lint, the type check, the tests, `npm run validate-plugin` and the
  release gate on every pull request and on `main`. The gate reads every tracked file against the deny list and
  blocks on a hit. Every run that can have the secret requires it; a fork's pull request gets no secrets, so the gate
  says so in one line and skips the names, and the maintainer's review stands in.

### The release gate

`scripts/public-gate.ts` (`npm run public-gate`) checks that every tracked file is publishable. It reads the tree at
HEAD (an archive of HEAD, so an untracked or ignored file is never read) and runs: names and ids against the deny
list, e-mails, the licence and security files, the CHANGELOG, the plugin's file-count guard, the package and manifest
URLs, the version agreeing across `package.json`, orientation's `VERSION` and
`plugin/attribution-brain/.claude-plugin/plugin.json`, no forbidden paths (and a `.gitignore` that ignores them), file
sizes, no binaries, `claude plugin validate --strict`, and gitleaks over the tree. The forbidden paths are a
maintainer's `*.local.md` notes, field notes, `runs/`, `exports/`, a design folder, images and archives, and the
removed test-data folders and renderer. `--tree <dir>` checks another checkout the same way. The release procedure
around it is `docs/dev/RELEASING.md`.

### Live validation

Skills are developed against a real connected account; the procedure for runs against one lives in the private
repository attribution/brain-ops, and their outputs stay outside any repository. Live material never lands in a
tracked file here: exports go to `exports/`, working notes and the account binding to `*.local.md` files
(`brains/<brain>/brain-config.local.md`), all gitignored. Before a new account's first run its name, ids and copied
strings go into both deny lists.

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
{ "base": "<commit>", "clauses": [{ "id": "<a short name>", "file": "plugin/attribution-brain/skills/briefing/SKILL.md", "old": "<the text, once in the base>", "new": "<what replaces it>", "why": "<the reason>" }] }
```

Each clause's `file` is named from the repository root, in one of the brain's three homes: `plugin/attribution-brain/`,
`served-docs/` or the Quickstart's source in `docs/quickstart/` (run `npm run quickstart` after; the suite checks
`QUICKSTART.md`).
Against that base, each listed file's change must be its listed clauses, in order, each old text found exactly once; no
SKILL.md's frontmatter may change (a description change is measured by the listing check instead); any unlisted
change, a new or deleted file, or a clause left undone is UNCLASSIFIED.

- `npx tsx scripts/guards/clause-diff.ts --edits <list.json>` classifies the tree against the list and exits 1 on
  anything UNCLASSIFIED. Put its output and the list itself in the pull request (its body or a comment), so a reviewer
  reads every clause; the list is not committed.
- `--apply` writes the listed clauses onto the base's text, so the list is the edit and the classifier its proof.

A rewrite the clause form cannot express (a moved section, a merged sentence) gets its own classifier on this pattern
and runs it in its pull request.

## The cold-start chat run

`docs/acceptance/coldstart-chat.md` is the manual acceptance check for Claude chat, which no harness can drive. A
maintainer installs the plugin zip (`npm run plugin-zip`) on a claude.ai account with no brain and no connector,
follows the Quickstart literally, and walks the steps from first message through connection, the briefing, the plan,
the recap and pages, scheduled runs and settings, scoring each PASS, FAIL or PARTIAL with its evidence against the
baseline; one step scoring worse is a no-go. The release checklist in `docs/dev/RELEASING.md` names its own checks.

## Before you push

1. `npm run check`: lint, type check, tests, name check. All must pass.
2. If you edited the capability map's tables, run `npm run capability-map` and then `npm run quickstart` (the first
   rewrites `docs/quickstart/plugin.md`, from which the second writes `QUICKSTART.md`); if you edited only
   `docs/quickstart/plugin.md`, `npm run quickstart`. Commit what they write; the suite fails on a stale copy.
3. If you touched a manifest, `npm run validate-plugin` (the suite skips it without the `claude` CLI).
4. If your change is a mechanical rewrite of shipped text, its classifier, with the result in the pull request.
5. `npm run public-gate` before a release.
