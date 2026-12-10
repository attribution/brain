---
name: new-vs-returning-split
description: New versus returning customers, channel by channel - whether the marketing wins new customers or recaptures existing ones, with first-time revenue, new-customer CAC and first-time ROAS. Use it for "are we acquiring new customers or just recapturing existing ones," "new vs returning," "first-time buyers by channel," "what's my new-customer CAC," "how much revenue is from repeat customers," "which channels bring in new customers." Do not use for cohort payback over time, which cohort-payback-review reads.
metadata:
  brain: "dtc-ecommerce"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_filter_tree, get_first_time_purchasers_report"
---

# New vs Returning Customers

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

Answers "are we acquiring new customers or recapturing existing ones": the one shipped
new-vs-returning analysis, and the only basis the customer-segment gate
allows (the customer-segment gate in `../../always-on.md`). It runs `get_first_time_purchasers_report` and
reads, per channel and in total, first-time and repeat revenue and
conversions, CAC (New), First-Time ROAS and first-time share, exactly as
served.

Three facts govern everything it reports:

- **The report decides who is new, not an event.** A first-time purchaser is
  a visitor whose first event carrying revenue in the view's revenue setting
  falls in the window; several different events can qualify. The view's
  conversion event does **not** filter this report (all revenue events in
  the revenue setting count), so the answer never depends on which events
  the project tracks, and no new-customer-like event stands in for it.
