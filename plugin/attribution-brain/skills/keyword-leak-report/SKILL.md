---
name: keyword-leak-report
description: A keyword-by-keyword check of search spend over a long window - keywords with no orders or won deals, keywords whose results fell off, and the same keyword entered in more than one place. Use it for "keyword leak report," "which keywords are wasting money," "stale keywords," "keywords with no sales," "which keywords stopped working," "duplicate keywords," "check my search keywords." Do not use for money-losing campaigns or ad sets, which profit-leak-finder finds.
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_filter_tree_markdown, get_dashboard_report, get_dashboard_comparison"
---

# Keyword Leak Report

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

A shared skill: search keywords with no results under the customer's rules
(orders in DTC, won deals in B2B, plus judging-rule measures), results that
stopped, and the same keyword in more than one place, over a long window. The
briefing offers it (`../briefing/references/keyword-leak-offer.md`, step 13).

## When to trigger

- "Keyword leak report," "which keywords are wasting money," "stale
  keywords," "keywords with no sales," "which keywords stopped working,"
  "duplicate keywords," "check my search keywords."
- The briefing's keyword offer, when the customer takes it.

Do NOT trigger:

- For campaign- or channel-level leaks: `profit-leak-finder` (DTC) or the briefing.
- Before the account is confirmed (the first-contact gate in `../../always-on.md`).
- For match types, search terms or bids: the brain cannot see them; say so and
  point to the search platform.

## Required tools

- `get_project_context`, `list_project_views` - the lens and revenue setting.
- `get_filter_tree_markdown` - search channels, keyword lines and their ids.
- `get_dashboard_report` - the long-window reads (steps 4-5).
- `get_dashboard_comparison` - the fell-off read (step 6).
- The **code-execution tool** - dates, shares and sums, with inputs.

## Required configuration

Per `../../config-resolution.md`:

- `keyword_leak_window_days` (default 90, loud-marked) - the long window.
- `keyword_leak_offer_spend_share` (default 10%) - the briefing's offer line.
- **Your business:** `judging_rules` (extra events that count for named
  keyword groups), `standing_instructions` (obeyed, the ask-then-write rule in `../../always-on.md`).
- The verdict floor and test-eligibility spend line
  (`../../small-n-verdict-suppression.md`), the step cap (DF-STEP), and
  `handoff_offer_min_items` (default 8).
- The search-channel patterns, matched against the project's real names.

A still-default value is disclosed once, in plain words.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter `filter_ids`
(a campaign can be either). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

1. **Context and basis.** Confirmed account; `../../basis-selection.md` step 0
   (no read on a differing revenue setting without a yes). Load judging rules
   and standing instructions.
2. **Find the search lines.** The lowest rows under the search channels.
   Never infer match type, intent or brand status from a name (the no-semantics rule in `../../always-on.md`);
   a judging rule covers the lines the customer names or confirms (ask once if
   unclear).
3. **Dates.** The last `keyword_leak_window_days` complete days and its two
   halves (code tool).
