# Visual exports: the page renderer

The board recap (`../recap/SKILL.md`), the dashboard (`../dashboard/SKILL.md`) and the
trend pack draw their pages with one program: `../dashboard/scripts/render.py`.
It is the product's only code, standard-library Python 3 so
it needs nothing installed beyond `python3`. It exists because chart geometry
is numbers: a bar the model drew by hand would be a number the model invented
(the no-math rule in `../../always-on.md`). The brain writes a **data file**; the renderer draws it.

## What it makes

From one data file, two files with the same content:

- `<name>.html`: one self-contained page. Inline styles and inline SVG
  charts, no scripts, no external fonts, stylesheets or images; it opens
  offline and prints cleanly (a board summary fits one Letter or A4 page; the
  appendix starts on a new page). The dashboard is its own design,
  with its own data file: see The dashboard's data file, below.
- `<name>.md`: the markdown twin, for email or a document.

Both go under `exports/` only; the renderer refuses any other path.

## How the brain runs it

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no page or
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Pages and files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

0. **Python first.** Run `python3 ../dashboard/scripts/render.py --help`
   (it writes nothing). If python3 is missing, write no preview file: see
   When python3 is missing, below.
1. **The preview file.** Write the page data with the **Write tool** to
   `exports/.preview/<page>.json` (the one file allowed before the yes).
2. **The preview: the rendered page.** Run
   `python3 ../dashboard/scripts/render.py exports/.preview/<page>.json --preview`.
   It checks the data and draws the page itself beside the preview file,
   `exports/.preview/<page>.html`: the preview is that page, the renderer's
   own drawing, **verbatim, never retyped** and never a text description of
   it. Give the customer a link to open it ("Open the preview:
   [exports/.preview/<page>.html](exports/.preview/<page>.html)"), the paths it
   would be saved to, and the disclosure line: "I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no."
   The check mode,
   `python3 ../dashboard/scripts/render.py exports/.preview/<page>.json --check`,
   tests the data first. It writes nothing and prints the page's markdown twin,
   which is never shown as the preview.
3. **On the yes:** run
   `python3 ../dashboard/scripts/render.py exports/.preview/<page>.json --finalize exports/<folder>/<name>`.
   It writes `<name>.html`, `<name>.md` and `<name>.json` from that same file
   and removes the preview file and its preview page. Confirm in one line
   where each file is.
4. **On a no, or a change of mind:** run
   `python3 ../dashboard/scripts/render.py exports/.preview/<page>.json --discard`.
   It removes the preview file and its preview page and nothing else, plus the `exports/.preview`
   and `exports/` folders when that leaves them empty (the preview made them).

All four are the renderer's documented forms (the renderer with its
data file under `exports/`, plus the status mode, the window mode, the PDF probe
and the help); run nothing
broader.

**The window mode** writes nothing and reads no data file:
`python3 ../dashboard/scripts/render.py --window <as-of> --brain <brain> --horizon <days>`
prints the session's dates (the as-of date, the settling horizon or the sales
cycle, the window, the prior window, the recent-change pair, the year-ago pair,
the six calendar months) and, last, the window line
(`window: <start> to <end>, python3 (as of <date>, horizon <n> days)`; B2B
"sales cycle <n> days"). The brain runs it once at the start of the session's
first analysis (`../../basis-selection.md`, Computed, not reasoned). **Nothing else before the yes:** no draft files, no scratch
folders, no helper scripts, in the customer's folder or anywhere else (no
/tmp, no temp directories). The renderer runs only by its command, never
imported from another script, and the brain never deletes a file itself:
finalize and discard do. Before the write gate, no file exists but the
preview file and the page the renderer draws beside it.

