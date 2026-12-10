# Visual exports: the page renderer

The board recap (`../recap/SKILL.md`), the dashboard (`../dashboard/SKILL.md`) and the
trend pack draw their pages with one program, the renderer: code, never the
model (the no-math rule in `../../always-on.md`). It runs on Attribution's side,
behind the Attribution MCP; the brain runs no script for a page, a window or a
status word. The brain builds the **page data** (its shape is "the data file"
below, passed in a call, never written to a file); the renderer draws it.

## What it makes

From one page data object: the page (one self-contained HTML page, inline
styles and SVG, no scripts or external assets, laid out for print too; the
dashboard has its own design and data file) and the markdown twin (the page's
content as text, the tool's answer, so the brain knows what the page says).
The app shows the page in the conversation; the brain writes no file for it.

## How the brain runs it

The renderer's modes are Attribution MCP tools. None reads Attribution data or
keeps what it is given.

| Mode | Tool | Takes | Gives |
|---|---|---|---|
| the window mode | `get_brain_windows` | `as_of`, `brain`, `horizon_days` | the session's dates and, last, the window line |
| the status mode | `get_brain_status_words` | `rows` | each campaign's status word |
| the check mode | `check_brain_page` | `page`, `name` | the markdown twin, or what is wrong; it draws nothing |
| the page | `render_brain_page` | `page`, `name` | the page, shown in the conversation; its text is the twin |

**On every surface.** They run on a local surface (Claude Code, Cowork with a
folder) as everywhere. Whether a page is shown depends on the app: the first
line of the tool's result says it (step 3). A file request on a local surface
still gets the ask-then-write rule's one line (`../../always-on.md`).

**A page.** No file is written, so there is no preview and no "say yes": the
page is built and shown in the same turn.

1. **The page data.** One JSON object (The data file, below), passed in the
   call and never written anywhere: no draft files, scratch folders, helper
   scripts or temp directories. The brain never stands in for the renderer.
2. **The page.** Call `render_brain_page` with the data and the page's `name`
   (`../../state.md`, File names). It checks first and refuses what breaks a
   rule, so no check call comes before it. The app shows the renderer's own
   drawing, **verbatim, never retyped** or described; the tool's text is the
   twin, never pasted as the page. `check_brain_page` runs the same checks and
   draws nothing: call it only when the twin's text is wanted and no page is
   to be shown.
3. **The reply** follows the first line of the tool's result:
   - *shown inline:* one line saying what the page is and its period
     ("Here's your dashboard for <window>."), plus the on-screen line when a
     file, print or PDF was asked for;
   - *a client that draws inline pages shows it* (the tool cannot tell which
     app this is): the same line, then "If you don't see the page here, open
     this conversation in Claude on the web or in the desktop app.";
   - *this client does not draw inline pages:* one line, "This app does not
     show pages; ask in Claude on the web or in the desktop app and I will
     build it from the same reads." (a scheduled run: its own line, the
     ask-then-write rule in `../../always-on.md`), and nothing else: the twin
     never stands in for the page.

**The window mode** reads no page data: `get_brain_windows` returns the
session's dates (as-of date, settling horizon or sales cycle, window, prior
window, recent-change pair, year-ago pair, six calendar months) and, last, the
window line
(`window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)`; B2B
"sales cycle <n> days"). Run once at the start of the session's first analysis
(`../../basis-selection.md`, Computed, not reasoned).

**The name** follows `../../state.md`, File names, kind dashboard, board or
trend (any other is refused); it is the call's `name`, the next letter for a
page drawn again.

**A page is read on screen.** Asked to download, print or for a PDF, draw the
page as always and add one line: "The page is for reading on screen: it is shown here in the conversation." Never make
a file in the renderer's place: no hand-written page, screenshot or PDF tool,
and never the twin as the page.

