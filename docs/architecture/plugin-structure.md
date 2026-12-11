# Plugin structure

The product is one Claude plugin, **attribution-brain**: the folder `plugin/attribution-brain/`, which customers
install, and the documents in `served-docs/`, which the Attribution MCP serves to it. Between them the two folders hold
the only copy of every skill and shared document, each file in one of the two: you edit it there, in place, and
nothing is generated from another tree. This page says what each part is, what sits beside it, what the model loads
when, how a skill is built, and how the plugin reaches customers. Terms are defined in the [glossary](glossary.md); why the always-on rules exist is in
[always-on-rationale](always-on-rationale.md).

## The plugin folder

```
plugin/attribution-brain/        the plugin: what a customer installs and the Claude directory reads
├── .claude-plugin/plugin.json   the manifest: name, version, description, author, homepage, repository, license, keywords
├── .claude-plugin/icon.png      the icon the Claude directory shows on the listing
├── .mcp.json                    the Attribution MCP server (HTTP, one server named "attribution")
├── always-on.md                 the always-on rules, their one home; the gate spans are marked in it
├── README.md, LICENSE           the plugin's own README and the MIT license
└── skills/<name>/               SKILL.md; VERSION and references/ (orientation); no code

served-docs/                     the served documents, each at the path the plugin root gives it
├── <name>.md                    the shared root documents (below)
├── <doc>/<topic>.md             the topic files of four of them, each read when its index line names the situation
├── capability-map.md            every ability line and pointer; the "what can you do" answer
├── QUICKSTART.md                the customer Quickstart (written from docs/quickstart/plugin.md)
├── brains/<brain>/              brain-config.md and decision-framework.md, per brain
└── skills/<name>/references/    every other skill's situational sections
```

**Why two folders.** Claude's plugin directory accepts at most 512,000 bytes of text (every file but the images, SVG
counted) in a plugin from an organization it has not Verified, and the brain's documents are more than that. So the
plugin keeps what a session needs before it can fetch anything, and what it reads on every run: the rules file, every
skill's SKILL.md, and orientation's VERSION and references, which hold the steps for a session with no Attribution
connection, where there is no tool to fetch with. Every other document the brain names is served: the model fetches
it from the Attribution MCP with `get_brain_doc` at the step that uses it (`always-on.md`, Served documents; the
contract is below). A served document keeps the path the plugin root gives it, so the skills name it as they always
have, the server serves the folder as it is, and a test or script reaches either tree through `brainPath()` in
`scripts/plugin-paths.ts`. `eval/directory-rules.test.ts` holds the plugin under the limit (its test name prints the
total), to exactly the files that stay, and the two folders to one copy of each file.

- **`.claude-plugin/plugin.json`** carries the version. The same version is written in `package.json`,
  `package-lock.json` and orientation's `VERSION`, and the tests fail when they disagree.
- **`.mcp.json`** declares the server, not its tools. The tools a skill may depend on are listed in
  `scripts/mcp-tool-surface.json` (below).