**In Claude chat (no preview beat).** The skill's folder,
`render.py` included, is copied into the code sandbox, where python3 is the
documented runtime, so the page needs nothing installed. Chat has no folder
to write into, so the yes gate has nothing to guard: the page is built and delivered on the request, in the same turn, with no
preview and no "say yes". The data file is written to
`exports/.preview/<page>.json` in the sandbox's working folder (sandbox
scratch), `--check` tests it, and the finalize names the sandbox's output
folder at once:
`python3 ../dashboard/scripts/render.py exports/.preview/<page>.json --finalize <name> --outdir <output folder>`,
so the customer gets the page as files from the chat (and as an artifact
where the surface offers one). Run it at its composed absolute path. The data
file and `exports/` resolve from the session's working folder, and `--outdir`
names the folder you will hand the files from. Never change directory to run
it. **The name** follows `../../state.md`, File names, the page's kind
dashboard, board or trend (`acme-dashboard-2026-10-08a`); with
`--outdir` the renderer refuses any other name and refuses a name already in the
output folder, naming the next letter, unless `--replace` says the file there
is a draft this reply corrects, never one a reply has named. **Only the page and
its markdown twin go to the output folder:** the data file is
working scratch and is never handed over (a folder's finalize still keeps it
beside the page, to redraw it). **A PDF:** add `--pdf` and the
renderer also prints `<name>.pdf` from the page through its print stylesheet,
with the first PDF tool the machine already has (a headless Chromium or
Chrome on the PATH, then the WeasyPrint library; never wkhtmltopdf,
whose output is not acceptable for this page); with none it says "pdf: print from the browser (no fit tool in this session)"
with the browser line ("To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on).") and the page is still written. Nothing is
installed and nothing is fetched. `python3 ../dashboard/scripts/render.py --pdf-probe` names the
tool, or none, and writes nothing (orientation's probe, A3b). The renderer never
writes outside `exports/` or the folder `--outdir` names. The output folder is
the one the surface hands the sandbox; never search for one (the filesystem-scope rule in `../../always-on.md`). On every surface the command reads
`python3 ../dashboard/scripts/render.py`, the renderer
sitting in the dashboard skill's `scripts/` folder.

**A stale preview.** At session start, when `exports/.preview/` holds a file
(a session that ended before a yes or a no), say so in one line and offer to
discard it ("There's an unfinished page preview from an earlier session in
exports/.preview; want me to discard it?"); on a yes, the discard mode removes
it.

**Redrawing** an approved page from its saved data file:
`python3 ../dashboard/scripts/render.py exports/<folder>/<name>.json --out exports/<folder>/<name>`.

**When python3 is missing** (step 0's command is not found, or the Mac asks to
install developer tools): write no preview file, and offer the recap's text
version through its normal gate (exactly as shown in chat; nothing is written
until the customer says yes), saying in one plain line: "The visual
page needs a one-time install: on a Mac, open Terminal, type
`xcode-select --install` and follow the prompts (elsewhere, install Python 3
from python.org); then ask me to make the page again." Never fail silently.

**When the renderer refuses** it lists what is wrong and writes nothing. Fix
the data (most often a figure without a source, or a number typed into text),
show the corrected preview, and ask again.

## The data file

The board page and the trend pack (the dashboard's file is below):

```json
{
  "schema": 1,
  "kind": "board | trend",
  "meta": {"title": "...", "eyebrow": "For the board", "account": {"name": "...", "id": "..."},
           "brain": "...", "period": "Q3 2026 (Jul 1 to Sep 30, 2026)", "as_of": "2026-10-08",
           "audience": "...", "label": "Analysis: ...", "headline": "text with {F:figure_id}"},
  "figures": {"rev": {"label": "Revenue, Q3 2026", "display": "$412,880.50", "value": 412880.5, "unit": "USD | % | ratio | deals, orders ...", "period": "Q3 2026", "source": "R1"}},
  "reads":    [{"key": "R1", "what": "plain words", "call": "tool · view (id) · direction · window · model · event · dates", "scope": "rows scoped to <channel> (id), totals all channels - only when the read used a channel scope", "url": "polling link"}],
  "calcs":    [{"key": "D1", "what": "plain words", "inputs": "the figures used", "method": "the arithmetic"}],
  "settings": [{"key": "S1", "what": "plain words", "value": "customized or generic default"}],
  "tiles":  [{"label": "Revenue, Q3 2026", "figure": "rev", "sub": [{"text": "vs Q3 2025", "figure": "rev_vs_ly"}]}],
  "charts": [{"kind": "bars | split | paired | share", "title": "names its period", "...": "see below"}],
  "wins": ["..."], "actions": [{"problem": "...", "action": "...", "owner": "...", "date": "YYYY-MM-DD"}],
  "ask": "...", "watching": [{"what": "...", "owner": "...", "date": "YYYY-MM-DD"}], "unknowns": ["..."], "dated": [{"date": "YYYY-MM-DD", "kind": "test | re-read | watch", "what": "..."}],
  "table": {"title": "...", "name_label": "...", "columns": [{"key": "spend", "label": "Spend", "sortable": true}],
            "rows": [{"name": "...", "group": "parent channel, optional", "cells": {"spend": "figure_id"}}]},
  "trend": {"title": "...", "this_label": "2026", "last_label": "2025", "note": "...",
            "points": [{"label": "Apr", "this": "figure_id", "last": "figure_id", "maturing": false}]},
  "warranty": "the full boundary, word for word"
}
```

Charts: `bars` takes `bars: [{label, figure, current?, muted?, target?}]` (the
current period in the accent colour, last year muted) and an optional
`marker: {label, figure}`: the **return-against-target band**,
the account's paid return target drawn as a dashed line across the bars, and
a line's own target (`target`, a setting figure) as a dashed tick on its row,
each named with its figure in the legend; `split` takes
`parts: [{label, figure}]` (non-negative parts of one whole, each its own
shade; a part too thin for its name inside gets its name and value beneath); `paired` takes
`groups: [{label, bars: [{label, figure}, ...]}]` (payback: spend, then what
it earned); `share` takes `figure`, `figure_label` and an optional
`marker: {label, figure}` (tracking health against the alert line).

## The dashboard's data file (schema 2)

The dashboard is the operator board. The
brain writes the **served figures** of its reads as numbers, exactly as
served; the renderer formats them, applies the status rules and does the
page's few calculations, each listed in the appendix with its inputs and
method (D1, D2 ...): the paid and unpaid sums and shares and the return on
paid alone (the one paid basis, top-level rows with spend above $0.00, never a
row because of its name), any percent change the comparison does not serve,
the folded unpaid row, the status words, and the untraced share. The page shows no other derived
figure, and nothing on it is typed by the model.

```json
{
  "schema": 2,
  "kind": "dashboard",
  "meta": {"account": {"name": "Acme", "id": "1234"}, "brain": "dtc-ecommerce | b2b-enterprise-slg", "as_of": "2026-10-08",
           "window_line": "window: 2026-09-02 to 2026-10-01, python3 (as of 2026-10-08, horizon 7 days)"},
  "settings": {"source": "from this Project | from the attached file | from the task prompt | said in this chat | generic (none saved)",
               "values": {"paid_return_target": {"value": 3, "yours": true}, "primary_goal": {"value": "growth", "yours": true}},
               "line_targets": [{"channel": "Search", "line": "Search - Brand", "value": 4, "high": 6}],
               "objective": {"blended_floor": {"value": 2.5, "yours": true},
                             "periods": [{"name": "peak", "from": 9, "to": 12, "blended_floor": 3, "paid_floor": 2, "step_cap": 40,
                                          "spend_ceiling": {"amount": 20000, "per": "month"},
                                          "lines": [{"channel": "Search", "line": "Search - Brand", "low": 4, "high": 6}]}]},
               "summary_channels": [{"name": "All Paid (filter)", "test": "spend equality: ..."}]},
  "window": {"start": "2026-09-02", "end": "2026-10-01"}, "prior": {"start": "2026-08-03", "end": "2026-09-01"},
  "total":       {"read": "R1", "spend": 0, "revenue": 0, "roas": 0, "profit": 0, "cost_per_order": 0, "orders": 0, "conversion_rate": 0},
  "prior_total": {"read": "R3", "...": "the same columns, the prior window's Total row"},
  "comparison":  {"read": "R2", "pct": {"profit": 28.4}},
  "recent":      {"read": "R5", "a": {"start": "...", "end": "..."}, "b": {"start": "...", "end": "..."}},
  "months":      [{"month": "2026-04", "read": "R7", "spend": 0, "revenue": 0, "profit": 0, "roas": 0, "orders": 0}],
  "earned_back": {"read": "R6", "direction": "look-forward", "by_month": {"2026-04": 4.02}},
  "first_time":  {"read": "R4", "view": "\"Net Revenue 30d back\" (5679)", "direction": "backward | forward", "type_source": "report | views list", "end": "2026-10-01", "cac": 0, "first_orders": 0, "first_share_of_revenue": 0, "repeat_revenue": 0},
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

- **Settings** are the settings in force (`../../settings.md`): any item left
  out is the generic value, said as "(generic)"; `source` is the audit
  line's fixed field and the appendix names it first. Values outside the
  allowed range are refused, each with its range.
- **The objective (ecommerce; `../../settings.md`, section 1b)** is
  optional. The page follows the pairing rule: the ROAS-by-month chart and the
  ROAS headline box draw the **blended floor** of each month's period (a step
  where the period changes; the all-year blended floor elsewhere; no dashed
  line at all when none is set), never the paid floor; the paid channels note
  compares the return on paid alone with the **paid floor** in force (the
  period's whose months hold the as-of date, else the paid return target),
  "(yours)" or "(generic)"; a line is judged against its own target (a range's
  low end, "(expected 4x to 6x)" beside it), then its period's line range,
  then the paid floor. Under the growth goal a floor the customer set (a line
  target, a period's paid floor, or their paid return target) replaces
  break-even: a profitable line under it reads "below target". Every period value is the customer's. Refused: a return outside 0.1x
  to 20x, a range whose low end is above its high end, a month in two
  periods, a step cap outside 1% to 100%, a ceiling that is not a dollar
  amount a month or a period, and any objective on the B2B page.
- **The windows are checked against the as-of date.** Ecommerce: `window`
  is the settled window, the 30 days ending the settling horizon before the
  as-of date (7 days generic), and `prior` the 30 days before it. **B2B:** `window` is the briefing's window, the last full calendar quarter
  before the as-of date, and `prior` the quarter before it (`../../basis-selection.md`,
  The study window); a B2B page on 30 days ending one sales cycle back, beside
  a briefing that judged the last quarter, has no figure in common with it. A B2B window that ends inside the sales cycle
  (`sales_cycle_days`, 90 generic; B2B says "your sales cycle" wherever
  ecommerce says "settling horizon") holds deals still closing: every headline
  box and second-row figure carries "still maturing" on its date line, and the
  appendix says why, never pushing those deals out of the window. `recent` is the briefing's recent-change read, the last 14
  complete days against the 14 before, as of the as-of date. `months` are
  the last six full calendar months, one dashboard read each (Total row).
  A window that does not match is refused. **`meta.window_line`**
  is the session's window line, word for word as the window mode printed it;
  the appendix prints it above the settings, and the renderer refuses a page
  whose line differs from the one its own as-of date and settling horizon (B2B:
  sales cycle) give, so the page and the briefing always carry the same line.
- **A scoped read** names, in its `scope`, the result its id came
  from this session ("from the filter tree", "from the views list" or "from
  [Rn]"); the renderer refuses one that names no source
  (`../../output-formatting/corrections.md`, Scope ids are mechanical).
- **`channels`** are the window read's top-level rows, every one; the
  renderer splits them into paid (spend above $0.00) and unpaid, and checks
  that their revenue (summary channels left out) adds to the Total row.
  `roas` is null only with no spend, `cost_per_order` only with no orders.
  Each paid campaign with spend carries `recent_spend` from the recent-change
  read ([the last 14 days, the 14 before], null where it had no row); one
  with spend at the verdict minimum and no orders carries `prior_orders`
  (the comparison's prior window) and, when a presence read exists,
  `presence_orders`. **`untraced`** (optional) names the
  top-level row that holds what has no channel attached; left out, the row
  named "Unknown Source" when one is served. **`lines`** (the served keyword or ad-group rows one
  level under a campaign) feed only the tracking hold, and are **required** on each paid campaign at the verdict minimum spend with
  orders, `[]` when the read shows none: without them the hold can't be
  tested and the next rule, settling, would win.
- **The goal (ecommerce, `../../settings.md`)** orders the
  headline boxes: efficiency leads with ROAS; growth with revenue then
  orders (each month then carries its served `orders`); new customers with
  the cost to win a new customer then the first-time share of revenue;
  repeat profit with repeat revenue (`first_time.repeat_revenue`, served);
  blended, the generic value, keeps revenue, profit, ROAS, ad spend. The
  rest follow in that order and what the four boxes don't take moves to the
  second row. A goal outside the five is refused.
- **`comparison.pct`** holds the percent changes the comparison serves, by
  column; each is used as served. Any other change is the brain's
  calculation from the two Total rows.
- **`earned_back`** is the cohort report on a look-forward view only; a
  backward one is refused (the look-forward rule for cohorts in `../../always-on.md`), and with none the line is not
  drawn and the page says why. **`earned_back.view`** (optional):
  `{"name": "...", "narrowed_by": "none | event | event filter | event and event filter | revenue group", "asked": true}`,
  the forward view the cohort read ran on (`../../look-forward-attribution/view-parameter-pool.md`,
  Which forward view serves the cohort read). The caption names it; a view
  narrowed by its event or event filter is drawn with the line "the cohort
  read ignores its <event / event filter>"; one narrowed by its revenue group
  needs `asked: true` (the customer's yes) and its caption says the revenue
  is that view's. **`first_time`** (ecommerce only) is the
  first-time purchasers report on the session's view, under the
  new-vs-returning rules: `direction` is the type the report ran with,
  `backward` or `forward`, `type_source` is `report` (its
  "Attribution Type" line) or `views list` (the line was absent), and a
  forward read carries `end`, its last day: when that falls inside the
  settling horizon the tile and the appendix say "not final yet, still
  coming in". Left out, the tile shows "not read yet". **`presence`**
  is the presence check (the widest backward view on the same revenue
  setting), or `{"read": null, "reason": "..."}` when the account has none.
- **Every read is used** and every one listed; the appendix shows each with
  its description, its settings in small monospace and its "open the report"
  link, the only links on the page. A read that served two reports (a
  comparison) carries the second as `url2`, drawn as "open part 2"; a link in
  the call line is refused, and so is a `url` or `url2` that is not an
  Attribution report link (`https://dashboard.attributionapp.com/...` or
  `https://app.attributionapp.com/...`).
- **Served text is inert.** Channel, campaign,
  ad-group, keyword, view and event names come from link parameters anyone
  can set. The renderer escapes every one of them in the page (text,
  attributes, chart labels, the title and the print header) and neutralizes
  them in the markdown twin (a `|`, `[`, `<` or backtick in a name is escaped,
  and a call line is a code span), so a name never becomes markup, a link, a
  script or a broken table. The page loads nothing from the network.
- **Lines with no spend, no revenue and no orders** under a paid channel are
  not drawn: one line at the bottom of the box counts them, and the status
  words' calculation lists them by name. A no-spend line with revenue or
  orders stays.
- **`ramp`** (optional, on a campaign row): `{"orders": [<the week before>, <the latest week>], "week": "<the latest week's Monday>"}`,
  or `{"orders": null}` when no weekly read covered it, only on a line whose
  spend move the customer claimed (their "yes, me", or the plan's Changes you
  made). The two counts are the served orders of a weekly comparison (the
  dating reads or the ramp read) for the latest complete Monday-to-Sunday
  week before the as-of date and the week before it; the renderer refuses any
  other week. The renderer gives the word: inside the ramp band either way
  "held", above "improved", below "fell"; the band is `settings.values.ramp_band`
  (10% generic, 1% to 100%), named with whose it is on every ramping line. Under the growth
  goal with the period in force marked `peak: true` (`settings.objective.periods`;
  a period with no `peak` key whose name is "peak", any case, counts as the
  peak, as 1.1.0 saved them), such a row reads "ramping" in place of
  "settling", naming its series and figures: eligible, "latest week orders
  25.2 to 27.2 (held, within 10%, generic); eligible for one more step inside the cap"; fell,
  "latest week orders 12 to 9 (fell, down more than 10%, generic): hold"; no weekly read, "ramped by you,
  no weekly read yet: eligible on its next weekly re-read". The status mode
  prints the same words, so the briefing and the page agree. Zero still
  outranks it.
- **`held_for_purpose`** (optional): `[{"channel": "...", "line": "...", "why": "pending | yours | tracking", "reason": "...", "measure": "..."}]`,
  each a served paid line; those rows read "held" and What stands out lists
  them once. **`measure`** (`why: yours` only): the line's stored
  setup as `../../settings.md` stores it ("corporate gift forms, Attribution
  setup 9001, forms on the corporate gifts page", or a bare event with its
  caveat), printed in the row's reason. **Every line the briefing held:** `why: tracking`
  is a line the session's briefing held for tracking on the customer's word
  (for example LinkedIn: lead form leads reach the CRM without a website
  visit), with `reason`, the briefing's reason in the customer's words; its
  `line` may be left out to hold every line of the channel. Its row reads
  "held", the status words' entry says "held by the briefing: <reason>", and
  What stands out lists it as "Held by the briefing for tracking". The
  page's own sibling-based tracking hold is unchanged. Holds that share a channel and the same no-spend sibling are one
  item there, and the list stops at eight items, the rest one line.
- **Spend on its own axis.** When the largest month's spend is
  under a twentieth of the largest month's revenue, spend is drawn on a
  labeled right-hand axis so its bars stay readable; the ROAS label above
  each month stays. Geometry only.
- **Print.** A channel box over 12 rows prints in pieces of 12,
  each after the first under the repeated heading and a "continued" line;
  What stands out stacks under its chart, full width, and may break between
  items; the appendix starts on a new page only when less than a quarter of
  one remains (a quarter page of padding on its heading block, pulled back
  by a negative margin); a long calculation may break. **Wide screens:** the
  content caps at 1440px and type scales between a 1180px and a 1440px
  window, so width buys larger type, not more columns.
- **Order counts** in the channel tables show one decimal (52.9), the page's
  display form; the appendix keeps each exact (52.928).

**The status words**, in this order, the first match wins, on each paid
campaign row (`../../small-n-verdict-suppression.md`, the leak and winner
skills): **held** (listed in `held_for_purpose`, the briefing's
hold for purpose or the leads-or-awareness setting; never judged on sales),
**tracking hold** (the four-part rule, on the campaign under
its channel or on its own lines; it wins whenever its shape exists, a spend
move included), **stopped** (spend in the earlier 14 days, $0.00 in
the later), **zero** (spend at the verdict minimum or more and no orders
on the window read, the prior window and the presence check, or the two
forward reads when there is no backward view; zero outranks
settling, since a spend move cannot change a zero on a year of history),
**settling** (spend moved more than the
flag line, 50% generic, between the two recent 14-day periods, or the line
started in them; **ramping** in its place for a row whose move the
customer claimed, `ramp`, under the growth goal in a peak period), **losing** (a loss past the
review line), **above target** and **below target** (profit above zero, the
served ROAS against the line's own target, else the paid return target),
the last three only at the verdict minimum spend or more, and under the
growth goal **growing** or **orders falling** in their place for a profitable
row whose orders rose or fell against `prior_orders`; **too small**
(spend above $0.00 and under the verdict minimum).
B2B pages use the first five only (held, tracking hold, stopped, zero,
settling), and the status mode knows the same five (the B2B briefing
runs it in beat 1). A loss inside the review line and a row
with no spend get no word. The served ROAS is compared, never recalculated.

**The page.** Header strip (account, project id, as-of date, "Powered by
Attribution" in words); four headline boxes, each with its own dates, the
figure at full precision, one change line (arrow, percent, comparison dates,
old value; for costs up is red) and a six-month bar chart (rounded labels,
the full figure in each bar's title, the latest month highlighted, the ROAS
target dashed); the second row (orders with the fractional-credit note, cost
per order, cost to win a new customer, conversion rate); ROAS by calendar
month beside the paid channels note; one box per paid channel, then unpaid
sources (rows under $500 folded into one); spend and revenue by month beside
What stands out (first, when the untraced share on the window read
is above the alert line, "Untraced: N% of revenue has no channel attached;
fixing tracking comes first", on orders for ecommerce and on won deals and
revenue for B2B, its inputs in its own D entry, the register rule's
positional rule and the page's one sentence about what comes first; then
each losing, zero or held line with its figures, then the below-target count;
no other instructions); the appendix "Where every figure comes
from" (its own page in print); the footer with the full warranty. Light
scheme only, content at most 1280 wide, a phone layout at 390 and a print
sheet (the phone rules never reach print; two headline boxes a row,
the strip in two rows of two, the charts side by side, an eight-column
channel grid at 11px, the appendix on its own page in two columns, the footer
and warranty kept with the last appendix entry, the as-of date and "page n of
N" in the page margin; four to five Letter pages). Fonts are named (Inter, Poppins) and never fetched: the faces are not
bundled, so a machine without them shows the system sans-serif. No source
marks on the page: the appendix is the only place sources are named.

## The rules the renderer enforces

- **Every number on the page is a figure** with a source: a read (`R`), a
  code-tool calculation (`D`) or a setting (`S`), each listed and each used.
  Its display string must match its value (or be the renderer's compact form
  of it). A change shown on a tile is a served delta or a calculation, never
  typed; a change carries its sign, and the renderer puts a neutral ▲ or ▼
  before it (never a colour).
- **No typed numbers in text.** Free text may carry dates, years, quarters
  and quoted names; any other number goes in as `{F:figure_id}`.
- **Signs in prose.** A negative figure in text is always its size
  after a loss word: "a loss of {F:id:abs}" or "lost {F:id:abs}" reads "a
  loss of $399", never "made -$399". After a direction word (up, down, rose,
  fell, grew ...) a change shows unsigned: "up {F:id:abs}" reads "up $75.1K",
  never "up +$75.1K", for every figure in that sentence. The renderer refuses
  the other forms.
- **Keys run in order with no gaps** (R1, R2 ...; D1, D2 ...).
- **The warranty is the canonical boundary, word for word.**
- **A board fits one page:** at most 5 tiles, 3 charts, 3 wins, 4 actions, 4
  watched lines and 4 unknowns; exactly one ask. **What we are watching** follows "Problems, and what we are doing": each watched
  line needs what, owner and a date, and moves to More detail with the other
  overflow when page 1 is full. A win never repeats a figure from the headline
  (no wins left: the section is dropped). No fractional-count line under
  Still unknown.
- **One printed page, guaranteed.** The renderer estimates the summary's
  printed height; when it would spill, the summary keeps the headline, the
  tiles, what went well, the first two charts, the top three actions and the
  ask, moves the rest to "More detail" after it, and says so in one line. A summary that
  still can't fit is refused with what to shorten.
- **No guesses, no chat wording.** Guess words ("most likely", "probably",
  "seems") are refused on every page; chat phrasing ("on your yes", "your
  boss", "ask me") on board and trend pages.
- **A board reads like a board page.** Every figure needs a `label`. The
  renderer rounds for the summary ($412.9K, $1.84M, 4.28x, +17.3%, "about 38"
  for a fractional count), draws no footnote markers there, and puts one line
  under the header: "Every figure is sourced in the appendix." The appendix
  lists every figure (label, compact form, full figure, source), then the
  reads and calculations. The footer label reads "Prepared from Attribution
  data read on <as_of> (no new data pulled)." (or names the trend pack's
  reads), then the full warranty. The trend table keeps full precision and
  its markers.
- **Plain words.** Read keys, report calls and links appear only in the
  appendix; the trend page cites them with small footnote
  numbers. Text follows
  the chat register: no field names, no setup words (`../../output-formatting.md`).

## Design

System fonts, a restrained grey palette with one accent colour for this
period, generous spacing, tiles readable at a glance, chart titles that state
the period, nothing decorative. Colour never carries meaning alone: every bar
is labeled with its figure, the trend's lines are named and drawn solid and
dashed, and a month still maturing is a hollow point with the words beside it.
Chart labels never clip: the label column fits the longest label and full
month names shorten ("Sep 2026"); the trend's end labels are pushed apart
when the last points are close. Charts carry no axis numbers; the figures are on the bars or in the table
beneath. A trend's scale starts above zero to show the change, and the page
says so.