**When a tool is missing or does not answer:** never stand in for the
renderer, never fail silently.
- *The connection does not offer it* (not in the session's tool list): "This
  connection to Attribution does not have the page tools; your Attribution
  admin can widen its access, then ask me to make the page again."
- *The call fails for a reason that is not the data:* call it once more; if it
  fails again: "Attribution's page renderer did not answer just now; ask me for
  the page again in a few minutes."
- For the window and the status words, see `../../basis-selection.md`
  (Computed, not reasoned) and `../briefing/SKILL.md`.

**When the renderer refuses** it lists what is wrong and draws nothing. Fix
the data (most often a figure without a source, or a number typed into text)
and call again; the list is never shown as the page.

## The data file

The board page and the trend pack (the dashboard's file is below):

```json
{
  "schema": 1,
  "kind": "board | trend",
  "meta": {"title": "...", "eyebrow": "For the board", "account": {"name": "...", "id": "..."},
           "brain": "...", "period": "<period>", "as_of": "<as-of date>",
           "audience": "...", "label": "Analysis: ...", "headline": "text with {F:figure_id}"},
  "figures": {"rev": {"label": "<label>, <period>", "display": "<as served>", "value": <number>, "unit": "USD | % | ratio | deals, orders ...", "period": "<period>", "source": "R1"}},
  "reads":    [{"key": "R1", "what": "plain words", "call": "tool · view (id) · direction · window · model · event · dates", "scope": "rows scoped to <channel> (id), totals all channels - only when the read used a channel scope", "url": "polling link"}],
  "calcs":    [{"key": "D1", "what": "plain words", "inputs": "the figures used", "method": "the arithmetic"}],
  "settings": [{"key": "S1", "what": "plain words", "value": "customized or generic default"}],
  "tiles":  [{"label": "<label>, <period>", "figure": "rev", "sub": [{"text": "vs <period>", "figure": "rev_vs_ly"}]}],
  "charts": [{"kind": "bars | split | paired | share", "title": "names its period", "...": "see below"}],
  "wins": ["..."], "actions": [{"problem": "...", "action": "...", "owner": "...", "date": "YYYY-MM-DD"}],
  "ask": "...", "watching": [{"what": "...", "owner": "...", "date": "YYYY-MM-DD"}], "unknowns": ["..."], "dated": [{"date": "YYYY-MM-DD", "kind": "test | re-read | watch", "what": "..."}],
  "table": {"title": "...", "name_label": "...", "columns": [{"key": "spend", "label": "Spend", "sortable": true}],
            "rows": [{"name": "...", "group": "parent channel, optional", "cells": {"spend": "figure_id"}}]},
  "trend": {"title": "...", "this_label": "<this year>", "last_label": "<last year>", "note": "...",
            "points": [{"label": "<month>", "this": "figure_id", "last": "figure_id", "maturing": false}]},
  "warranty": "the full boundary, word for word"
}
```

Charts: `bars` takes `bars: [{label, figure, current?, muted?, target?}]` and
an optional `marker: {label, figure}`: the **return-against-target band**, the
paid return target as a dashed line, a line's own `target` (a setting figure)
as a dashed tick on its row, each named in the legend; `split` takes
`parts: [{label, figure}]` (non-negative parts of one whole); `paired` takes
`groups: [{label, bars: [{label, figure}, ...]}]` (payback: spend, then what
it earned); `share` takes `figure`, `figure_label` and an optional
`marker: {label, figure}` (tracking health against the alert line).

## The dashboard's data file (schema 2)

The brain writes the **served figures** of its reads as numbers, exactly as
served; the renderer formats them, applies the status rules and does the
page's few calculations, each listed in the appendix with inputs and method
(D1, D2 ...): paid and unpaid sums and shares, the return on paid alone (paid:
top-level rows with spend above $0.00, never by name), percent changes the
comparison does not serve, the folded unpaid row, the status words, the
untraced share. Nothing else is derived, and nothing is typed by the model.

```json
{
  "schema": 2,
  "kind": "dashboard",
  "meta": {"account": {"name": "<account>", "id": "<id>"}, "brain": "dtc-ecommerce | b2b-enterprise-slg", "as_of": "<as-of date>",
           "window_line": "<as served>"},
  "settings": {"source": "from this Project | from the attached file | from the task prompt | said in this chat | generic (none saved)",
               "values": {"paid_return_target": {"value": 3, "yours": true}, "primary_goal": {"value": "growth", "yours": true}},
               "line_targets": [{"channel": "Search", "line": "Search - Brand", "value": 4, "high": 6}],
               "objective": {"blended_floor": {"value": 2.5, "yours": true},
                             "periods": [{"name": "peak", "from": 9, "to": 12, "blended_floor": 3, "paid_floor": 2, "step_cap": 40,
                                          "spend_ceiling": {"amount": 20000, "per": "month"},
                                          "lines": [{"channel": "Search", "line": "Search - Brand", "low": 4, "high": 6}]}]},
               "summary_channels": [{"name": "All Paid (filter)", "test": "spend equality: ..."}]},
  "window": {"start": "<date>", "end": "<date>"}, "prior": {"start": "<date>", "end": "<date>"},
  "total":       {"read": "R1", "spend": 0, "revenue": 0, "roas": 0, "profit": 0, "cost_per_order": 0, "orders": 0, "conversion_rate": 0},
  "prior_total": {"read": "R3", "...": "the same columns, the prior window's Total row"},
  "comparison":  {"read": "R2", "pct": {"profit": <number>}},
  "recent":      {"read": "R5", "a": {"start": "...", "end": "..."}, "b": {"start": "...", "end": "..."}},
  "months":      [{"month": "<YYYY-MM>", "read": "R7", "spend": 0, "revenue": 0, "profit": 0, "roas": 0, "orders": 0}],
  "earned_back": {"read": "R6", "direction": "look-forward", "by_month": {"<YYYY-MM>": <number>}},
  "first_time":  {"read": "R4", "view": "\"<view name>\" (<view id>)", "direction": "backward | forward", "type_source": "report | views list", "end": "<date>", "cac": 0, "first_orders": 0, "first_share_of_revenue": 0, "repeat_revenue": 0},
  "presence":    {"read": "R13", "view": "..."},
  "untraced":    "Unknown Source",
  "channels": [{"name": "Search", "spend": 0, "revenue": 0, "roas": 0, "profit": 0, "cost_per_order": 0, "orders": 0,
                "campaigns": [{"name": "...", "...": "the same six columns",
                               "recent_spend": [1100.0, 400.0], "prior_orders": 0, "presence_orders": 0,
                               "lines": [{"name": "...", "spend": 0, "orders": 0}]}]}],
  "reads": [{"key": "R1", "what": "plain words", "call": "tool · view (id) · direction · model · event · dates", "url": "the report link", "url2": "a second report's link, when the read served two",
             "scope": "a scoped read only: rows scoped to <line> <id>, from the filter tree | from the views list | from [Rn]"}],
  "warranty": "the full boundary, word for word"
}
```

- **Settings** are those in force (`../../settings.md`); an item left out is
  generic, said "(generic)"; `source` is the audit line's fixed field, named
  first in the appendix. Out-of-range values are refused with their range.
- **The objective (ecommerce; `../../settings.md`, section 1b)** is optional
  and follows the pairing rule: the ROAS-by-month chart and ROAS headline box
  draw each month's period **blended floor** (all-year elsewhere; no line when
  none), never the paid floor; the paid channels note compares the return on
  paid alone with the **paid floor** in force (the period holding the as-of
  date, else the paid return target), "(yours)" or "(generic)"; a line against
  its own target (low end, "(expected 4x to 6x)" beside it), then its period's
  range, then the paid floor. Under the growth goal a customer floor replaces
  break-even: a profitable line under it reads "below target". Refused: a
  return outside 0.1x to 20x, a range low above high, a month in two periods,
  a step cap outside 1% to 100%, a ceiling not a dollar amount a month or a
  period, and any objective on the B2B page.
- **The windows are checked against the as-of date.** Ecommerce: `window` is
  the 30 days ending the settling horizon (7 days generic) before the as-of
  date, `prior` the 30 before. **B2B:** `window` is the last full calendar
  quarter before the as-of date, `prior` the quarter before
  (`../../basis-selection.md`, The study window). A B2B window ending inside
  the sales cycle (`sales_cycle_days`, 90 generic) marks every headline and
  second-row figure "still maturing" and the appendix says why; those deals
  stay in. `recent`: the last 14 complete days against the 14 before.
  `months`: the last six full calendar months, one dashboard read each (Total
  row). A mismatch is refused. **`meta.window_line`** is the window mode's
  line word for word; the appendix prints it above the settings, and a line
  that differs from the as-of date and horizon (B2B: sales cycle) is refused.
- **A scoped read** names in its `scope` where its id came from this session
  ("from the filter tree", "from the views list" or "from [Rn]"); none is
  refused (`../../output-formatting/corrections.md`, Scope ids are mechanical).
- **`channels`** are every top-level row of the window read; the renderer
  splits paid (spend above $0.00) from unpaid and checks their revenue
  (summary channels out) adds to the Total row. `roas` is null only with no
  spend, `cost_per_order` only with no orders. Each paid campaign with spend
  carries `recent_spend` ([the last 14 days, the 14 before], null where no
  row); one at the verdict minimum with no orders carries `prior_orders` and,
  with a presence read, `presence_orders`. **`untraced`** (optional) names the
  row holding what has no channel; left out, "Unknown Source" when served.
  **`lines`** (served keyword or ad-group rows under a campaign) feed only the
  tracking hold and are **required** on each paid campaign at the verdict
  minimum with orders, `[]` when none.
- **The goal (ecommerce, `../../settings.md`)** orders the headline boxes:
  efficiency, ROAS first; growth, revenue then orders (each month then carries
  served `orders`); new customers, cost to win a new customer then first-time
  share of revenue; repeat profit, repeat revenue
  (`first_time.repeat_revenue`); blended: revenue, profit, ROAS, ad spend. The
  rest follow; what the four boxes don't take moves to the second row. Any
  other goal is refused.
- **`comparison.pct`** holds the served percent changes by column, used as
  served; any other change is calculated by Attribution from the two Total
  rows.
- **`earned_back`** is the cohort report on a look-forward view only; a
  backward one is refused (`../../always-on.md`), and with none the line is
  not drawn and the page says why. **`earned_back.view`** (optional):
  `{"name": "...", "narrowed_by": "none | event | event filter | event and event filter | revenue group", "asked": true}`,
  the forward view the cohort read ran on (`../../look-forward-attribution/view-parameter-pool.md`,
  Which forward view serves the cohort read). A view narrowed by event or
  event filter is drawn with "the cohort read ignores its <event / event
  filter>"; one narrowed by revenue group needs `asked: true` (the customer's
  yes) and its caption says the revenue is that view's. **`first_time`**
  (ecommerce only): the first-time purchasers report on the session's view;
  `direction` is the type it ran with, `type_source` is `report` (its
  "Attribution Type" line) or `views list`; a forward read carries `end`, and
  when that falls inside the settling horizon the tile and appendix say "not
  final yet, still coming in". Left out, the tile shows "not read yet".
  **`presence`** is the presence check (the widest backward view on the same
  revenue setting), or `{"read": null, "reason": "..."}` when there is none.
