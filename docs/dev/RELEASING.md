# Releasing the Attribution brain

One repository is both the source and what customers install: its `main`. There is no staging tree and no second
repository; customers' marketplace entries follow `main`, and the release gate (`scripts/public-gate.ts`, on every pull
request) keeps every tracked file publishable.

## Merging is not releasing

A pull request merges to `main` without reaching anyone who has the plugin: an installed plugin updates only when
`version` in `plugin/attribution-brain/.claude-plugin/plugin.json` changes. When what is on `main` is judged ready for
production, the number is bumped, in its own commit or with the change that earned it, and that bump is the release.

The number is a gate on updates, not a pointer to content. A new install takes `main` as it stands, whatever its
version says, so `main` stays installable at every commit: nothing merges that a new customer could not run.

## The renderer's tools ship first

The plugin reaches the page renderer through four tools of the Attribution MCP: the study dates, the status words, the page check and the page. Two orders follow.

- **A plugin change that relies on a tool, or on new renderer behaviour, merges only after Attribution's MCP server
  serves it on every customer connection.** A new install takes `main` as it stands, so merging earlier would hand a
  new customer a brain whose pages, dates and status words fall back to "not calculated".
- **The renderer lives with Attribution's MCP server,** which runs it under its own tests; a renderer change is
  released there.

## The served documents go live before the version

The brain's served documents (`served-docs/`) reach a session through the Attribution MCP's `get_brain_doc`, pinned to
the plugin's version. So plugin version N is published only after:

1. the Attribution MCP serves the served documents of version N in production;
2. the MCP's reference test passed on that copy;
3. the follow-up MCP pull request with the two cross-repository checks is merged; and
4. every Attribution tool the brain uses, `get_brain_doc` included, is Stable in production.

Published earlier, every document fetch is refused on the version, and a broken reference is caught only at the next
re-sync.

## The CHANGELOG is written as the work lands

`CHANGELOG.md` opens with an `## Unreleased` section. A pull request that changes what a customer sees adds its line
there, in customer words, in the same pull request. A release renames that section to the version and its date,
`## <version> (<YYYY-MM-DD>)`, and opens a new empty `## Unreleased` above it. Nothing is backfilled.

The gate's CHANGELOG check holds `## Unreleased` to the top, each pinned version's entry in order and every line in
customer words (no run codes, file names or the repository's own vocabulary). The pinned versions are
`CHANGELOG_VERSIONS` in `scripts/public-gate.ts`; a release adds its number there.

## Testing ahead of a release is a local checkout

There is no staging marketplace: work in progress is on `main` for anyone to read, and it is tried from a checkout,
with `claude --plugin-dir plugin/attribution-brain` in Claude Code, or with the plugin zip (`npm run plugin-zip`)
uploaded in Claude chat. A maintainer's own install follows the marketplace and gets releases as customers do.

## Cutting a release

1. **`main` is green:** CI's checks, the release gate among them, pass on the commit to be released.
2. **The acceptance procedures pass on that commit:**
   - the stranger install test, `docs/acceptance/stranger-install-test.md`, on a fresh claude.ai account against the
     repository's own marketplace: a new install takes `main` as it stands, so `main` is the candidate;
   - the cold-start chat run, `docs/acceptance/coldstart-chat.md`, on the plugin zip built from that commit. A step
     that scores worse than its baseline is a no-go.
   - the operator runbooks, in the private repository attribution/brain-ops. TODO: once its maintainers are named,
     name here who re-runs them before a release.
3. **One pull request makes the release:**
   - `## Unreleased` becomes `## <version> (<date>)`, with a new empty `## Unreleased` above it;
   - the version goes into `CHANGELOG_VERSIONS`;
   - the number is bumped in `package.json`, both version fields of `package-lock.json`,
     `plugin/attribution-brain/.claude-plugin/plugin.json` and orientation's `VERSION`. The gate and the tests check
     that they agree, and no test pins the number itself; the marketplace entry carries no version, by design.
4. **The merge is the release.** Tag the merge commit with the bare version, `<version>` (`1.3.0`). Installed plugins
   update on their next sync.

## Hotfix

A hotfix is a patch version: the fix merges, and the patch number is bumped, in the same pull request or the next,
with its CHANGELOG line. The acceptance steps that cover what the fix touches run first.

## Rollback

A rollback is a new patch version whose behaviour is the previous release's, never a rewrite: revert the functional
changes made since it (`git revert`, so history keeps both) but keep every published CHANGELOG entry and
`CHANGELOG_VERSIONS` line, then release a patch number above the latest published one, with a CHANGELOG entry that
says which version's behaviour it restores and why. Reusing a published number would leave the installs on it with
no update. `main` is never force-pushed and a released tag never moves.

## The gate on every pull request

The pre-commit hook (`.githooks/pre-commit`, installed by `npm ci`) runs the name check over the staged changes
against the local list, so a banned string never enters history; CI is the backstop. CI (`.github/workflows/ci.yml`)
runs the gate on every pull request and on `main`, over every tracked file. Its deny list is the
`NAME_CHECK_DENY_LIST` Actions secret, one string per line as in `name-check.local.txt`; the workflow writes it to a
file outside the checkout. Every run that can have the secret fails without it. A fork's pull request gets no secrets:
the gate says so in one line and skips the names, and a maintainer's review is the gate for it. Before a new live
account's first run, its name, ids and copied strings go into the secret and into each maintainer's local file.
