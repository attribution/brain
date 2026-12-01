---
name: keyword-leak-report
description: A keyword-by-keyword check of search spend over a long window - keywords with no orders or won deals, keywords whose results fell off, and the same keyword entered in more than one place. Use it for "keyword leak report," "which keywords are wasting money," "stale keywords," "keywords with no sales," "which keywords stopped working," "duplicate keywords," "check my search keywords." Do not use for money-losing campaigns or ad sets, which profit-leak-finder finds.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_filter_tree_markdown mcp__plugin_attribution-brain_attribution__get_dashboard_report mcp__plugin_attribution-brain_attribution__get_dashboard_comparison
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_filter_tree_markdown, get_dashboard_report, get_dashboard_comparison"
---

# Keyword Leak Report

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

A runnable shared skill, brain-agnostic by design. It answers "which of my search keywords are leaking money?"
over a window long enough for a keyword to prove itself: keywords that spent
and produced nothing under the customer's own rules, keywords that used to
produce and stopped, and the same keyword entered in more than one place. It
works for both brains: the money measure is orders (DTC) or won deals (B2B),
and the customer's judging rules can add more (a team that judges corporate
keywords on leads too). The briefing offers it in one line when search spend
is material (`../briefing/references/keyword-leak-offer.md`, step 13).

## When to trigger

- "Keyword leak report," "which keywords are wasting money," "stale
  keywords," "keywords with no sales," "which keywords stopped working,"
  "duplicate keywords," "check my search keywords."
- The briefing's keyword offer, when the customer takes it.

Do NOT trigger:

- For campaign- or channel-level leaks across all channels: that is
  `profit-leak-finder` (DTC) or the briefing's verdicts.
- Before the account is confirmed (the first-contact gate in `../../always-on.md`).
- For match types, search terms or bids: the brain cannot see them; say so and
  point to the search platform.

## Required tools

