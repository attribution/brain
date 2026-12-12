# Basis Selection (truth-first lens and period)

Choosing **what to read**: a **lens** (saved view, event, credit model) and a
**period**, chosen **openly in the audit line** and **silently on the
surface**. The customer is never asked to pick a view, window, model or event;
they get the choice in plain words, with a one-line reason, open to correction.

## 0. The customer's basis comes first (the ask-then-write rule in `../../always-on.md`)

- **A view or revenue setting the customer names** ("use the net revenue
  view"), or a saved one (setup binding or standing instructions), becomes the
  session's **primary basis** from that turn on; any other lens is a labeled
  supporting read. Say so once in plain words ("I'll judge on your net revenue
  measure from here, as you asked").
- **Standing instructions** ("never use All Revenue"), said or saved, are
  obeyed for every read.
- **Before every read, check the view's revenue setting against the basis**
  (`list_project_views`). A view whose revenue setting differs, or that a
  standing instruction rules out, is **not read** until the customer says yes,
  asked in one line naming what it would add ("The read that shows payback
  counts revenue with a different setting from the one you chose. Want me to
  use it for that one question, or skip it?"); never describe what the other
  setting counts from its name.
- **Never narrate a channel as missing sales from its name** (the no-semantics rule in `../../always-on.md`):
  say what the line shows, not what it lacks, until the customer confirms
  what it is; then use that and offer to save it as an order sub-type.

## 1. Inventory the lenses

For each saved view note its **direction**, **conversion event**, **credit
model**, **scope**, **traffic and revenue rules**, and for a spend-forward
lens its **look-forward scope**. Read only the settings that apply to the
lens's direction and report; read no meaning into one that does not apply (the no-semantics rule in `../../always-on.md`; the
per-report relevance table is in `../../look-forward-attribution.md`).

## 2. The three standard checks (every study)

1. **Mixed-truth check.** If the lens pairs one event's **counts** with
   another's **revenue**, use it for **volume only** and judge money on a lens
   keyed to the revenue-bearing event, stated as an assumption in business
   terms ("I judge money on won deals, not demos"). Revenue is the view's
   **revenue group**: call it "won", "closed-won" or "deal-won" only when
   `list_project_views` shows the group holds only the won event; otherwise
   "revenue as your revenue setting counts it", stated once as a correctable
   assumption, in every customer sentence.
2. **Pipeline-scope check.** A scoped read returning zero while an unscoped
   read of the same event and dates returns volume is a **lens gap**, not a
   true zero (the all-zero rule in `../../always-on.md`). Why the scope misses is **unverified**
   unless the vendor or admin confirms it; say "the likely cause" at most.
3. **Triangulation of load-bearing verdicts.** A verdict a prescription rests
   on is **load-bearing**: read it on **at least two lenses of the same
   attribution type** that differ in lookback. A cross-type read is a
   **presence test only**, never a numeric agreement or under-credit amount.
   Lenses differing in traffic settings compare **channel rows only, never
   totals**. Disagreement makes it a watch or a test. The tie-breaker
   **outranks pacing** in the call budget (`../briefing/SKILL.md`) and must share the
   session basis's revenue setting (otherwise it needs the customer's yes,
   step 0); with none, the verdict stays a watch or a test.

## 3. Selection rules (per question)

- **Money verdicts:** a lens keyed to the **revenue-bearing** event, over **at
  least one full sales cycle**, on dates past it (else provisional, never called settled). Until one is saved,
  the generic cycle is stated once per session (`../briefing/references/b2b-window.md`).
- **Volume and pacing:** **leading** events (demos, deals entering the
  pipeline, orders), never won revenue in B2B.
- **Payback:** only a **spend-forward** lens (the look-forward rule for cohorts in `../../always-on.md`); with none,
  skipped and the gap named.
- **Tracking health:** the primary event's untraced share, last complete
  month; the won-revenue share from the verdict read.

**Posture (the ask-then-write rule in `../../always-on.md`).** A basis the brain chose is **announced** when
adjusted; one the human chose is **asked** about before it changes, and
attributed as theirs.

**Semantic choices the data cannot settle:** pick the better candidate, state
the assumption with its reason, invite correction. Questions the data cannot
answer stay questions.

## 4. The lens-gap protocol

1. **Say so in plain words** ("I can't count new-business deals entering your pipeline").
2. **Use the nearest workaround and name its distortion.**
3. **Specify exactly the lens to create** in an **admin hand-off block**, the
   one surface allowed to name views and events: what to change so the event
   can be counted, the view to create (copied from an existing view, only the
   named setting changed), the dates to check, and the empty read's link. The
   item ends: "If you want the exact steps in Attribution, ask me."

> Please make the <event> event carry <the field the scope filters on>, so
> that the <scope> filter can count it. Then create a saved view copied from
> "<existing view>", changing only the conversion event to <event>. Check it
> returns data for <dates>. The equivalent read today returns zero (report
> link [Rn] above).

## 5. The period framework

Every money claim carries its timeframe; comparisons name both periods. All
date arithmetic goes through the code tool.

| Question | Natural period | Settling rule | Plain phrasing (shape) |
|---|---|---|---|
| Pacing | DTC: last complete 7 days vs prior 7. B2B: last 4 complete weeks vs prior 4, on leading events (demos, deals entering the pipeline), never won revenue | Recent window provisional within the settling horizon or cycle | "<n> demos in <four weeks> against <m> in the four weeks before." |
| Channel verdict | At least one full cycle: B2B the last full quarter, DTC the last 30 settled days (The study window, below). Load-bearing verdicts are checked across lenses | Tail excluded, or flagged if included | "Last full quarter (<dates>); the last month's spend mostly hasn't closed yet." |
| Pipeline volume / cost per opportunity | Last full month or quarter | Short (days) | "About <n> deals entered your pipeline last quarter." |
| Payback | Spend months compared at the same age, on the spend-forward lens | Young months flagged, never failed. Empty months are diagnosed, never read as failure | "Every month from <month> to <month> earned back its spend; <month> is one month in." |
| Spend tolerance (folded into payback) | Same | Only when the served summary shows months paid back | "Spending ahead of first-month revenue has paid off here. Each month <range> earned back." Otherwise: "not yet". |
| Test | Its own window: the start (detected or prescribed) to the re-check, same basis | Duration of at least one cycle | "Judged <re-check date> against the quarter before." |
| Seasonal | Year over year where 13+ months of history exist, otherwise said | (none) | "This October against last October." |
| Calendar ask | As asked, tail flagged, comparison offered | Tail flagged | "<month> so far; the last two weeks are still settling." |
| AI-assistant trend | Month by month, longest history | Small numbers flagged | "<n> visits last quarter, too few closed deals to judge." |
| Tracking health | Last complete month, primary event; won-revenue share from the verdict read | Above threshold, tracking leads the action box | "About <share> of <month>'s demos arrived with no trace." |

**The dual frame.** Report in calendar periods (with settling flags); judge by
spend months. Each briefing teaches the difference once, in its data section:

> Calendar months tell you what happened in a month; spend months tell you
> what that month's spend eventually earned. I report in the first and judge
> by the second.

## 6. Where the reasoning lives

Lens, period and the one-clause reason go in the read's **audit line**
(`../../output-formatting.md`, Audit line); the surface states the choice in plain
language ("measured over a full sales cycle, roughly 90 days").

## The study window

One definition for the briefing, dashboard, recap and scheduled runs; no skill
names the main read's window in its own words.

- **Ecommerce, the settled window:** the **30 days ending the settling horizon
  before the session's as-of date** (settling horizon: the setting, 7 days
  generic; as-of date: `../orientation/SKILL.md`, The session's as-of date). Said
  as "the settled 30 days" with its dates.
- **B2B, the last full quarter:** the **last full calendar quarter before the
  session's as-of date**, for the briefing, dashboard and channel verdicts
  alike. Said as "the last full quarter" with its dates. Figures from deals
  younger than **your sales cycle** (the setting, 90 days generic) are labeled
  **"still maturing"**, never pushed out of the window. B2B says "your sales
  cycle" where ecommerce says "settling horizon".
- **The prior window:** the 30 days before (B2B: the quarter before).
- **The recent-change read:** the last 14 complete days against the 14 before.
- **The calendar-month charts:** the last six full calendar months.
- **The same period last year:** the window's dates a year back.

### Computed, not reasoned

Dates are never worked out in the model's head. **At the start of the
session's first analysis (and in a scheduled run)** the brain calls
`get_brain_windows` with `as_of` (the session's as-of date), `brain` and
`horizon_days` (the settling horizon in force, or your sales cycle on B2B),
once, on every surface. It returns the as-of date, the horizon, the window,
the prior window, the recent-change pair, the year-ago pair (ecommerce: 364
days back, Monday against Monday; B2B: the same quarter last year) and the six
calendar months; **every read in the session uses those returned dates** (a cohort or paths
read: the six calendar months, first day to last, always passed; never a tool's default). Its
last line is **the window line**, word for word:

`window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)`

(B2B: "sales cycle <n> days" in place of "horizon <n> days"). The briefing's
study audit and the page's appendix carry it; the dashboard's data file holds
it (`meta.window_line`) and the renderer refuses a page whose window line
differs from its own dates.

**With no window tool** (`get_brain_windows` not offered, or still failing
after one retry; the session's code tool does not stand in), the window line
reads "window: not calculated (no window tool)", and **before reading** the
brain proposes the dates by definition and as-of date, labeled not calculated,
and reads only on dates the customer confirms or gives; until then, any question gets the dates question, not a read. A scheduled run reads
nothing on dates it was not given: its summary says the window tool was
missing and the next chat will run the study.

### One window, so the reads are shared

A session runs each of these once: **the main read** (every channel and
campaign row of the window), **the comparison** against the prior window,
**the recent-change read** and **the presence check**. A page after a briefing
**reuses** them, never re-runs them on other dates and never corrects a
briefing's verdict from another window. Its audit line names the reads reused
("reused from the briefing: R1, R2, R5, R6") and the appendix marks each
"reused from the briefing".