- **The root documents** are the shared Markdown files every skill reaches the same way. Each holds one subject,
  once, and the skills point at it rather than restate it:

  | Document | What it holds |
  | --- | --- |
  | `always-on.md` | the always-on rules (the floor that binds every turn) |
  | `no-math-discipline.md` | the fuller handling of the no-math rule, and which skills compute |
  | `output-formatting.md` | the surface, the audit line, the action box, the translation table, citing figures |
  | `basis-selection.md` | choosing what to read: the lens, the period, the study window |
  | `config-resolution.md` | the template and setup files, how they resolve, the config-write gate, the plan ledger format |
  | `state.md` | the state interface and its backends (Claude Project, folder, none) |
  | `settings.md` | settings said in conversation, the settings block, settings in scheduled-task prompts |
  | `decision-framework.md` | the generic decision framework: what the brain may prescribe, by section ID |
  | `look-forward-attribution.md` | attribution types, look-forward scopes, and the traps of forward views |
  | `cohort-payback-discipline.md` | the shared reading core of both brains' payback skills |
  | `small-n-verdict-suppression.md` | suppressing verdicts on thin counts |
  | `zero-result-protocol.md` | diagnosing an all-zero report |
  | `visual-exports.md` | the page renderer's documentation: data files, tools, outputs |
  | `capability-map.md` | section 1, the answer to "what can you do" per brain, drawn from sections 2 and 3, the tables |

  Four of them are split by topic (step 6(a)): `no-math-discipline.md`, `output-formatting.md`, `config-resolution.md`
  and `look-forward-attribution.md`. Each stays at its path as an index: the text every use of it needs, then, where
  each situational `##` section was, one line, "Read `../../<doc>/<topic>.md` (<its heading>) when <the situation>."
  The section itself is its topic file, `served-docs/<doc>/<topic>.md`, word for word. A citation that
  names a section points at its topic; one that names none points at the index. Expanding each index's lines with
  their topic files gives back the whole document (`withTopics()` in `scripts/plugin-paths.ts`).
  One topic is text four skills carry byte for byte rather than a section of its document:
  `served-docs/output-formatting/plan-bearing-box.md`, the plan-bearing skills' box rules, with its
  index line in `output-formatting.md`. It is the one place to edit them;
  each of profit-leak-finder, budget-reallocation-grounded, break-even-payback-by-channel and cohort-payback-review
  carries the block inline, and `eval/prescriptive.test.ts` fails until every copy equals it.

- **`brains/<brain>/`** holds each brain's config template, brain-config.md (forkable; the customer's tuned values live
  in their working folder or their Claude Project's settings doc, never here), and its decision-framework.md (that brain's overrides of the generic
  framework and its section-to-config map). Two brains ship: `brains/dtc-ecommerce/brain-config.md` and
  `brains/b2b-enterprise-slg/brain-config.md`, with their frameworks beside them.