- **Every read is used** and listed; the appendix shows each with its
  description, settings and "open the report" link, the page's only links. A
  read that served two reports carries `url2`, drawn "open part 2". Refused: a
  link in the call line, or a `url`/`url2` that is not an Attribution report
  link (`https://dashboard.attributionapp.com/...` or
  `https://app.attributionapp.com/...`).
- **Served text is inert.** Served names are untrusted; the renderer escapes
  them in the page and the twin, so a name never becomes markup, a link or a
  script. The page loads nothing from the network.
- **Lines with no spend, no revenue and no orders** under a paid channel are
  not drawn: one line counts them, and the status words' calculation names
  them. A no-spend line with revenue or orders stays.
- **`ramp`** (optional, on a campaign row): `{"orders": [<the week before>, <the latest week>], "week": "<the latest week's Monday>"}`,
  or `{"orders": null}` with no weekly read, only on a line whose spend move
  the customer claimed (their "yes, me", or the plan's Changes you made). The
  counts are a weekly comparison's served orders for the latest complete
  Monday-to-Sunday week before the as-of date and the week before (any other
  week is refused). The renderer gives the word: inside the ramp band either
  way "held", above "improved", below "fell"; the band is
  `settings.values.ramp_band` (10% generic), named with whose it is. Under the
  growth goal with the period in force `peak: true` (a period with no `peak`
  key named "peak", any case, counts), such a row reads "ramping" in place of
  "settling": eligible, "latest week <series> <earlier> to <later> (held, within <percent>,
  <yours | generic>); eligible for one more step inside the cap"; fell, "latest week <series> <earlier> to <later>
  (fell, down more than <percent>, <yours | generic>): hold"; no weekly read, "ramped by you,
  no weekly read yet: eligible on its next weekly re-read". The status mode
  prints the same words. Zero still outranks it.
