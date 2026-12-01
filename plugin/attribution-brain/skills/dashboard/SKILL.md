---
name: dashboard
description: One printable page to run the account from - headline boxes with six-month charts, a box per paid channel with each campaign's status, unpaid sources and what stands out, every figure sourced. Use it for "make me a dashboard," "give me an operator view," "one page with my channels," "a board I can print." Built in Claude chat. Do not use for a write-up to send upward, which the recap writes.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report mcp__plugin_attribution-brain_attribution__get_dashboard_comparison mcp__plugin_attribution-brain_attribution__get_cohort_report mcp__plugin_attribution-brain_attribution__get_first_time_purchasers_report
metadata:
  brain: "shared"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison, get_cohort_report, get_first_time_purchasers_report"
---

# Marketing Dashboard

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

A runnable shared skill, brain-agnostic by design. It is the
operator's page: where the account stands in the settled window, how the last
six months ran, and which channels and campaigns carry it, each campaign with
one status word. It shows figures and status words, never instructions: what
to do belongs to the briefing. **Two panels are not on it:** tracking health stays in the briefing and orientation, and the plan's dated items stay in the check-in and the recap; the page draws neither. **The one tracking line:** when the untraced share on the window read is above the alert line, What stands out opens with it (below), the page's one sentence about what comes first. The page is drawn by the renderer
(`../../visual-exports.md`), so no number is drawn by hand: the brain writes
the served figures, and the renderer's calculations are listed in the
page's appendix with their inputs.

## When to trigger

- "Make me a dashboard," "an operator view," "one page with my channels."
- "A board I can print," "show the account on one page."

Do NOT trigger:

- For the page that goes to the board or a client lead: that is the board
  page (`../recap/SKILL.md`, The board page).
- When the session has no confirmed account yet: orientation's arc runs
  first (the first-contact gate in `../../always-on.md`).

## Required tools

- `get_project_context` - the confirmed account and the project's timezone;
  the as-of date is the session's own, recorded by orientation at the
  session's first read, never re-taken at page time.
- `list_project_views` - the view's direction and revenue setting; a
  look-forward view for the cohort read, the widest backward view on the
  same revenue setting for the presence check and the first-time read.
- `get_dashboard_report` - the window read (every channel and campaign row),
  the prior window's Total row, one read per calendar month (Total row only)
  and the presence check.
- `get_dashboard_comparison` - the window against the prior window (served
  percent changes, prior-window orders per row) and the recent-change read.
- `get_cohort_report` - "earned back so far by spend month", on a
  look-forward view only (the look-forward rule for cohorts in `../../always-on.md`).
- `get_first_time_purchasers_report` - the cost to win a new customer,
  ecommerce only, on the session's view (forward or backward), by
  `new-vs-returning-split`'s rules.
- The **Write tool** for the data file, then the renderer (its one
  documented command, `../../visual-exports.md`). The renderer is
  the code-execution run for the page: it does the page's calculations and
  lists each in the appendix.

## Required configuration

Per `../../config-resolution.md` and `../../settings.md`: the session's basis
(the view and its revenue setting) and the settings in force, with where they
came from (the audit line's fixed field: from this Project, from the attached
file, from the task prompt, said in this chat, or generic). The page reads
the paid return target and any line targets, the review line, the verdict
minimum spend, the settling horizon (B2B: your sales cycle), the
spend-change flag line, the tracking alert line, the declared
summary channels and, ecommerce only, the goal and the ramp band.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no page or
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Pages and files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).
**Scope ids are mechanical (`../../output-formatting.md`).** A
read's filter_ids and filter_group_ids must each have appeared in a
get_filter_tree, views-list or report result earlier in this session; never
an id from an example, a golden or an earlier session. Never scope
to a virtual group (Unknown Source is one); the filter tree marks them. The
audit line of a scoped read names the result the id came from ("scope:
Paid Search 1234567, from the filter tree" is the form; the data file's
`scope` says "from the filter tree", "from the views list" or "from [Rn]",
and the renderer refuses one that names no source). **The month reads and
the prior window's Total read use the Total row only**, so they need no scope
that returns rows; when a scope keeps such a read short, it is the narrowest
non-virtual scope the tree offers for this project, chosen from the tree
(2026-10-22 and 2026-10-23: the month reads were refused on their first
scope and re-run, six wasted reads a session).

1. **Read the contract.** Read `../../visual-exports.md` once, its
   dashboard section above all: the data file, the windows, the status words.
