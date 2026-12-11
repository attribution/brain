# Developing the Attribution brain

This repository is the source of **attribution-brain**, a Claude plugin: a library of Markdown skills that compose
Attribution MCP measurement data into media-buying analyses a marketer runs by asking plain-language questions. Two
brains ship: **DTC ecommerce** and **B2B Enterprise SLG** (its closed-won half).

The customer's guide is the Quickstart (`docs/quickstart/plugin.md`, written as `served-docs/QUICKSTART.md`); the
root `README.md` is the front page that links to it. This file is for working on the source: the layout, the tooling, how to
load the plugin from a checkout. `CONTRIBUTING.md` says how a change lands and `docs/dev/RELEASING.md` how a release
is made. `CLAUDE.md` is the note for an agent working here; agents other than Claude read its twin, `AGENTS.md`.

The always-on rules are `plugin/attribution-brain/always-on.md`, their one home.

---

## Warranty boundary

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

What the brain never changes is stated for the model in `plugin/attribution-brain/always-on.md` and for people in the
Quickstart's "What it will never do". Its skills are advisory.

---

## Repo layout

```
CLAUDE.md, AGENTS.md                 the note for an agent working here (byte-identical twins)
plugin/attribution-brain/            the plugin: the rules file, every skill's SKILL.md, orientation's references
  skills/<name>/SKILL.md             one folder per skill
served-docs/                         every other document the brain names, at its path from the plugin root
  <name>.md                          the shared documents, at the root
  brains/<brain>/                    each brain's config template and decision framework
  skills/<name>/references/          a skill's situational sections
.claude-plugin/marketplace.json      this repository's marketplace, one entry: the plugin folder
renderer/render.py                   the page renderer: Attribution's MCP server runs it; the plugin does not ship it
plugin/evals/                        the plugin eval cases (npm run plugin-evals)
eval/                                the Vitest suite, its helpers, fixtures and page snapshots
eval/goldens/<skill>/                the goldens: pinned example outputs, read only by tests
scripts/                             the tooling: the skill lint, the name check, the release gate, the builders
scripts/guards/                      the code the blocking tests share, the Part C report, the audit, the clause classifier
docs/architecture/                   the design, for a contributor
docs/acceptance/                     the two procedures run by hand before a release
docs/quickstart/plugin.md            the source of served-docs/QUICKSTART.md
docs/forking-a-brain.md              the forker's guide: tuning or rebuilding a brain
```

`scripts/plugin-paths.ts` says where everything in the plugin lives; every test and script reaches a skill, a document
or a golden through it, so a layout change is one edit. `docs/architecture/plugin-structure.md` says what each file
is and what loads when.

The operator harness, which drives the brain on a live account, lives in the private repository attribution/brain-ops.

## Tooling

- **Node 20+**, TypeScript run with `tsx`, Vitest for the tests; `npm ci` to install.
- `npm run check` runs the skill lint, the type check, the tests and the name check; `npm run validate-plugin` runs
  `claude plugin validate --strict` on the marketplace and the plugin. `docs/architecture/testing.md` lists every
  script and what it proves.
- `npm ci` also points git at `.githooks/`: the pre-commit hook runs `npm run name-check -- --staged` over what is
  being committed.

The skills themselves are Markdown — no programming language. Non-technical buyers can fork a brain and edit it in
plain English.

## Load the plugin from a checkout

The plugin folder `plugin/attribution-brain/` and the served documents in `served-docs/` are the source, one copy of
each file: edit a skill or document where it is, in place. To load the plugin in a Claude Code session from this
checkout:

```bash
claude --plugin-dir plugin/attribution-brain
```

For Claude chat, `npm run plugin-zip` archives the committed plugin folder at HEAD
(`dist/plugin/attribution-brain-<version>-<commit>.zip` and its `.sha256`); it refuses a plugin folder with
uncommitted changes, so the zip is always a commit you can name. Upload it as below.

Either way the session fetches the served documents from the Attribution MCP, which serves a released version's
(`docs/dev/RELEASING.md`, Served documents ship first), not this checkout's.

A headless Code session in this repository is a local surface: the brain calls no interpreter there and builds no
file (a page is drawn by the renderer's tool, there as everywhere). The maintainer marker, a gitignored `maintainer.local.md` at the root, tells the brain a first message that does
not name it is maintainer work.

## Before you push

1. `npm run capability-map` when a line in the capability map's tables changed (it redraws the map's answer section
   and the Quickstart source's list), then `npm run quickstart` (it writes `served-docs/QUICKSTART.md` from
   `docs/quickstart/plugin.md`). The tests fail when either copy no longer matches its source.
2. `npm run check`, then `npm run validate-plugin` (CI runs it too).
3. The rest of `CLAUDE.md`'s "Before you push": the release gate, the Part C report, a classifier for a wide text
   change, the plugin evals or the cold-start chat run for a change to what the model must do.

