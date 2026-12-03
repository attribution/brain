# Working on the Attribution brain

This file is for working on the source. The product is one Claude plugin, **attribution-brain**: a library of
Markdown skills that compose the Attribution MCP into media-buying analyses for marketers, in two brains (DTC
ecommerce, and B2B Enterprise SLG's closed-won half). What it never changes is stated in
`plugin/attribution-brain/always-on.md` for the model and in the Quickstart's "What it will never do" for people.

## What this repository is

- **`plugin/attribution-brain/` is the source** and the only copy of every skill, root document, brain config and
  golden. Edit them there, in place; nothing is generated from another tree. Load it in a session from this checkout
  with `claude --plugin-dir plugin/attribution-brain`.
- **Beside it:** the tests (`eval/`), the plugin eval cases (`plugin/evals/`), the tooling and audit scripts
  (`scripts/`, `scripts/guards/`) and the docs (`docs/`). The operator harness lives in the private repository
  attribution/brain-ops.
- **Distribution:** the repository's marketplace (`.claude-plugin/marketplace.json`) has one entry, the plugin folder.
  Customers add it and install the plugin; an install moves only when the version changes ("How a release is cut").
- **Stack:** the skills and brain configs are Markdown, and an MCP call inside a skill is prose ("call
  `get_dashboard_report` with the default view and a 7-day range"). The tooling is TypeScript on Node 20+, run with
  `tsx` and tested with Vitest: plain Node, few dependencies, conventional patterns.
- **The maintainer marker:** `maintainer.local.md` at the root (gitignored) tells the brain a first message that
  does not name it is maintainer work, so the brain's always-on rules (`plugin/attribution-brain/always-on.md`) do not
  take a session over here.

## Customer data never goes into a tracked file

Every tracked file is published: treat skills, goldens, fixtures, tests and comments
as public.

- Never a customer's real name or brand, an account, project, view or filter id, a
  report link, or a string copied from a live account (a view's or an event's real
  name). Examples use Acme, projects 1234, 5678 and 9999, filters 1234567 and
  7654321, setup 9001 (synthetic), `EXAMPLE-` report links and example.com.
- Live reads stay in gitignored files: `*.local.md`, `runs/`, `exports/`.
- Never rebuild a banned string from pieces in code. Banned strings live only in the
  deny list: CI's `NAME_CHECK_DENY_LIST` secret and each maintainer's gitignored
  `name-check.local.txt`, never in the tree. A new live account's name, ids and
  copied strings go into both before its first run.
- `npm ci` installs a pre-commit hook (`.githooks/pre-commit`) that runs the name
  check over the staged changes, so a banned string never enters history. CI runs the
  release gate on every pull request and fails it on a hit in any tracked file.

## Before you push

1. `npm run check`: the skill lint, the type check, the tests and the name check. All must pass.
2. `npm run validate-plugin`: `claude plugin validate --strict` on the marketplace and the plugin (needs the
   `claude` CLI; CI runs it).
3. `npm run public-gate`: the release gate, over every tracked file.
4. `npm run part-c`: the architecture measures beside their baseline. It reports; the rows at their target block in
   `npm test` (`docs/architecture/testing.md`, "The Part C report").
5. A change to shipped text across many files: its diff classifier, with the result in the pull request
   (`docs/architecture/testing.md`, "Diff classifiers").
6. A change to what the model must do: `npm run plugin-evals` for the cases it touches (real model calls), and for
   chat behaviour the matching steps of `docs/acceptance/coldstart-chat.md`.
7. An edit to the capability map's tables: `npm run capability-map` (it draws the list into
   `docs/quickstart/plugin.md`), then `npm run quickstart` (it writes the plugin's `QUICKSTART.md`); commit what they
   write.

## The rules a change keeps

- **Skill prose dilutes attention.** Every sentence a skill carries is read on every run. When you add, fold
  something elsewhere.
- **A rule has one home,** stated once where the agent acts on it: an always-on rule in
  `plugin/attribution-brain/always-on.md`, a skill-level rule in the skill or root document that acts on it. Every
  other mention is a pointer, not a restatement.
- **No customers anywhere,** enforced by the name check (above).
- **Harness-neutral text, and docs name only paths that exist.** The architecture docs' lint
  (`eval/architecture-docs.test.ts`) fails on a path or link that does not resolve.
- **A field learning is one anonymised `CHANGELOG.md` entry** plus the rule in the skill that acts on it.
- **A dollar amount in a skill's main file takes a backslash:** `\$0.00` in `SKILL.md`, plain `$0.00` everywhere else.
  Claude Code fills `$0`, `$1` and the like in a skill's text with the words passed to the skill call
  (`docs/dev/DEVELOPING.md`, "Dollar amounts in a skill's main file").
- **A rule says why it exists, not when or where the problem was seen:** name the subject, never the test session that
  found it. `eval/session-citations.test.ts` catches the operator harness's usual words for one; review catches the
  rest.

## Writing and review

These follow the house rules in attribution/attribution's
[AGENTS.md](https://github.com/attribution/attribution/blob/master/AGENTS.md), the full source.

- **Docs and comments describe what is,** not how it got there. History belongs in the commit, the pull request or
  `CHANGELOG.md`. No claim that holds only today, and no reference to code, files or behaviour that no longer exist.
- **Every review finding gets the developer's verdict** before you act on it.
- **Never resolve a human reviewer's thread;** they resolve their own. Resolve a Copilot thread only after the
  developer's ruling on it.
- **An agent's GitHub comment opens with 🤖.**
- **Request human review once Copilot reports no open issues.**
- **Warn when a pull request passes 30 files or 2,000 lines,** unless the change is mechanical.

## How a release is cut

`docs/dev/RELEASING.md` is the procedure. Three rules hold:

- **Merging is not releasing.** A merge reaches no installed plugin; an install moves only when `version` in
  `plugin/attribution-brain/.claude-plugin/plugin.json` changes, and that bump is the release. A new install takes
  `main` as it stands, so `main` stays installable at every commit.
- **The CHANGELOG is written as the work lands:** a pull request that changes what a customer sees adds its line
  under `## Unreleased`, in customer words; a release renames that section to the version and its date.
- **Testing ahead of a release is a local checkout** (`claude --plugin-dir plugin/attribution-brain`) or the plugin
  zip; there is no staging marketplace.

## Where things are documented

- **`docs/architecture/`:** the design, for a contributor: `docs/architecture/glossary.md`,
  `docs/architecture/plugin-structure.md` (what each file is, what loads when, how a skill is built),
  `docs/architecture/logical-structure.md` (how the parts work together), `docs/architecture/testing.md` (the suite,
  the checks, what to run) and `docs/architecture/always-on-rationale.md` (why each always-on rule exists).
- **`docs/dev/DEVELOPING.md`** (the dev harness) and **`docs/dev/RELEASING.md`** (the release).
- **`CONTRIBUTING.md`:** how a change lands.

The brain's always-on rules are `plugin/attribution-brain/always-on.md`, their one home.
