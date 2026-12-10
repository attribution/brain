---
name: dashboard
description: One page to run the account from - headline boxes with six-month charts, a box per paid channel with each campaign's status, unpaid sources and what stands out, every figure sourced. Use it for "make me a dashboard," "give me an operator view," "one page with my channels," "a board I can print." Do not use for a write-up to send upward, which the recap writes.
metadata:
  brain: "shared"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison, get_cohort_report, get_first_time_purchasers_report"
---

# Marketing Dashboard

# Marketing Dashboard

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

The operator's page: the account in the settled window, the last six months,
and each channel and campaign with one status word. Figures and status
words, never instructions; no tracking-health or plan panel. The renderer
(`../../visual-exports.md`) draws it from served figures and lists its own
calculations in the appendix.

## When to trigger

- "An operator view," "one page with my channels," "a board I can print."

Do NOT trigger:

- For the page that goes to the board or a client lead: that is the board
  page (`../recap/SKILL.md`, The board page).
- When the session has no confirmed account yet: orientation's arc runs
  first (the first-contact gate in `../../always-on.md`).

## Required tools

- `get_project_context` - the confirmed account and the project's timezone.
- `list_project_views` - each view's direction and revenue setting.
- `get_dashboard_report` and `get_dashboard_comparison` - the reads in step 3.
- `get_cohort_report` - "earned back so far by spend month", look-forward
  view only (the look-forward rule for cohorts in `../../always-on.md`).
- `get_first_time_purchasers_report` - ecommerce only.
- The renderer's page tool, `render_brain_page`
  (`../../visual-exports.md`, How the brain runs it): the page data goes in
  the call; no file is written. **Before the page's reads, look at the
  session's tool list:** when it does not offer `render_brain_page`, give the
  missing-tool line (`../../visual-exports.md`) and run no read.

## Required configuration

Per `../../config-resolution.md` and `../../settings.md`: the session's basis
and the settings in force (targets, verdict minimum, settling horizon or
sales cycle, flag and alert lines, summary channels; ecommerce: goal, ramp
band), each with its source in the audit line's fixed field.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter
`filter_ids`. A retry after a refused scope goes in the audit line only
(`../../output-formatting/corrections.md`, Scoped reads).
**Scope ids are mechanical (`../../output-formatting.md`).** Each id must
have appeared in a get_filter_tree, views-list or report result earlier in
this session; never a virtual group (Unknown Source is one). The audit line
names the source ("scope: <filter name> <filter id>, from the filter tree";
the data file's `scope` says "from the filter tree", "from the views list"
or "from [Rn]"). **The month reads and the prior window's Total read use the
Total row only**; a scope that keeps one short is the narrowest non-virtual
scope the tree offers.

1. **Read the contract.** Read `../../visual-exports.md` once, its
   dashboard section above all: the data file, the windows, the status words.
2. **The windows.** (`../../basis-selection.md`, The study window.) **One
   session, one as-of date**: the one orientation recorded at the session's
   first read, never today's date at page time. **The dates are the
   session's window mode's (`../../basis-selection.md`, Computed, not
   reasoned):** after a briefing, reuse its window line; else run the window
   mode once before the first read. The data file carries the line word for
   word (`meta.window_line`) and the appendix prints it. **Ecommerce:** the
   **settled window**, the 30 days ending the settling horizon before the
   as-of date (7 days generic), against the 30 days before. **B2B:** the
   **last full calendar quarter** against the one before; when it ends
   inside your sales cycle (90 days generic) every headline figure carries
   "still maturing" and the appendix says why; B2B says "your sales cycle",
   never "settling horizon". For both, the **recent-change read** is the
   last 14 complete days against the 14 before, and the **calendar-month
   charts** the last six full months.