- **`skills/<name>/`** is one skill per folder, every skill at the same depth. 21 ship: six ecommerce, three B2B
  and twelve shared (`metadata.brain` says which). Each holds its SKILL.md; its goldens, pinned example outputs that
  only the tests read, never the model, sit outside the plugin in `eval/goldens/<name>/`. No skill holds a `scripts/`
  folder: the plugin ships no code. The page renderer, `renderer/render.py`, sits beside the plugin and runs on Attribution's
  side; three skills reach it through the Attribution MCP's Brain tools (briefing, dashboard, recap). Orientation alone has a `VERSION` file: its access line reads it to
  name the brain version. A skill's `references/` holds the sections it reads only in a situation, each named by one
  line in its SKILL.md, "Read `../<skill>/references/<name>.md` (<heading>) when <the situation>.", where the section was (after
  the step's number when the section was a numbered step, so the step keeps its number, and after the bullet when it
  was a bullet; since 6(d) the situation names each path that reaches the step: a request in Claude chat, in a folder
  or in a Code session, a scheduled run's prompt, another skill); orientation's 18 are in
  `plugin/attribution-brain/skills/orientation/references/`, the
  briefing's 25 in `served-docs/skills/briefing/references/` and weekly-pacing-review's 4 in
  `served-docs/skills/weekly-pacing-review/references/`; the
  dashboard's 7, the recap's 6, profit-leak-finder's 2, mmm-export's 2, budget-reallocation-grounded's 4 and
  winning-creative-amplifier's 1 in `served-docs/skills/<skill>/references/`. A
  reference is named by its owner's folder, its own skill's included (6(d2)): the path resolves the same from any
  skill's base, so a skill the briefing composes reads its own references, and `referenceFormErrors()` in
  `scripts/guards/paths.ts` fails any other form (`eval/references.test.ts`). A pointer's condition names a situation
  that text left in the body brings the run to: the sentence that calls for the moved thing stays in the body, and only
  the thing moves (6(d2), after the owner's chat, where a scan's box went missing because the sentence calling for it
  had moved with it). Progressive disclosure is for text a run may not need: every-run text that several skills share
  lives inline in each, with a test holding each copy byte-equal to its shared source (the plan-bearing block, above;
  the printed lines in orientation), so it is edited in one place and read where the run is.
- **`QUICKSTART.md`** is what orientation's tour reads. It is written, never edited by hand (The Quickstart, below).

The plugin may hold at most 512 files (the platform limit `eval/one-copy-per-document.test.ts` records). `PLUGIN_FILE_GUARD` in
`scripts/public-gate.ts`, tested there, is a fixed guard (300: the folder's 260 files after step 6(d), 261 after 6(d2), plus 40; raised from 201 in 6(b), when
orientation's 18 references took the folder past it, and from 249 in 6(d), when its 22 references did); a change that needs more raises the guard on purpose, in the same
commit.

## Beside the plugin folder

- **`.claude-plugin/marketplace.json`**: this repository's marketplace, named attribution, with one entry whose
  source is `./plugin/attribution-brain`.
- **`plugin/evals/`**: the `claude plugin eval` cases (a prompt, graders and, for some, a fixture script per case)
  and the shared Attribution mocks in `plugin/evals/_mocks/`. They are not in the plugin or its zip (the public
  repository does carry them): `npm run plugin-evals` copies the plugin folder into a scratch build under `dist/`
  and copies the cases in beside it. See `plugin/evals/README.md`.
- **`eval/`**: the Vitest suite (`npm test`), with captured MCP responses in `eval/fixtures/`, authored synthetic
  responses in `eval/synthetic-fixtures/`, test helpers in `eval/helpers/`, the goldens in `eval/goldens/`, and the
  renderer's page snapshots in `eval/visual-snapshots/`. Most tests reach a skill, a document or the renderer through `scripts/plugin-paths.ts`,
  and goldens only through it. See [testing](testing.md).
- **`scripts/`**: the tooling, TypeScript run with `tsx`: the skill lint (`scripts/lint-skills.ts`), the capability
  map's builder (`scripts/build-capability-map.ts`), the Quickstart's builder (`scripts/build-quickstart.ts`), the
  zip (`scripts/zip-plugin.ts`), the plugin-eval runner (`scripts/run-plugin-evals.ts`), the name check
  (`scripts/name-check.ts`), the release gate (`scripts/public-gate.ts`), the framework validator
  (`scripts/validate-framework.ts`), the canonical tool surfaces (`scripts/mcp-tool-surface.json`,
  `scripts/project-tool-surface.json`) and `scripts/guards/`: the code the blocking tests share, their allow lists,
  the Part C report, the audit and the clause classifier.
- **`docs/`**: these architecture docs, the Quickstart's source (`docs/quickstart/plugin.md`), the maintainer's
  guides (`docs/dev/DEVELOPING.md`, `docs/dev/RELEASING.md`), the forker's guide (`docs/forking-a-brain.md`: tuning
  or rebuilding a brain) and the two acceptance procedures run by hand before a
  release: `docs/acceptance/coldstart-chat.md` (Claude chat on the plugin zip) and
  `docs/acceptance/stranger-install-test.md` (a first install from the marketplace).
- **The operator harness** lives in the private repository attribution/brain-ops.
- **`CLAUDE.md`** is the developer note for working on the source; its last line points at
  `plugin/attribution-brain/always-on.md`, the rules' one home. The root `AGENTS.md` is the same note for other
  agents (`eval/contributing.test.ts` holds them equal).

## What loads when

1. **Session start.** The harness lists every skill by the `name` and `description` in its frontmatter; that listing
   is all the model sees of a skill until it selects one, so the description carries the real trigger phrases (W2f:
   60 to 85 words, leading with what the skill gives, its quoted trigger phrases, one "Do not use for" line, no
   protocol detail; orientation's names first messages only). A first message reaches the rules when it selects a skill.
2. **A skill is selected.** Its whole SKILL.md loads, with the harness's "Base directory for this skill" line. Its
   step 0 reads `always-on.md` when the always-on block is not already in context, so every skill run carries the
   rules on every surface.
3. **A step names a document.** Root documents and brain documents never load by themselves: the model fetches a
   served document with `get_brain_doc` at the step that names it, by its path from the plugin root, and reads a file
   that stays in the plugin (orientation's references) with the file tool, resolving the path against the running
   skill's base directory.
   A document that names another document or a script is written from a skill's folder too. A split document's
   index names each topic file with the situation it is for, so a run reads the index and the topics its steps or
   their situations name, not the whole document.
4. **A step runs the renderer.** Through the Attribution MCP's Brain tools (`visual-exports.md` tables them), on
   every surface for the window and status modes, under the session's normal permission flow. The plugin holds no
   script and composes no path for it.
5. **Never at runtime:** the goldens, `plugin/evals/`, and everything else in this repository outside the plugin
   folder and `served-docs/`. What the brain does read outside them is the customer's own state: the folder's setup
   and plan files, or the Project's docs (`state.md`).

## What a skill may reference, and how

Every path in the brain's Markdown (skill bodies, root documents, references, in either folder) falls in one of two
classes:

- **Plugin-relative, written from the skill's folder:**
  - a skill's own `<name>` or `scripts/<name>`;
  - a reference, the skill's own or another's, always by its owner's folder, `../<skill>/references/<name>`: the
    briefing composes skills by reading their SKILL.md, and a path resolves against the running skill's base, so only
    this form reaches the same file from every skill. `referenceFormErrors()` in `scripts/guards/paths.ts` fails any
    other form;
  - a shared root document `../../<name>.md`, and one of its topic files `../../<doc>/<topic>.md`;
  - a per-brain document `../../brains/<brain>/<name>.md`;
  - another skill's `../<skill>/SKILL.md` or `../<skill>/scripts/<name>`, at the one
    depth the layout fixes (every skill at `skills/<name>/`).
- **Working-folder, the customer's own files, never starting with `../`:** `exports/...` and
  `brains/<brain>/<name>.local.md`.

The template form `../../brains/<brain>/<name>.md` and the state form `brains/<brain>/<name>.local.md` never swap.
`${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_SKILL_DIR}`, `shared/<name>` and any absolute path are violations. A topic or reference path names a file that exists in either folder, and a bare `<name>.md` in prose names a brain file, a
customer's `*.local.md` or an entry of `scripts/guards/bare-name-allow.json` (`eval/part-c.test.ts`). How the model
resolves a path, and turns it into a served document's path, is the Paths and Served documents paragraphs at the top
of `always-on.md`.
Variables such as `${CLAUDE_SKILL_DIR}` are not used, because one of Claude chat's loaders does not substitute them.
The base-directory line, from which a relative path resolves, was confirmed on Claude chat on the web (both loaders)
and Claude Code; Cowork and chat on the desktop are not yet probed.

## How a skill is built

`scripts/lint-skills.ts` (`npm run lint`) is the contract; read it before adding or reshaping a skill. It checks every
SKILL.md under `plugin/attribution-brain/skills/`:

- **Frontmatter keys:** `name`, `description` and `metadata` are required, `license` and `compatibility` allowed.
  `name` is kebab-case and matches the folder;
  `description` is 1 to 1024 characters.
- **`metadata`** carries the repository's own keys: `brain` (`shared`, `dtc-ecommerce` or `b2b-enterprise-slg`),
  `version` (MAJOR.MINOR.PATCH, the skill's own) and `required_tools`, a comma-separated list of the MCP tools the
  skill calls. Each tool must be in `scripts/mcp-tool-surface.json`, which lists the vendor's stable catalog only, so a
  preview tool can never be a dependency. Orientation's entitlement statement reads
  `required_tools` to say which analyses this connection can run. Non-MCP tools, such as the code-execution tool, go
  in the prose only.
- **Step 0**, the blockquote that reads `always-on.md` when the block is not in context, opens every body.
- **The sections**, each a `##` heading: What this skill does, When to trigger, Required tools, Required
  configuration, Protocol, Critical: no math, no estimation, Output format, Closing, and Example trigger phrases. A
  Protocol over 200 lines warns.
- **References**: every body points at `no-math-discipline.md` (as a path from the skill folder); a skill that can
  read a look-forward view (the lint lists them) also points at `look-forward-attribution.md`, reads
  `look_forward_scope` and carries the Date range and Lifetime facts.
- **Text checks** beyond the template: the customer-readable templates of three skills and two root documents, and
  those skills' goldens, carry no internal vocabulary; no golden figure carries both a sign and a direction word; the briefing's first-beat close asks one question, and Projects
  tool methods are named only as `scripts/project-tool-surface.json` lists them.

A skill's lines in "what can you do" and its closing pointers are not in its frontmatter: they are rows in the tables
of `capability-map.md` (sections 2 and 3). `npm run capability-map` checks the tables and redraws section 1 and the
list between the capability-map markers in `docs/quickstart/plugin.md`; a test fails when a drawn copy no longer
matches. Skill-level rules live in the skill or root document that acts on
them; always-on rules live only in `always-on.md`.

## Surfaces

The plugin runs on Claude chat (web, desktop and mobile), Cowork and Claude Code. What differs is where the session
runs and what it can keep:

| | Claude chat | Cowork | Claude Code |
| --- | --- | --- | --- |
| Runs in | the cloud container | the cloud, or locally with a connected folder | locally; the cloud in a web session |
| Rules reach the model through | each skill's step 0 | each skill's step 0 | each skill's step 0 |
| Calculations and pages | yes | in the cloud only | in a web session only |
| State | the Claude Project (with the Projects tool), else none | the Project, or the folder | the folder |

What the brain does on a local surface is the no-math rule's surface clause and the ask-then-write rule in
`always-on.md`; the backends are in `state.md`. This repository is the dev harness: load the plugin with
`claude --plugin-dir plugin/attribution-brain`; the rules arrive when a skill's step 0 reads them. A headless session here is a local surface.

## The served documents' contract

The Attribution MCP serves `served-docs/` through one tool:

- **`get_brain_doc`** is read-only, reads no account data and needs no scope, so every customer connection has it.
- **`path`** is a document's path from the plugin root (`settings.md`, `skills/briefing/references/growth-goal.md`).
  The server also takes the forms the skills write: a leading `../../` is dropped, and `../<skill>/<rest>` is
  `skills/<skill>/<rest>`.
- **`version`** is the brain's version, the `version:` line of orientation's `VERSION`. One version is served at a
  time; another version is refused with a message that names the served one.
- **The answer** is the file's text, whole and unchanged. An unknown path is refused with the list of what is served;
  a path that names a file kept in the plugin is refused with a message to read it there.
- **The source** is `served-docs/` of this repository at a release tag, served byte for byte.

When the tool is missing or refuses, the brain says so in one line and stops that step, never working from memory of
the document (`always-on.md`, Served documents). The order in which a version reaches customers is in
`docs/dev/RELEASING.md` (Served documents ship first).

## Distribution

The plugin is the only customer install. Customers add the repository's marketplace (Customize, then
Plugins, in the Claude app; the Quickstart has the steps), or, on a plan that cannot add a marketplace, upload the plugin
zip. Every tracked file is publishable, which the release gate checks on every pull request, and an install updates
only when the version changes (`docs/dev/RELEASING.md` says how a release is cut).
`npm run plugin-zip` builds the zip as `git archive` of the plugin folder at HEAD, so an uncommitted or untracked file
never ships; it is also what the acceptance run installs. The served documents are in neither the plugin nor its zip:
a session fetches them from the Attribution MCP, which serves a release's `served-docs/` (the contract above). `npm run validate-plugin` checks both manifests in CI.
Several accounts are handled by one Claude Project per account, never by another install. What the plugin never
changes, and what it may write, is set by the ask-then-write rule in `always-on.md` and
`served-docs/state.md`.

## The Quickstart

`docs/quickstart/plugin.md` is the one source of the customer guide. `npm run quickstart` (`scripts/build-quickstart.ts`) writes
`served-docs/QUICKSTART.md` from it, with maintainer comments stripped and screenshot slots (`[[SCREENSHOT: <id>]]`)
dropped, and writes a printable page under `dist/` with the slots drawn as boxes. Edit the source, run the command,
commit both; `eval/package.test.ts` fails when the written copy no longer matches its source. The written copy is the
one customers read: the "New here?" line, the tour and both READMEs link to it on GitHub instead of repeating it, and
the tour reads it aloud, fetched with `get_brain_doc`, once Attribution is connected.