The version is bumped only in a release (`docs/dev/RELEASING.md`).

## Install

The plugin is the only install. Its publisher is
**Attribution, Inc.**

**Claude Code:** add this repository's marketplace, then install the plugin:

```bash
claude plugin marketplace add attribution/brain
claude plugin install attribution-brain@attribution
```

(Inside a Claude Code session: `/plugin marketplace add attribution/brain`,
then `/plugin install attribution-brain@attribution`.)

On a model with a 200K-token context window, Claude Code lists every brain skill by name only, without its
description, because the skill listing's budget is 1% of the window. To have the descriptions listed, raise it in
your Claude Code settings, for example `"skillListingBudgetFraction": 0.03` in `~/.claude/settings.json` (Claude
Code's settings reference documents the key).

The brain has no charge and is open source under the MIT License. It needs
an Attribution account and a paid Claude plan (Pro, Max, Team or Enterprise).

**Claude chat (the marketplace), two steps:** open **Customize**,
then **Plugins**, choose **Add**, then **Add marketplace**, type
**attribution/brain** and click **Sync** (leave **Sync automatically**
on); then open **Discover**, find **Attribution brain**, click **Add**, and
check it appears under **Yours**. "Try in chat" does not install it. A chat
opened before the Add does not see the plugin; start a new one.

**Claude chat (the plugin zip), the fallback:** open **Customize**, then
**Plugins**, choose **Add**, then **Upload plugin**, and pick the plugin zip
(`attribution-brain-<version>-<commit>.zip`, built by `npm run plugin-zip`).
Then connect **Attribution MCP** under Customize > Connectors and type
**Attribution brain, get started**, or send any message about your marketing.
The marketer's guide is the plugin Quickstart, `docs/quickstart/plugin.md`.

**Use a Claude Project per account.** Make one Claude Project for each
Attribution account and start every brain chat inside it: the brain saves the
account's settings and plan to that Project itself, on the customer's yes, and
every chat there starts from them. After the account is confirmed, the brain's
first question is the **objective** (what to grow, by when, at what return),
or it proposes one from the data. Outside a Project it saves nothing and offers
the plan as a file to keep.

## Dollar amounts in a skill's main file

Claude Code delivers a skill's `SKILL.md` as a template: `$0`, `$1` or `$12` in its text stands for a word passed with
the skill call, and the model passes the customer's words along. A dollar amount written plainly is filled in the same
way: with "What can you do?" passed, "above $0.00" reaches the model as "above What.00".

- **In `SKILL.md`, write an amount with a backslash before the sign:** `\$0.00`, `\$3,604.50`. The backslash is removed
  on delivery, with or without words passed. A doubled backslash does not escape, and a code span or a fenced block is
  filled in like any other text.
- **Everywhere else, write it plainly.** The rules file and a skill's reference files are read as files,
  not templates, so a backslash there would reach the model. A model that opens a `SKILL.md` as a file, through a
  pointer from another document, sees the backslash, which reads as an escaped dollar sign.
- **A test reads an amount as delivered** through `delivered()` (`scripts/plugin-paths.ts`), and
  `eval/plugin-and-state.test.ts` fails a `SKILL.md` whose text holds an unescaped amount.

## How the plugin carries the always-on rules

The plugin bundles the Attribution connector and the skills, with Claude chat as the first surface. Its folder is
committed and is the source; this repository is its marketplace (`.claude-plugin/marketplace.json`, marketplace
**attribution**, one entry), validated in CI. The repository root carries no plugin manifest or hook of its own, so
two copies can never load together.

Each skill's first step reads `always-on.md` at the plugin root when it is not in context. It is how the rules
reach the model on every surface.

**Updates, and the labels claude.ai shows (the same lines are in the plugin Quickstart):**

**After an update, start a new chat:** a chat that's already open keeps the
version it started with.
**To pull an update by hand:** open **Customize**, then **Plugins**, choose
**Add**, then **Manage marketplaces**, pick the **brain** entry and
click **Check for updates**.
**The two labels Claude shows on the plugin:** "Can send data to other
services" means the plugin talks only to the Attribution connector. "Can run
code without asking" means the brain's own calculations run
in Claude's workspace, never on your computer.

**Paste the rules yourself** when you load the skills some other way (a
skills-directory install, which loads skills only), or in a locked-down
Claude Code or Cowork folder where you want the rules bound before the first skill runs: paste `plugin/attribution-brain/always-on.md`
into the consuming project's `.claude/CLAUDE.md` (or your global
`~/.claude/CLAUDE.md`). The universal tool-call floor (use server ratios as-is,
never invent numbers, warranty boundary) is also enforced by the Attribution MCP
server's own instructions, which every client receives when it connects. But the
**brain-specific** rules are not the server's to enforce (the same server powers
cohort deployments where new-vs-returning *is* answerable), so they have to reach
context through a skill's step 0 or through that paste. Paste the file again when you update.