3. **The reads: reuse, then run what is missing.** A read already in the
   session on the same view, dates and scope is reused. **After a briefing
   (B2B too):** the main read, comparison, recent-change read and presence
   check are the briefing's, marked `"reused": "briefing"`, and the audit
   line names them by the briefing's numbers ("reused from the briefing: R1, R2, R5, R6"); the page's own reads take
   the numbers left free. When they cannot fill every number up to the highest
   reused one (a page read failed or was refused), the keys run from R1 in the page's own order, and the audit line
   names each reused read by both numbers ("R12, the briefing's R13"). Never
   re-run them on other dates or overturn a briefing's verdict. New reads are
   said in one line first ("this needs a few more reads: the six calendar
   months and the recent-change read"). **Independent reads go out
   together:** the month totals, the prior window's Total read and the
   first-time read in one parallel batch; the audit line says "reads issued
   together: <n>". The page's own reads:
   - the window read (every row), its comparison, and the prior window's
     Total row;
   - one read per calendar month, Total row only; **a month read scoped to
     keep it short** says "scoped to one small line to keep the read short"
     and names that line only in its audit code;
   - the recent-change read (paid channels, spend per campaign);
   - the cohort read for "earned back", look-forward view only (refused on a
     backward-only account, and the line is not drawn). **A filtered forward view serves it (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the cohort
     read):** one narrowed only by event or event property is used, and
     `earned_back.view` names it so the caption says: "From the <setup> spend-forward numbers; the cohort read uses its
     revenue setting only."; one narrowed by revenue group is asked first,
     drawn only on the yes. Six full months only; a read into the current
     month gets "October is N days old and is counted but not compared"
     (`cohort-payback-review`, A partial current month);
   - the **presence check** for "zero": the widest backward view on the same
     revenue setting, the window's dates; with none, the data says so;
   - ecommerce only: the first-time purchasers read, **run by the page
     itself when the session has none**, on the session's view, under
     `new-vs-returning-split`'s rules (read its SKILL.md). The tile says "not
     read yet" only when it failed, was refused or a channel fell under the
     credit floor, the reason in `first_time_note`. Record `direction` (the
     report's "Attribution Type" line), `type_source` (report or views list)
     and, forward, `end`. The appendix names view and basis (backward: the
     lookback; forward: the type, and that recent first-time purchases are
     undercounted so the cost reads high), with "not final yet, still coming
     in" on a read ending inside the settling horizon. No tile on B2B.
   **Each read's links are its own** (`url`, `url2`); a scoped read's says
   "opens the full report; this read was scoped".
   **The lines under each paid campaign.** The window read carries the lines
   one level under every paid campaign at the verdict minimum with orders,
   listed in `lines` (`[]` when none): they test the tracking hold and are
   not drawn.
4. **Build the data file (schema 2).** Every figure exactly as served. The
   channel rows are the window read's top-level rows, every one (paid is
   spend above zero, the **same channel-sum basis** as the recap's). Summary
   channels (orientation step 4's test, or declared) are listed with their
   test and left out of both groups. A served percent goes in as served; any
   other change is the renderer's.
   - **The status words** are the renderer's (README, The status words):
     held, tracking hold, stopped, zero, settling, losing, growing / orders
     falling (goal growth), above target, below target, too small, first
     match winning, nothing else; ramping takes settling's place for a move
     claimed under the growth goal in a peak period (the row's `ramp`,
     `../briefing/references/growth-goal.md`, Ramping). **The tracking hold
     wins whenever its shape exists**; only held comes before it.
   - **Stopped, the growth words, too small, held, and What stands out**: see Status words and What stands out, below.
   - **Held for tracking (`../../small-n-verdict-suppression.md`).** A line
     held by the ladder there is labeled "tracking hold" wherever lines are
     labeled.
   - **The goal leads the headline boxes (ecommerce, `../../settings.md`).**
     Name the goal in force (`settings.values.primary_goal`); the renderer
     orders the boxes (efficiency: ROAS first; growth: revenue then orders;
     new customers: cost to win a new customer then first-time share;
     repeat profit: repeat revenue; blended: revenue, profit, ROAS, ad spend).
   - **Return against target (`../../settings.md`).** Served ROAS against the
     line's own target, else the paid return target, never re-derived.
     **The pairing rule (`../../settings.md`, section 1b):** the dashed line
     on the ROAS chart and box is each month's **blended floor** against
     all-channel ROAS (none drawn without one); the paid floor is compared
     with paid-only return in the paid channels note, "(yours)" or
     "(generic)". Write the objective block into the data file's settings.
     A generic target is never drawn as the customer's.
   - **Tests and problems, swept (the open-corrections rule in `../../always-on.md`).**
     No plan, no claim about a saved test; status words from this session's
     latest reads; corrections are said in chat, never on the page.
5. **Built and shown on the request, on every surface.** A renderer call,
   no file, so no preview and no "say yes". In the same turn, build the page data and draw
   it with `render_brain_page` (`../../visual-exports.md`, A page). The reply
   follows the first line of the tool's result (step 3 there): when shown,
   one line saying what it is and its period; when not, that step's line.
   **Read on screen** (`../../visual-exports.md`, A page is read on screen).
   The page data is never handed over or named; no draft files, scratch
   folders, helper scripts or temp directories anywhere; the drawing is
   shown **verbatim, never retyped**.
   **The page's name (`../../state.md`, File names).** Kind `dashboard`, the
   call's `name`; a page drawn again takes the next letter.
   Read `../dashboard/references/pdf.md` (As a file or a PDF) when the customer or a scheduled run's prompt asks for the page as a file, to print or as a PDF.
6. Read `../dashboard/references/plan-mention.md` (6. The plan is not on this page) when the reply with the page mentions the plan.

## Status words and What stands out (17.5)

- **Stopped.** A paid campaign with spend in the earlier 14 days and \$0.00
  in the later reads "stopped", never "settling"; What stands out lists them
  once ("2 campaigns stopped in the last 14 days: ...").
- Read `../dashboard/references/growth-words.md` (The goal reaches the status words) when the goal in force is growth, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- **Too small.** A paid campaign under the verdict minimum (\$25 generic) is
  "too small", never above target, below target or losing; tracking hold
  and zero use the same floor.
- Read `../dashboard/references/held.md` (Held) when the session's briefing held a line until the customer says what it is for, or the leads-or-awareness setting lists lines, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- Read `../dashboard/references/untraced-first.md` (Untraced first) when the untraced share on the window read is above the tracking alert line, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- Read `../dashboard/references/briefing-held.md` (Every line the briefing held) when the session's briefing held a line or a channel for tracking on the customer's word, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- **What stands out, grouped and capped.** Tracking holds sharing a channel
  and no-spend sibling are one item ("Tracking hold: 7 campaigns under Paid
  Social", the spend range, the sibling); at most eight items, then "N more
  in the channel boxes". They never tell the customer what to do.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn before it appears; with no code tool, "not
calculated". Never print a figure and retract it.

Per `../../no-math-discipline.md`: every figure is served, or a renderer
calculation listed in the appendix with inputs and method, labeled
"calculated by Attribution"; server ratios are read as served (the
served-ratio rule in `../../always-on.md`). Rounded bar labels (\$114.4k) are
display forms. Never type a number into the data file's text.

## Output format

Per `../../output-formatting.md` and `../../visual-exports.md`. Chat label:
"Analysis: marketing dashboard (from this session's reads and eight new
reads)". The footer carries the full warranty (`../../always-on.md`). Plain
words; reads, calculations and links appear only in the appendix, "Where
every figure comes from" (a comparison's second report is an "open part 2"
link). No instructions, no guesses. On screen only: the footer's "To save as
PDF: open this page in a browser and print.", hidden in print.

## Closing

One next step keyed to the page, said in chat: "Next: Prospecting - Broad is
losing on the page; ask me for a profit leak review of it." **Tracking first
(the register rule in `../../always-on.md`):** when the page's untraced share is above the
alert line, "Next:" begins with the tracking prescription, the pointer after
it: "Next: fixing tracking comes first: have whoever owns your CRM forms make
every new lead and deal carry the channel it came from. Then Search -
Competitors reads zero on the page; for a keyword-by-keyword check of your
search spend, ask me for the keyword leak report."

## Example trigger phrases

- "Make me a dashboard." / "Give me an operator view of the account."