2. **The windows.** One definition for every skill
   (`../../basis-selection.md`, The study window). From the as-of date: **one session, one as-of
   date**, the date orientation recorded when the session's first
   read ran (in the project's timezone), never today's date at the time the
   page is asked for. A chat that runs past midnight keeps its date, so the
   page and the briefing above it read the same windows (a page a day later
   in the same chat would otherwise read windows a day apart and disagree on a
   channel's figures). The page's "as of" is that record; a new session gets a new
   date. **The dates are the session's window mode's (`../../basis-selection.md`, Computed, not reasoned):** after a briefing the
   page reuses the window line it printed; with no briefing, the page runs
   the window mode once before its first read. The data file carries that line
   word for word (`meta.window_line`), the appendix prints it, and the renderer
   refuses a page whose window line differs from the one its own dates give.
   **Ecommerce:** the **settled window** is the 30 days ending the
   settling horizon before the as-of date (7 days generic), compared against
   the 30 days before it. **B2B:** the window is the briefing's,
   the **last full calendar quarter**, compared against the quarter before;
   when it ends inside your sales cycle (90 days generic) every headline
   figure carries "still maturing" on its date line and the appendix says
   why. B2B says "your sales cycle" wherever ecommerce says "settling
   horizon" (never "settling horizon 90 days" on a B2B page; and a page on
   another window than its briefing's matches none of its figures).
   For both, the **recent-change read** is the
   last 14 complete days against the 14 before (the briefing's read, not the
   two halves of the settled window); the **calendar-month charts** are the
   last six full months. The renderer checks each against the as-of date and
   refuses a mismatch. On ecommerce the page never says the newest days are
   still earning: the window is settled by design; on B2B the maturity label
   is the renderer's, from the dates.
3. **The reads: reuse, then run what is missing.** A read already in
   the session on the same view, dates and scope is reused, never repeated.
   **After a briefing (B2B too):** the window is the
   same, so the main read, the comparison, the recent-change read and the
   presence check are the briefing's, reused (`../../basis-selection.md`, The study window); the data file marks each
   reused read (`"reused": "briefing"`), the appendix says so, and the reply's
   audit line names them by the briefing's numbers ("reused from the briefing: R1, R2, R5, R6"); the page's own reads take
   the numbers left free, from R1 up, so its keys run with no gaps. When they cannot fill every number up to the highest
   reused one (a page read failed or was refused), the keys run from R1 in the page's own order, and the audit line
   names each reused read by both numbers ("R12, the briefing's R13"). The
   page never re-runs them on other dates and never overturns a briefing's
   verdict from a different window.
   The dashboard may run its own reads, each named in the appendix with its
   link, said openly in one line before they run ("this needs a few more
   reads: the six calendar months and the recent-change read").
   **Independent reads go out together.** The calendar-month
   totals, the prior window's Total read and the first-time read do not
   depend on each other (nor on the cohort read or the presence check): issue
   them in one batch of parallel calls, never one after another, so the wait
   is the longest single read, not the sum. The reply's audit line says
   "reads issued together: <n>". The read budget and the one-window rule are
   unchanged. The page's own reads:
   - the window read (every channel and campaign row) and the comparison
     against the prior window (its served percents; each row's prior-window
     orders);
   - the prior window's Total row (the old values on the change lines);
   - one dashboard read per calendar month, Total row only; **a month read
     scoped to keep it short** says so in plain words, "scoped
     to one small line to keep the read short" (the Total row stays every
     channel), and never names that line in its caption: the line has
     nothing to do with the month's figure, and its name stays in the read's
     audit code only;
   - the recent-change read (paid channels, spend per campaign);
   - the cohort read for "earned back", on a look-forward view only; on a
     backward-only account it is refused as the cohort rule says, and the
     line is not drawn. **A filtered forward view serves it (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the cohort
     read):** a forward view narrowed only by its event or an event property
     filter is used, never refused for the filter, and the data file's
     `earned_back.view` names it so the caption does, in one sentence: "From the <setup> spend-forward numbers; the cohort read uses its
     revenue setting only."; one narrowed by its
     revenue group is asked first and drawn only on the yes. The briefing's
     payback read in the same session follows the same statement, so the two
     never disagree (2026-10-26: the briefing read payback on a page-filtered
     form view while the page refused to draw earned-back on it). The chart draws the six full months only; when the
     read's dates run into the current month, the reply says "October is N
     days old and is counted but not compared" (`cohort-payback-review`, A
     partial current month);
   - the **presence check** for "zero": the widest backward view on the same
     revenue setting, the window read's dates, when the session lacks it;
     with no backward view on that revenue setting there is none, and the
     data says so;
   - ecommerce only: the first-time purchasers read, **run by the page
     itself when the session has none**, on the session's view; the
     tile says "not read yet" only when that read failed or was refused, with
     the reason in the data file's `first_time_note` (the renderer refuses a
     page without one or the other). It runs only under
     `new-vs-returning-split`'s rules (read its SKILL.md: the attribution
     type it ran with, the first-time credit floor). **On the session's view,
     forward or backward:** the report runs with the view's attribution type. The data
     file records the type the report says it ran with (`direction`, from
     the "Attribution Type" line under its title) and where it came from
     (`type_source`: report, or views list when the line was absent), and a
     forward read its last day (`end`). The appendix entry names the view and
     the basis: backward, the lookback from the header; forward, the type,
     never a lookback, that recent first-time purchases are undercounted so
     the cost reads high, and the provisional mark ("not final yet, still
     coming in", also on the tile's line) when the read ends inside the
     settling horizon; the tile shows "not read yet" only when the read did
     not run (or a channel fell under the credit floor). B2B pages have no
     such tile.
   **Each read's links are its own.** A read's `url` and `url2`
   are the links its own call returned, in order; never a link copied from
   another read. Two reads may still carry the same link: a scoped read
   returns the link of the unscoped report with the same parameters (vendor-confirmed), so the window read and the comparison's A side, or a
   scoped prior-window read and the comparison's B side, can match. The
   appendix says so on a scoped read's link ("opens the full report; this
   read was scoped").
   **The lines under each paid campaign.** The tracking hold is tested on the served lines one level
   under each paid campaign (its keywords or ad groups), so the window read
   carries them for every paid campaign at the verdict minimum spend with
   orders, and the data file lists them (`lines`, `[]` when the read shows
   none); the renderer refuses a data file without them, because without
   them the hold can't be tested and the next rule, settling, wins (a held
   campaign then reads as "settling"). The lines feed only the hold; they are not drawn.