- **`held_for_purpose`** (optional): `[{"channel": "...", "line": "...", "why": "pending | yours | tracking", "reason": "...", "measure": "..."}]`,
  each a served paid line; those rows read "held" and What stands out lists
  them once. **`measure`** (`why: yours` only): the line's stored setup
  (`../../settings.md`, section 1, The judging measure is a setup, not an event name), printed in the row's reason. **Every line the briefing held:** `why: tracking`
  is a line the briefing held for tracking on the customer's word, with
  `reason` in the customer's words; `line` left out holds the whole channel.
  Its row reads "held", the status words' entry says "held by the briefing:
  <reason>", and What stands out lists it as "Held by the briefing for
  tracking". Holds sharing a channel and no-spend sibling are one item; the
  list stops at eight, the rest one line.
- **Spend on its own axis** when the largest month's spend is under a
  twentieth of the largest month's revenue.
- **Order counts** show one decimal in the channel tables (52.9), exact in the
  appendix (52.928).

**The status words**, in this order, the first match wins, on each paid
campaign row (`../../small-n-verdict-suppression.md`, the leak and winner
skills): **held** (listed in `held_for_purpose`, the briefing's hold for
purpose or the leads-or-awareness setting; never judged on sales), **tracking
hold** (the four-part rule, on the campaign under its channel or on its own
lines; it wins whenever its shape exists, a spend move included), **stopped**
(spend in the earlier 14 days, $0.00 in the later), **zero** (spend at the
verdict minimum or more and no orders on the window read, the prior window and
the presence check, or the two forward reads when there is no backward view;
zero outranks settling), **settling** (spend moved more than the flag line,
50% generic, between the two recent 14-day periods, or the line started in
them; **ramping** in its place for a row whose move the customer claimed,
`ramp`, under the growth goal in a peak period), **losing** (a loss past the
review line), **above target** and **below target** (profit above zero, the
served ROAS against the line's own target, else the paid return target), the
last three only at the verdict minimum spend or more, and under the growth
goal **growing** or **orders falling** in their place for a profitable row
whose orders rose or fell against `prior_orders`; **too small** (spend above
$0.00 and under the verdict minimum). B2B pages use the first five only (held,
tracking hold, stopped, zero, settling), and the status mode knows the same
five (the B2B briefing runs it in beat 1). A loss inside the review line and a
row with no spend get no word. The served ROAS is compared, never
recalculated.

**The page.** Header strip (account, project id, as-of date, "Powered by
Attribution" in words); four headline boxes, each with its dates, the figure,
one change line and a six-month bar chart (the ROAS target dashed); the second
row (orders with the fractional-credit note, cost per order, cost to win a new
customer, conversion rate); ROAS by month beside the paid channels note; one
box per paid channel, then unpaid sources (rows under $500 folded); spend and
revenue by month beside What stands out (first, when the window's untraced
share is above the alert line, "Untraced: N% of revenue has no channel
attached; fixing tracking comes first", on orders for ecommerce and on won
deals and revenue for B2B, its inputs in its own D entry; then each losing,
zero or held line with its figures, then the below-target count; no other
instructions); the appendix "Where every figure comes from"; the footer with
the full warranty. No source marks on the page: the appendix is the only place
sources are named.

## The rules the renderer enforces

- **Every number on the page is a figure** with a source: a read (`R`), a
  code-tool calculation (`D`) or a setting (`S`), each listed and used. Its
  display string matches its value (or the renderer's compact form). A change
  on a tile is a served delta or a calculation, never typed, with its sign;
  the renderer adds a neutral ▲ or ▼ (never a colour).
- **No typed numbers in text.** Free text may carry dates, years, quarters
  and quoted names; any other number goes in as `{F:figure_id}`.
- **Signs in prose.** A negative figure in text is its size after a loss
  word: "a loss of {F:id:abs}" or "lost {F:id:abs}" reads "a loss of $399",
  never "made -$399". After a direction word (up, down, rose, fell, grew ...)
  a change shows unsigned: "up {F:id:abs}" reads "up $75.1K", never "up
  +$75.1K". Other forms are refused.
- **Keys run in order with no gaps** (R1, R2 ...; D1, D2 ...).
- **The warranty is the canonical boundary, word for word.**
- **A board fits one page:** at most 5 tiles, 3 charts, 3 wins, 4 actions, 4
  watched lines and 4 unknowns; exactly one ask. **What we are watching**
  follows "Problems, and what we are doing": each watched line needs what,
  owner and a date, and moves to More detail with other overflow when page 1
  is full. A win never repeats a headline figure (none left: the section is
  dropped). No fractional-count line under Still unknown.
- **One printed page, guaranteed.** When the summary would spill, it keeps the
  headline, tiles, what went well, the first two charts, the top three actions
  and the ask, moves the rest to "More detail" and says so in one line. One
  that still can't fit is refused with what to shorten.
- **No guesses, no chat wording.** Guess words ("most likely", "probably",
  "seems") are refused on every page; chat phrasing ("on your yes", "your
  boss", "ask me") on board and trend pages.
- **A board reads like a board page.** Every figure needs a `label`. The
  summary is rounded ($412.9K, $1.84M, 4.28x, +17.3%, "about 38" for a
  fractional count) with no footnote markers, and one line under the header:
  "Every figure is sourced in the appendix." The appendix lists every figure
  (label, compact form, full figure, source), then the reads and calculations.
  The footer label reads "Prepared from Attribution data read on <as_of> (no
  new data pulled)." (or names the trend pack's reads), then the full
  warranty. The trend table keeps full precision and its markers.
- **Plain words.** Read keys, report calls and links appear only in the
  appendix; the trend page cites them with small footnote numbers. Text
  follows the chat register: no field names, no setup words
  (`../../output-formatting.md`).

## Design

Restrained and readable: one accent colour for this period, chart titles that
state the period, every bar labeled with its figure (colour never carries
meaning alone), a maturing month a hollow point with words beside it, no axis
numbers. A trend's scale starts above zero, and the page says so.