4. **The long-window read.** `get_dashboard_report` on the money event over
   the window, scoped as above, plus one read per judging-rule measure, in one
   parallel batch. **A judging rule's measure is its stored setup (`../../settings.md`,
   The judging measure is a setup):** read with the setup's id as the view, no
   event passed, the setup named in the audit line; never the rule's event on
   the session's view. A rule stored as a bare event is read on it with its
   caveat beside every line it keeps off ("counts every form on the site; no Attribution setup counts only these
   forms yet").
5. **No results, under your rules.** Listed when spend is at or above the
   verdict floor with **zero** on the money event **and** on every judging-rule
   measure for it. A line a rule keeps off is not a leak: say which rule. Each line goes down the ladder first (`../../small-n-verdict-suppression.md`,
   Verdicts vs test-eligibility), a tagged line on its own measure (`../../small-n-verdict-suppression.md`, Line purposes come first). **The tracking
   hold by rule comes first (`../../small-n-verdict-suppression.md`):** a held keyword line is listed under **Held for tracking** with its
   spend, never as a no-results line.
5b. **Age and activity, on the halves read.** A no-results line
   is a **pause-test candidate only when it spent in the window's second half
   and in its first** (step 6's served spend). Two kinds go to their own
   sections, never tests:
   - **Already stopped:** first-half spend and \$0.00 in the second; listed as
     "already stopped, confirm it was intended", with its first-half spend [Rn].
   - **Too young to judge:** a **watch**, re-read at a full window. It reads
     as **two separate lines, never one**, each listing only its own keywords:
     **"First spend inside the last 45 days"** (spend only in the second half;
     the 45 is half the read, by the code tool), and **"Under a line you
     ramped"** (a line the customer ramped, in the briefing's status words,
     `../briefing/SKILL.md`, with the date of the move); a line whose spend
     moved without the customer's claim reads "Under a line whose spend moved on <dates>".
   The staging check (step 8) counts the pause-test candidates only.
6. **Fell off.** `get_dashboard_comparison`, second half (A) against first (B),
   same scope and event: served conversions from above zero in B to zero in A,
   or served profit flipped from gain to loss. Served changes only.
7. **Same keyword in more than one place.** Identical text (ignoring case and
   surrounding spaces) under more than one campaign or ad group, each place
   with its served spend. Never call them waste: match settings are invisible;
   it is a question for the search team.
8. **Prescribe.** Per `../../decision-framework.md`: a zero earns a **pause test, never a cut**.
   **Its window (the DTC brain's decision framework, DF-TEST):** 14 days plus
   the settling horizon, judged against the 14 days before the pause, the
   90-day read named as the trigger, all three in the test's Plan line (B2B:
   the sales cycle). Stage tests over the step cap (DF-STEP, share by the code
   tool on this report's one window and denominator, both named). **Never add
   this report's share to a share from another window**: say "these shares are on
   different windows and cannot be added"; a combined check re-reads on one
   window first; the recent-change check applies (`../briefing/SKILL.md`, step
   8). Fell-off lines are a review; same-text entries a question. No promise
   language.
8b. **Check the saved plan (the open-corrections rule in `../../always-on.md`).** A line a saved
   test or change calls zero that this read shows above zero (half an order's
   credit counts) opens a correction: one plain line under the list, offering
   the plan-file fix through the gate (exact new lines shown), carried by every
   later recap, board page, dashboard, hand-off list and check-in until the
   customer says yes or no. Tests with the same baseline, metric and start
   date are offered merged (`../../config-resolution/plan-ledger.md`, Tests that share a
   baseline). The plan comes through the state interface; in Claude chat with
   no state backend, from an attached plan file, the fix going into the
   updated plan offered as a file to keep (`../../state.md`).
9. **Long lists.** More than `handoff_offer_min_items` items: one statement
   offering the team hand-off list (`../handoff-list/SKILL.md`).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: spend, conversions, revenue and changes are
served and cited; dates, shares and sums are by the code tool with inputs
shown, labeled "calculated by code". Never re-derive a ratio or estimate what
a pause would save.

## Output format

Per `../../output-formatting.md`. **The briefing's order (`../../output-formatting/action-box.md`,
Action box):** the label, the warranty when it is the session's first
analysis, the reads, the lists, then the action box (never before the lists),
the standing lines, and "Next:" last:

```
> **Analysis: keyword leak report** (your search keywords, <window dates>)

<reads, each with its audit line and polling links>

### Keywords with no <orders | won deals> in <N> days, under your rules
<keyword - campaign - spend - what it got [Rn]; which rule applied>

### Already stopped: confirm it was intended
<keyword - campaign - spend in the first half, none in the second [Rn]>

### Too young to judge: watching
First spend inside the last <half> days:
<keyword - campaign - first spend date - when it is re-read>
Under a line you ramped:
<keyword - campaign - the line and the date you ramped it - when it is re-read>

### Keywords whose results fell off
<keyword - first half against second half, served [Rn]>

### The same keyword in more than one place
<keyword - each place and its spend [Rn] - the question for your search team>

### What you should do
<plan-bearing box: pause tests with Plan lines (spent in both halves only), reviews, questions>

Next: <one specific next step>.
```

## Closing

One specific next step: the first pause test's start date, the question for
the search team, or the hand-off list when the list is long.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer). The hand-off offer
above, when this close makes it, is its one pointer.

## Example trigger phrases

- "Which keywords are wasting money?"
