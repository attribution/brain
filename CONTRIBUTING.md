# Contributing to the Attribution brain

This page says how a change lands. `docs/dev/DEVELOPING.md` says how the
repository is laid out and how to run the plugin from a clone.

## Before you start

- Something wrong or missing: open an issue with the feedback template. A
  security problem goes to security@attributionapp.com (`SECURITY.md`), never
  into an issue.
- A change to what the brain does for a customer, what a skill reads, says or
  refuses, starts as an issue, so a maintainer can agree to it before you
  build it.

## Set up

Node 20 or later, then `npm ci`. Before you push, run `npm run check`: the
skill lint, the type check, the tests and the name check.

## No customer data

Follow `CLAUDE.md`, "Customer data never goes into a tracked file": it says
what may never be committed and which synthetic examples to use.

## How a change lands

- Every change is a pull request to `main`. CI runs the lint, the type check,
  the tests, `claude plugin validate` and the release gate, which runs gitleaks
  and the name check.
- Maintainers merge. A pull request from anyone else needs a maintainer's
  approval; `.github/CODEOWNERS` requests it.
- A pull request from a fork runs without the repository's secrets, so CI
  checks names without the deny list and says so in one line. The maintainer's
  review is that check.
- A merge reaches no installed plugin until a maintainer releases it by
  bumping the version (`docs/dev/RELEASING.md`); a new install takes `main`
  as it stands, so every merge leaves `main` installable.
