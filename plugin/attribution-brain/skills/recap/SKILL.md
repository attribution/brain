---
name: recap
description: A write-up of where things stand to share upward - what this session learned and what the saved plan is running, for a boss, a CEO or the board, with a one-page board page with charts on request. Use it for "recap this for my boss," "write this up for my CEO," "summarize what we've learned and what's running," "give me something to send leadership," "where do our tests stand," "a one-pager for the board." Do not use for a new analysis.
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison"
---

# Recap

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Turns the session's analyses (a **briefing**'s findings, plan and tests
included, `../briefing/SKILL.md`) and the confirmed brain's **plan ledger**
into what a marketer forwards upward: what we are doing and learned, which
tests run and what decides them, what is unknown, when we look again. A
**runnable shared skill**, brain-agnostic. It restates, never re-analyzes.

## When to trigger

- "Recap this for my boss." / "Write this up for my CEO."
- "Give me something to send leadership." / "Where do our tests stand?"

Do NOT trigger:

- For a new analysis (the brain's analysis skill; offer the recap after it).
- For changing the plan or adjudicating a test - that is orientation's
  standing-plan beat and the adjudication protocol
  (`../../decision-framework.md`, Adjudicating a test).

## Required tools

- `get_project_context` - today's date in the project's timezone (never the
  system clock); usually already in context.
- `get_dashboard_report` - **only** for a figure neither the session nor the
  ledger carries, and **only after saying so**: "this needs a fresh read -
  here it is," with the polling link verbatim. **Never for the board page.**
- `get_dashboard_comparison` - only for the opt-in trend pack, each read
  after the customer's yes.
- `list_project_views` - only with such a re-pull: the bound view's attribution
  type and, on a forward view, its `look_forward_scope` (scope reading, above).
- The code-execution tool - days elapsed and any derived figure.

## Required configuration

Per `../../config-resolution.md`: the plan ledger
(`brains/<brain>/plan.local.md`; one for another project is not used) and,
from `brain-config.md`, the framework-selection field and the alert share.
No ledger: this session's analyses only.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On
Claude Code or Cowork with a folder, the brain builds no file; a file request
gets "Files are built in Claude chat; ask there and I will build it from the
same reads." The board page is drawn there as everywhere.

1. **Gather, don't pull.** Every figure, link and report call from this
   session and the ledger, each served (link, report call) or calculated by
   code (inputs); one with neither is dropped (`../../output-formatting/per-figure-auditability.md`, Per-figure auditability).
2. **Decide on fresh data openly.** A figure the recap cannot be honest
   without: say so, make the one read, linked. Otherwise pull nothing.
3. **Compute only what is arithmetic**, with the code tool: days elapsed,
   nothing else unless asked; keyed `D1`, `D2`... in Sources.
4. **Apply the arc rule.** Show the **final state**; a check or correction is
   a **note on that figure's entry** in Sources
   (`../../output-formatting/corrections.md`, Corrections stay in the audit trail),
   shown in the body only when it changes what the boss should believe, as a
   finding. **The one exception is an open correction** (the
   open-corrections rule in `../../always-on.md`): **pending** in Tests,
   "<test>: the reason this test was set no longer holds; correction pending
   your yes.", never resolved or left out.
4b. Read `../recap/references/contradiction-sweep.md` (4b. The contradiction sweep) when the draft claims a saved test, change or watch, or carries a share of spend (chat, Cowork, a folder or Code).
5. **Assemble** in the shape under Output format.
6. **Offer the file.** **In Claude chat:** no gate, no preview: the recap
   file is made in the sandbox's output folder and handed over in the same
   turn, named by its file name only (`../../state.md`, File names); a board
   page is made when asked for (`../recap/references/board-page.md`). The
   plan comes from the state interface or an attached plan file
   (`../../state.md`). **The same with the Projects tool:** a recap is never
   saved to the Project; the chat line: "Here is the recap as a file to
   forward: <file name>." "Folder" is said only on a local surface
   (`../../output-formatting/file-producing-outputs.md`, File locations in folder terms).
   Read `../recap/references/folder-write.md` (In a folder) when the recap is written in a folder (Claude chat makes its file above; a local surface writes none).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn before it appears; with no code tool, "not
calculated". Never print a figure and retract it.

Per `../../no-math-discipline.md`: every figure **served verbatim with its
report link** or **calculated with the arithmetic shown** (calculated by
code). Never re-sum, re-derive a server ratio or round into prose. Re-check
dates and test outcomes come from the ledger as written.

## Output format

Read `../recap/references/figures-not-shown.md` (Figures not shown in the Attribution dashboard) when the recap carries a cohort Summary figure, a Summary driver or drain, or a figure a served note names (chat, Cowork, a folder or Code).

**One rendering, in the forwarded register:** chat copy and file are the
same text, for a reader who never saw the session: rules **in plain words,
without their codes** ("our rule: an attributed zero earns a test, not a
cut"); **no DF legend line**; footnote numbers, with inputs, method and
"calculated by code" in **Sources**; the full warranty. Never
"Adjudicated", "brain-derived", "code tool", a DF code or a plan-file status
key (`../../output-formatting.md`, the translation layer). In this order:

1. **Label, in chat only (the labeling rule in `../../always-on.md`)**: "**Analysis:
   recap for leadership** (from your saved plan and this session's reads - no
   new data pulled)" - or name the one fresh read - above the recap, never
   in it; **emitted once**. The body opens with its title ("Marketing recap
   for <account>, <period>") and the warranty.
2. **Warranty, directly beneath the label**: verbatim, **always**, no
   adapted clause:

   > Attribution is not responsible for recommendations made by the brain with AI.
   > You can tune, test and validate the brain by saving preferences to a Claude Project
   > or forking it from the [GitHub repo](https://github.com/attribution/brain).
3. **No audit line in the body**: it goes first below the separator.
   **No internal state in the body**; when the plan is in the Claude
   Project, one line under the title: "The plan behind this
   recap is kept in this account's Claude Project, as <account-slug>/plan.md." With no
   plan, Tests reads "Decided: none yet" and In flight lists this session's
   proposed tests.
4. **The action box** (`### Do this now`) - the ledger's **standing plan**:
   each bullet cites its rule in plain words or is labeled judgment; one
   number per justification; Plan lines with the adjudicating metric, the
   re-check date (footnoted) and the reversal threshold. Under it: "Our rules: the generic starting set in your
   decision framework, which you haven't customized." Tracking is the first
   bullet when Unknown Source is above the alert share; a watch with a
   buyer's own call goes to When to re-check instead.
5. **What we learned** - three to five lines, each figure with its link key.
6. **Tests** - in flight (name, execution state with its **verified-through
   week** and link, days running, what decides it, re-check, **why it was
   set, as of the latest read**) and decided (outcome and rule, in plain
   terms; or "Decided: none yet"). Mismatch shapes are said plainly; a broken
   test's days are not counted. **From the plan doc:** its `## In flight` and
   `## Decided` entries. An outcome a scheduled run proposed but not yet
   written reads "outcome proposed on <date>, not yet saved".
6b. Read `../recap/references/watching.md` (6b. What we are watching) when the session or the plan holds a watch, or an owner is named (chat, Cowork, a folder or Code).
7. **Still unknown** - the tracking gap and basis caveats (attribution is
   not causal; before-and-after is the weaker design; what is maturing).
8. **When to re-check** - the ledger's dates only: every dated item, in
   date order, with its kind (test, re-read, or watch). Never only the tests.
9. **Audience and next action**: who it is for and the one thing to ask of
    them.
10. **Sources (per-figure footnotes)** - bracketed numbers in first-cited
    order ("[2]", "[3, 4]"); the list ends the body: "<n>. R2 · Report: <URL> - <its full report
    call> (tool, view, model, event, window)" or "<n>. D1 · Calculated by code: <figure> = <inputs and method>". **Numbers
    run in order with no gaps**, every one cited; renumber after drafting.
    Never the raw "started report polling:" text.

**After the body, in chat only** - below a plain separator line (`---`): the
audit line (`Audit:` view, model, event, dates with link keys, as-of date),
the file offer when made, and one next step. Never written to the file.

Read `../recap/references/five-line.md` (The five-line executive version) when they ask for the five-line version (chat, Cowork, a folder or Code).

## The board page

On request ("make it a board page", "a one-pager for the board"), or offered
in one line after the recap ("I can also make this a one-page board summary with charts, or a five-line
version for an executive."), the recap becomes a renderer page; read
`../../visual-exports.md` first. **It uses this session's reads only**,
the trend pack aside; a tile without its read is left out and Still unknown
says why ("Spend against last quarter isn't on this page:
this session didn't read it.").

Read `../recap/references/board-page.md` (The board page) when you build or describe the board page or trend pack (on every surface, a scheduled run's prompt included).

## Closing

One next step keyed to the first line of When to re-check, tracking first
when the gap is open: "Next: get tracking fixed first - it caps every channel
verdict; then on <date>, ask me to re-read <what>."

**The capability pointer.** At most one more line, word for word, from this
skill's rows in `../../capability-map.md` section 2 (the first whose
condition showed and ability is unused); never a list
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "Recap this for my boss." / "Make it a board page."