- **It runs with the view's attribution type, and says which.**
  It runs with the saved view's attribution type. The line under
  the report title, "Attribution Type: Forward" or "Backward", is the
  reporting backend's echo of the run, so it is **read on every call** and
  recorded in the audit line; no rule about which views are safe. It is
  matched loosely: an "Attribution
  Type:" field in the lines under the title, wherever it sits in them (the
  served settings line reads "Attribution Model: Linear | Attribution Type:
  Backward | Lookback Window: 30 days", so the field is not always at the
  start of a line). When the output has no such
  line, the view's direction from the views list stands in, and the audit
  line says so ("type from the views list: no Attribution Type line in the
  output").
- **Backward** behaves as before: each purchase is credited to the touches in
  the lookback before it, named from the header.
- **Forward reads like a cohort.** Each period holds what that period's
  visits went on to produce, so recent periods keep growing as customers buy
  later: their first-time purchases are undercounted, CAC (New) reads high,
  and the new-versus-returning split is not settled. Periods are compared
  only at equal age. A forward run never names a lookback (the no-semantics rule in `../../always-on.md`: on a forward view the stored lookback is inert), and forward accrual
  has no cap, so older periods can still grow; none is called settled.
- **Its ratios rest on fractional credit.** CAC (New) and First-Time ROAS are
  server-computed off fractional conversion credit, so a sliver of credit
  makes an absurd cost per new customer. Below the first-time credit floor a
  channel's two ratios are not read (`first_time_credit_floor`, below).

## When to trigger

- New vs returning, first-time vs repeat, new-customer acquisition or
  new-customer CAC, repeat-customer revenue, "which channels bring in new
  customers".

Do NOT trigger:

- For long-term value of new customers ("what are they worth over a year")
  on its own: that is revenue accumulating by acquisition cohort,
  `cohort-payback-review` (cohorts are by first visit, not first purchase;
  say so when pointing there).
- In the B2B brain: no B2B skill performs the split (the customer-segment gate in `../../always-on.md`).

## Required tools

- `list_project_views` - the bound view's attribution type, revenue setting
  and event property filter (`property_key`).
- `get_first_time_purchasers_report` - async; open with its `started report
  polling:` link(s), passed through as "Open this read in Attribution" links
  (the report-link rule in `../../always-on.md`). Options it may pass: the date range,
  `aggregate_by_period`, `attribution_model` (only when the
  customer named one), and `filter_ids` / `filter_group_ids` scoping. It
  accepts no conversion event and has no paid-only option: a question about
  paid channels is answered from its channel rows (step 4).
- `get_filter_tree` - the scope ids for channels the customer named (step 4).
- May consult `get_project_context` if project context isn't already visible.
- Deliberately does **NOT** call `get_dashboard_report` for the split: an
  all-orders figure is never a proxy for a segment answer (the customer-segment gate in `../../always-on.md`).

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md`
overrides `brain-config.md`; a binding field still on its placeholder stops
the skill. Reads:

- `default_view_id` - the view, when it is unfiltered (step 2), forward or
  backward.
- `primary_conversion_event` - **not passed**: this report accepts no
  conversion event (all revenue events in the revenue setting count). The
  audit line says the view's event was not used, so a reader never takes
  the split as one event's.
- `primary_attribution_model` - not passed; the report follows the view's
  model unless the customer named another.
- `first_time_credit_floor` - **loud default 1.0** first-time conversions:
  below it a channel's CAC (New) and First-Time ROAS are not read, and the
  output says why in plain words ("too little first-time credit on this
  channel to read a cost per new customer"). Default-reliance is disclosed
  until it is tuned ("the generic floor of 1 new customer, which you haven't
  customized").

## Protocol

1. **Establish project context** (`../orientation/SKILL.md`): reuse
   `get_project_context`'s result if visible, else call it.
2. **Pick the view: the session's, unfiltered, on its revenue setting**
   (forward or backward).
   From `list_project_views`:
   - **A view with an event property filter (`property_key`): say which
     you know.** The record (`../../look-forward-attribution.md`'s relevance table,
     vendor-confirmed) says
     the report refuses such a view, but the skill does not assume the
     server does. It keeps the
     two cases apart:
     - **The server refused the call:** the audit line quotes the refusal,
       word for word ("refused by the server: <its message>"), and the
       surface says so in plain words ("Attribution refused the first-time
       buyers report on <view name>: it filters by a detail on the
       purchase").
     - **The brain did not call it** (the view's filter seen in the views
       list): the no-semantics rule in `../../always-on.md` applies, and the audit line says "not run on
       <view id>: whether its filter applies to this report is unverified";
       the surface says the same in plain words ("I didn't run the
       first-time buyers report on <view name>: it filters by a detail on
       the purchase, and whether that applies to this report isn't
       confirmed, so I used <the other view>"). Never "refused by design"
       when nothing was refused.
     Either way, use a view with the same revenue setting and no such
     filter, the session's direction first.
   - A view whose revenue setting differs from the session's is a basis
     change: **ask first** (the ask-then-write rule in `../../always-on.md`). With no unfiltered view on
     that revenue setting, say so and ask which to read; read nothing until
     the customer answers.
3. **Resolve the window.** Default to the briefing's study window, or the
   last 30 complete days when none was read; dates from
   `get_project_context`'s today, never the system clock. A window whose
   recent days are still settling is said to be "not final yet".
4. **Call `get_first_time_purchasers_report`** with `view_id` and explicit
   `start` / `end`; it has no paid-only option. For a question about paid
   channels, read it unscoped and answer from the channel rows whose served
   Spend is above zero (declared summary channels left out); for channels the
   customer named, scope each by the parameter its kind in this session's
   filter tree names (`filter_group_ids` for a group, `filter_ids` for a filter) (`../../output-formatting/corrections.md`, Scoped reads). Pass each polling link through as an "Open this read in
   Attribution" link.
5. **Read the attribution type it ran with** (the "Attribution Type" line;
   the views list when it is absent, said in the audit line) and state the
   basis in one line. **Backward:** name the lookback from the header, in
   plain words ("it counts the touches in the 30 days before each
   purchase"). **Forward:** the type, never a lookback, and, the first time a
   forward first-time figure appears in the session, one sentence, right after that figure: "Counted
   forward from each visit: each period holds what that period's visits
   went on to produce, so recent periods are still accruing: their
   first-time purchases are undercounted, CAC (New) reads high and the
   new-versus-returning split isn't settled yet; I compare periods only at
   the same age, and forward accrual has no cap, so older periods can still
   grow." **Periods younger
   than the settling horizon** (the setting; 7 days generic) are marked
   provisional wherever a period appears, in the customer's words "not final
   yet, still coming in" (the word list in `../../output-formatting.md`). The words
   "forward" and "backward" stay in the audit line.
6. **Lead with the server `## Summary`** (the Summary-first rule in `../../always-on.md`): first-time and
   repeat revenue and conversions, first-time CAC, ROAS, and the first-time
   share of conversions and revenue, quoted as served.
7. **Read the By Channel table verbatim**: per channel, spend, first-time
   conversions and revenue, CAC (New), First-Time ROAS, repeat conversions
   and revenue, first-time share. Apply the floor (Required configuration)
   before reading a channel's two ratios. A scoped read answers from its
   rows, never from the Summary or the Total row, which cover all channels.
8. **Shares carry their provenance.** What the report serves:
   the **Summary** serves the first-time share of conversions and of revenue
   (`- **First-time share:** <percent> of conversions · <percent> of revenue`, as the server prints it); the **By
   Channel** table serves each channel's **First-Time Share**, a share of
   conversions (its Total row equals the Summary's conversion share); the **By
   Period** table serves **no share**. A served share is quoted and said to
   be the report's. Any other share (a period's, or a
   channel's share of revenue) is computed by the code tool with its inputs
   shown and labeled "calculated by code"; with no calculator, "not calculated". A share never
   appears with no label.
9. **Say what the split shows, never more.** A share is the served one,
   never a share word with no
   figure ("most of your sales"). A high-spend channel with a low
   first-time share is bringing back known buyers more than it adds new
   ones; say it in those words, as a reading of served figures, never as a
   verdict to cut. Any prescription goes through the decision framework
   (`../../decision-framework.md`): a line that looks like it only recaptures
   earns a holdout test, never a cut.
10. **An empty read** (the one-line message for a window with no purchases
   and no spend, or a channel with no row) is diagnosed before anything is
   concluded (the all-zero rule in `../../always-on.md`): the window, the view, the scope.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`. Every figure is served and read verbatim:
CAC (New), First-Time ROAS, ROAS and the first-time shares are
server-computed and never re-derived (the served-ratio rule in `../../always-on.md`). No share, sum or
change is worked out by hand; a derived figure the customer asks for is a
code-tool calculation with its inputs shown, "calculated by code", or
"not calculated" where there is no calculator. These figures never mix with
the dashboard's: they are a different report, on the type it ran with.

## Output format

Per `../../output-formatting.md`. **The briefing's order (`../../output-formatting/action-box.md`, Action box):** the label, the warranty when it is
the session's first analysis, the read with its link and audit line, the
headline and the data, what it shows, then "Next:". This skill makes no
prescription of its own, so it carries no action box; when one is added, it
goes after what it shows, never above the data. **Every first-time figure carries its
first-use label** the first time it appears: first-time CAC, CAC (New) and
First-Time ROAS each say "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard", word for word (never "doesn't"). **The label says who computed it:** these are served columns of the first-time purchasers
report, computed by Attribution's MCP server (vendor-confirmed); a label that names only the source reads as a
figure calculated by code, which it is not: the label must say Attribution computed it. **The first
output of this skill in a session** also carries one sentence directly
before the table: "Every figure in this table is served by Attribution's
reporting connection; figures calculated by code are marked." When the
report carries a served "Not in the Attribution dashboard:" note, quote
it beside the first figure it covers and add "computed by Attribution's
reporting connection, not by the brain" once in the output (`../../output-formatting.md`, The served note
wins). **First-Time ROAS** also says, in the
same sentence, that the Attribution dashboard's "First Time Purchasers Return on Ad
Spend" tile is a dollar amount (first-time revenue minus spend), not a
ratio, so the two are never read as the same figure; **when the served note
is there it already says so** (vendor-confirmed), so the note is
quoted and the brain's own tile sentence is left out. The once-per-session
fractional explainer applies to the conversions (the register rule in `../../always-on.md`).

```
Analysis: new vs returning customers

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[R1] First-time and repeat buyers, <start> to <end>
[Open this read in Attribution](<polling url>)
`Audit: get_first_time_purchasers_report · "<view name>" (<view id>) · Attribution Type: <Backward | Forward> (<from the report | from the views list: no Attribution Type line in the output>) · <backward: lookback <n> days (from the header) | forward: no lookback> · <model> · revenue setting "<its name as the views list serves it, else its id>" · <start> to <end> · <paid only | all channels> · first-time credit floor <n> (<yours | generic>)`

[backward:] Counted by looking back from each purchase: it is credited to the touches
in the <n> days before it, and a first-time purchaser is someone whose first
purchase ever falls in this window.
[forward: no basis line here; the sentence follows the first first-time figure, below]

### Headline (from the server Summary)
<first-time revenue and conversions, repeat revenue and conversions,
 first-time CAC and the first-time shares, quoted as served>
[forward, the first time in the session, right after the first first-time figure:] Counted forward from each visit: each period holds what that period's visits went on to produce, so recent periods are still accruing: their first-time purchases are undercounted, CAC (New) reads high and the new-versus-returning split isn't settled yet; I compare periods only at the same age, and forward accrual has no cap, so older periods can still grow.

### By channel (served, read verbatim)
[the skill's first output in the session:] Every figure in this table is served by Attribution's reporting connection; figures calculated by code are marked.
| Channel | Spend | New customers | New revenue | CAC (New) | First-Time ROAS | Repeat customers | Repeat revenue | First-time share |

### What it shows
<which paid channels add new customers and which mostly bring known buyers
 back, in served figures; channels under the floor named with the reason>

Next: <one specific next step>.
```

## Closing

End with one specific next step. Examples:

- *Next: for what these new customers go on to spend over the following
  months, ask for the cohort payback review (it groups people by their first
  visit, not their first purchase).*
- *Next: Meta Prospecting brings mostly returning buyers in this window; a
  two-week holdout would show whether it adds new ones at all.*

Never close with filler.

## Example trigger phrases

- "Are we acquiring new customers or just recapturing existing ones?"
- "New vs returning by channel."
- "What's my new-customer CAC?"
- "How much of our revenue is repeat customers?"
- "Which channels bring in first-time buyers, and what are they worth long term?"