- `get_project_context`, `list_project_views` - the lens and its revenue
  setting (`../../basis-selection.md`, step 0: the customer's basis first).
- `get_filter_tree_markdown` - the search channels and their keyword lines,
  and the ids to scope the reads to them; also the keyword text the duplicate
  check compares.
- `get_dashboard_report` - the long-window read on the money event, scoped to
  the search channels; once more per extra measure a judging rule names, on
  that rule's stored setup.
- `get_dashboard_comparison` - the fell-off read: the second half of the
  window against the first half, scoped the same way.
- The **code-execution tool** - window dates, the spend share for the
  briefing offer, and any sum or share shown, with inputs.

## Required configuration

Per `../../config-resolution.md`:

- `keyword_leak_window_days` (default 90, loud-marked) - the long window.
- `keyword_leak_offer_spend_share` (default 10%) - the briefing's offer line.
- **Your business:** `judging_rules` (extra events that count for named
  keyword groups), `standing_instructions` (obeyed, the ask-then-write rule in `../../always-on.md`).
- The brain's verdict floor and test-eligibility spend line
  (`../../small-n-verdict-suppression.md`), the step cap (DF-STEP), and
  `handoff_offer_min_items` (default 8).
- The category vocabulary that names search channels (the brain config's
  patterns, matched against the project's real names).

A still-default value is disclosed once, in plain words.

## Protocol

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

1. **Context and basis.** Confirmed account; `../../basis-selection.md` step 0
   (a customer-named basis is primary; no read on a differing revenue setting
   without a yes). Saved judging rules and standing instructions loaded.
2. **Find the search lines.** From the channel list, the channels whose names
   match the search patterns, and beneath them the lowest rows (the keyword
   lines). Never infer a line's match type, intent or brand status from its
   name (the no-semantics rule in `../../always-on.md`); a judging rule the customer wrote ("corporate
   keywords") is applied to the lines the customer names or confirms, and the
   brain asks once when it can't tell which lines a rule covers.
3. **Dates.** The window is the last `keyword_leak_window_days` complete days
   (code tool); its two halves for step 6.
4. **The long-window read.** `get_dashboard_report` on the money event over
   the window, `filter_group_ids` scoped to the search channels (a channel or
   campaign row is a filter group; a keyword or ad-group row is a filter:
   `../../output-formatting/corrections.md`, Scoped reads; a retry stays in the audit line). For each
   judging rule that names another measure, the same read on that rule's
   stored setup.
   Independent reads go out in one parallel batch.
   **A judging rule's measure is its stored setup (`../../settings.md`,
   The judging measure is a setup):** that read is made with the setup's id
   as the view and no event passed, scoped the same way, and its audit line
   names the setup exactly; never the rule's event on the session's view,
   which counts that event everywhere on the site (2026-10-26: keywords with
   no corporate forms on the filtered setup read 3 and 4 forms on the
   unfiltered event and were kept off by the form rule). A rule stored as a
   bare event is read on it with its caveat beside every line it keeps off
   ("counts every form on the site; no Attribution setup counts only these
   forms yet").
5. **No results, under your rules.** A keyword line is listed when its spend
   is at or above the verdict floor and it has **zero** on the money event
   **and** zero on every measure a judging rule adds for it, each counted on
   its stored setup. A line with leads
   but no orders, under a rule that counts leads, is not a leak: say which
   rule kept it off. Each such line goes down the ladder first (`../../small-n-verdict-suppression.md`,
   Verdicts vs test-eligibility), a tagged line on its own measure (`../../small-n-verdict-suppression.md`, Line purposes come first). **The tracking
   hold by rule comes first (`../../small-n-verdict-suppression.md`):** a held keyword line is listed under **Held for tracking** with its
   spend, never as a no-results line.
5b. **Age and activity, on the halves read.** A no-results line
   is a **pause-test candidate only when it spent in the window's second half
   and in its first** (step 6's comparison: its served spend in A and in B; no
   other read). Two kinds come off the test list into their own sections:
   - **Already stopped:** spend in the first half and \$0.00 in the second.
     Nothing is running to pause, so it is listed as "already stopped,
     confirm it was intended", with its first-half spend [Rn]; never a test.
   - **Too young to judge:** a **watch**, re-read when it has a full
     window, never a test (our rule: young results are watched, not judged).
     It reads as **two separate lines, never one**, each listing
     only its own keywords: **"First spend inside the last 45 days"** (no
     spend in the first half and spend in the second; the 45 is half the
     read, by the code tool, so a 60-day read says 30), and **"Under a line
     you ramped"** (its campaign or ad group is one the customer ramped,
     ramping in the briefing's status words, `../briefing/SKILL.md`, named with
     the line and the date of the move). A keyword under a line whose spend
     moved without the customer's claim ("settling") sits on the second line
     as "Under a line whose spend moved on <dates>".
   The staging check (step 8) counts the pause-test candidates only.
6. **Fell off.** `get_dashboard_comparison`, the window's second half (A)
   against its first half (B), same scope and event. A line fell off when the
   served conversions went from above zero in B to zero in A, or its served
   profit flipped from gain to loss. Served changes only; nothing recomputed.
7. **Same keyword in more than one place.** From the channel list, keyword
   lines whose text is identical (ignoring case and surrounding spaces) under
   more than one campaign or ad group. Report the places and each one's served
   spend. Whether they compete depends on match settings the brain cannot
   see: never call them duplicates that waste money; the next step is a
   question for the search team.
8. **Prescribe.** Per `../../decision-framework.md`: a zero over the window
   earns a **pause test, never a cut** (the ladder). **Its window (the DTC brain's decision framework, DF-TEST):** 14 days plus the
   settling horizon, judged against the 14 days before the pause, the 90-day
   read named as the trigger, all three printed in the test's Plan line (B2B:
   the sales cycle); stage tests over the step
   cap (DF-STEP, share by the code tool, on this report's one window and one
   denominator, both named). **Never add this report's share to a share from
   another window** (a briefing's 30 days, say): say "these shares are on
   different windows and cannot be added"; a combined check
   across this report and the briefing re-reads the lines on one window first
   and computes once; the recent-change check applies
   (`../briefing/SKILL.md`, step 8). Fell-off lines are a review; same-text entries
   are a question. No promise language.
8b. **Check the saved plan (the open-corrections rule in `../../always-on.md`).** For
   every line this report covers that a saved test or change names, compare
   the entry's reason ("no orders and no form submissions in every read")
   with this read. A line the entry calls zero that this read shows above zero
   (half an order's credit counts) opens a correction: say so in one plain
   line under the list and offer the plan-file fix through the gate (the exact
   new lines shown). It stays open, and every later recap, board page,
   dashboard, hand-off list and check-in carries it, until the customer says
   yes or no. Two saved tests with the same baseline, metric and start date
   are offered merged (`../../config-resolution/plan-ledger.md`, Tests that share a
   baseline). The saved plan comes through the state interface; in Claude
   chat with no state backend, from a plan file the customer attached, and
   the fix goes into the updated plan offered as a file to keep (`../../state.md`).
9. **Long lists.** More than `handoff_offer_min_items` items: one statement
   offering the team hand-off list (`../handoff-list/SKILL.md`).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`. Spend, conversions, revenue and their
changes are served, cited to their read. The window dates, any share (the
offer line, the step-size check) and any sum are computed by the code tool with
inputs shown, labeled the brain's calculation. Never re-derive a ratio; never estimate
what a pause would save.

## Output format

Per `../../output-formatting.md` (surface and audit layers, plan-bearing box,
translation layer). **The briefing's order (`../../output-formatting/action-box.md`,
Action box):** the label, the warranty when it is the session's first
analysis, the reads, the three lists (the data and what each shows), then
what to do (the action box), the standing lines, and "Next:" last. The box
never comes before the lists it rests on:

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

One specific next step: the first pause test's start date, or the question to
take to the search team, or the hand-off list when the list is long.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer). The hand-off offer
above, when this close makes it, is its one pointer.

## Example trigger phrases

- "Run the keyword leak report."
- "Which keywords are wasting money?"
- "Show me stale keywords from the last 90 days."
- "Are any of my keywords duplicated?"