4. **Build the data file (schema 2).** Every figure goes in as the served
   number, exactly as served; nothing is worked out by hand. The channel rows
   are the window read's top-level rows, every one (the renderer splits paid
   from unpaid by spend, the **same channel-sum basis** as the recap's: the
   top-level rows with spend above zero, never a row because of its name).
   Summary channels found by orientation step 4's fixed test, or declared in
   the settings, are listed with the test that found them and left out of
   both groups. A percent the comparison serves goes in as served; any other
   change is the renderer's calculation from the two Total rows.
   - **The status words** are the renderer's, by rule (README, The status
     words): held, tracking hold, stopped, zero, settling, losing, growing /
     orders falling (goal growth), above target, below target, too small, the
     first match winning, and nothing else (zero comes before settling: a spend move cannot
     change a zero on the window, the prior window and the presence check;
     ramping takes settling's place for a move the customer
     claimed under the growth goal in a peak period, from the row's `ramp`,
     `../briefing/references/growth-goal.md`, Ramping). **The tracking hold wins whenever
     its shape exists**, a spend move or a loss included; only held comes
     before it.
   - **Stopped, the growth words, too small, held, and What stands out**: see Status words and What stands out, below.
   - **Held for tracking (`../../small-n-verdict-suppression.md`).**
     A line the reads hold for tracking, by the ladder there, is labeled
     "tracking hold" wherever the page labels a line (its status word, its
     item under What stands out).
   - **The goal leads the headline boxes (ecommerce,
     `../../settings.md`).** The goal in force (`settings.values.primary_goal`) sets
     the boxes' order: efficiency puts ROAS first; growth puts revenue then
     orders (the months carry each month's served orders for its chart);
     new customers puts the cost to win a new customer then the first-time
     share of revenue, both from the first-time read ("not read yet" without
     it); repeat profit puts repeat revenue first, from the first-time read
     (its served repeat revenue); blended, the generic value, keeps the default
     order (revenue, profit, ROAS, ad spend). The rest follow in that order,
     and what the four boxes don't take moves to the second row. The
     renderer orders them; the brain only names the goal.
   - **Return against target (`../../settings.md`).** The served
     ROAS is compared with the line's own target when one is set, else the
     paid return target; the served return is compared, never re-derived
     (the served-ratio rule in `../../always-on.md`). **The pairing rule (`../../settings.md`,
     section 1b):** the dashed line on the ROAS-by-month chart and the ROAS
     box is the **blended floor** of each month's period, against
     all-channel ROAS, and is not drawn when no blended floor is set; the paid
     floor in force is compared with the return on paid alone in the paid
     channels note, "(yours)" or "(generic)"; a line reads against its own
     target, else its period's, else the paid floor. Write the objective block
     into the data file's settings (`../../visual-exports.md`). A page
     once drew the paid 2x floor against all-channel ROAS: never again. A generic target is never drawn as the customer's.
   - **Tests and problems, swept (the open-corrections rule in `../../always-on.md`).** The page
     carries no plan, so it makes no claim about a saved test; its status
     words come from this session's latest reads. When a read this session
     contradicts something said earlier, that correction is said in chat
     with the page, never on it.
5. Read `../dashboard/references/folder-route.md` (5. In a folder) when the page is built in a folder (in Claude chat and for a scheduled run's prompt it takes step 6; a local surface builds none).
6. **In Claude chat: built and delivered on the request.** Chat
   has no folder to write into, so the yes gate has nothing to guard: no preview, no "say yes". In the same turn, write the
   data file in the sandbox's working folder (sandbox scratch), test it with
   the check mode, and finalize straight into the sandbox's output folder with
   `--outdir` (`../../visual-exports.md`, In Claude chat), so the page
   arrives as files from the chat, with one line naming them by their file
   names only, no folder path (name the files and stop). **Two files:** the page (`.html`) and its markdown twin (`.md`). The data
   file is working scratch: with `--outdir` the renderer hands over no `.json`,
   and the reply never names one.
   **The file names (`../../state.md`, File names).** The finalize
   name is the rule's, kind `dashboard` (`acme-dashboard-2026-10-08a`). The
   renderer refuses any other name with `--outdir`, and refuses a name already
   in the output folder, naming the next letter, unless `--replace` says it is
   a draft this reply corrects. **The reply names every file the renderer
   handed over**, read from its "wrote ..." and "printed ..." lines, so a PDF
   it printed is never left unnamed.
   Read `../dashboard/references/pdf.md` (As a PDF) when the customer or a scheduled run's prompt asks for the page as a PDF, in Claude chat, Cowork or a folder (a local surface builds none).
7. Read `../dashboard/references/plan-mention.md` (7. The plan is not on this page) when the reply with the page mentions the plan, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.

## Status words and What stands out (17.5)

- **Stopped.** A paid campaign row with spend in the earlier
  14-day period and \$0.00 in the later one reads "stopped", never
  "settling"; What
  stands out lists them once ("2 campaigns stopped in the last 14 days:
  ..."), and they are not counted as settling.
- Read `../dashboard/references/growth-words.md` (The goal reaches the status words) when the goal in force is growth, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- **Too small.** A paid campaign row whose spend is under the
  verdict minimum (the setting; \$25 generic) is "too small", never above
  target, below target or losing, so the page never calls a line the
  briefing in the same session called too small to call. Tracking hold
  and zero keep their own floor at the same minimum.
- Read `../dashboard/references/held.md` (Held) when the session's briefing held a line until the customer says what it is for, or the leads-or-awareness setting lists lines, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- Read `../dashboard/references/untraced-first.md` (Untraced first) when the untraced share on the window read is above the tracking alert line, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- Read `../dashboard/references/briefing-held.md` (Every line the briefing held) when the session's briefing held a line or a channel for tracking on the customer's word, on a page built in Claude chat, Cowork, a folder or for a scheduled run's prompt.
- **What stands out, grouped and capped.** Tracking holds that
  share a channel and the same no-spend sibling are one item ("Tracking
  hold: 7 campaigns under Paid Social", the spend range, the sibling that
  holds their orders), as the briefing groups them; at most eight items,
  the rest one line, "N more in the channel boxes". They describe a
  line; they never tell the customer what to do.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`. Every figure on the page is served, or a
calculation the renderer makes and lists in the appendix with its inputs and
method, labeled the brain's calculation; server ratios are read as served,
never re-derived (the served-ratio rule in `../../always-on.md`). The rounded labels above the monthly bars
(\$114.4k) are the page's display form, each bar's title carrying the full
figure. Never type a number into the data file's text.

## Output format

Per `../../output-formatting.md` and `../../visual-exports.md`. The chat label is
"Analysis: marketing dashboard", naming the reads it ran ("Analysis:
marketing dashboard (from this session's reads and eight new reads)"). The
page carries the full warranty in its footer (a page that leaves the session,
the warranty in `../../always-on.md`). Plain words on the page; no source marks: the appendix,
"Where every figure comes from", is the only place reads, calculations and
links appear (a comparison's second report is a second "open part 2" link
under its entry, never a raw link in the settings line). No instructions on
the page; no guesses. The one exception, on screen only: the footer's "To
save as PDF: open this page in a browser and print.", hidden in print. The
audit line names the PDF tool: "pdf: <the tool> | none" (from the probe).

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

- "Make me a dashboard."
- "Give me an operator view of the account."
- "One page with my channels."
- "A board I can print."

<!-- TODO: once a Day, Week or Month aggregation on the dashboard report is available in the Attribution MCP, read the six calendar months in one read instead of six, and update the read list and the appendix to match. -->
<!-- TODO: once a before value and a percent change for every total in the comparison Summary are available in the Attribution MCP, take the old values from it, skip the prior window's Total read, and show its new, new (-) and dash forms as served. -->
