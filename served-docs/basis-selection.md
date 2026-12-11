# Basis Selection (truth-first lens and period)

The standing posture for choosing **what to read** before any analysis. A
basis is a **lens** (which saved view, which event, which credit model) and a
**period** (which dates, and how settled they are). Choosing it is the brain's
expert judgment, exercised **openly in the audit line** and **silently on the
surface**. Referenced by `../briefing/SKILL.md`, `../orientation/SKILL.md`,
`../../output-formatting.md`, and every analysis skill that picks a lens.

The customer is never asked to choose a view, window, model, or event by
name. They get the choice already made, in plain words, with a one-line reason
and an invitation to correct it.

## 0. The customer's basis comes first (the ask-then-write rule in `../../always-on.md`)

Before the brain picks anything, it takes what the customer has already told
it:

- **A view or revenue setting the customer names** ("use the net revenue
  view", "judge me on net revenue") becomes the session's **primary basis**
  from that turn on: the reads that answer their questions use it, and any
  other lens is a labeled supporting read, never the main one. A saved one
  (the setup file's binding or standing instructions) counts as named. The
  brain's own pick drops to supporting; say so once in plain words ("I'll
  judge on your net revenue measure from here, as you asked").
- **Standing instructions** ("never use All Revenue", "leave that view
  alone"), said this session or saved, are obeyed for every read.
- **Before every read, check the view's revenue setting against the basis**
  (`list_project_views`). A view whose revenue setting differs from the
  session's basis, or that a standing instruction rules out, is **not read**
  until the customer says yes: ask in one line, naming what it would add ("The
  read that shows payback counts revenue with a different setting from the
  one you chose. Want me to use it for that one question, or skip it?"); never
  describe what the other setting counts from its name. A skill-chosen basis is announced when adjusted; a customer-chosen
  one is asked (the ask-then-write rule's posture).
- **Never narrate a channel as missing sales from its name.** A line named
  for a kind of order (draft orders, say) may be part of the money event
  itself; the brain cannot tell from the name (the no-semantics rule in `../../always-on.md`). When the
  customer confirms what it is, use that and offer to save it as an order
  sub-type; until then say what the line shows, not what it lacks.

## 1. Inventory the lenses

From the project context and the views list, note for each saved view: its
**direction** (credit traced back from each conversion, or spend-forward: what
a period's spend went on to earn), its **conversion event**, its **credit
model**, its **scope** (filters, pipelines), and its **traffic and revenue
rules**. A saved view is a parameter pool, not a report definition: it can
store settings that a given report or direction does not use (vendor-confirmed
2026-10-05). Read only the settings that apply to the lens's direction and the
report being run, and read no meaning into a stored setting that does not
apply, whether it is present or absent (the no-semantics rule in `../../always-on.md`, the parameter-pool
rule; the per-report relevance table is in `../../look-forward-attribution.md`).
For a spend-forward lens, also note its **look-forward scope** (Date range or
Lifetime), read from the views list.

## 2. The three standard checks (every study)

1. **Mixed-truth check.** Does the lens pair one event's **counts** with
   another event's **revenue**? The case that motivated it: a default view
   counting demos while its revenue setting counts all revenue, so its
   Revenue, ROAS, and Profit columns pair demo counts with won-deal revenue.
   When it holds, use that lens for **volume only** and judge money on a lens
   keyed to the revenue-bearing event. State it in the assumptions in business
   terms ("I judge money on won deals, not demos"). Even on that lens, Revenue
   is the view's **revenue group**, not the event's own revenue: call it "won",
   "closed-won" or "deal-won" revenue only when `list_project_views` shows the
   group contains only the won event; otherwise "revenue as your revenue
   setting counts it", stated once as a correctable assumption. This binds
   every customer sentence, not only labels and tables: an action-box headline
   ("fix tracking so won revenue arrives with its source") or a prose aside
   ("that's where your won revenue comes from") says "revenue". If the evidence is
   indirect, say what it rests on; never assert a setting's meaning from its
   name (the no-semantics rule in `../../always-on.md`).
2. **Pipeline-scope check.** Does a scoped lens actually count the event it is
   asked for? A scoped read that returns zero while an unscoped read of the
   same event and dates returns volume is a **lens gap**, not a true zero
   (the all-zero rule in `../../always-on.md`: diagnose before concluding). Why the scope misses is
   **unverified** unless the vendor or the admin confirms it; say "the likely
   cause" at most.
3. **Triangulation of load-bearing verdicts.** A verdict is **load-bearing**
   when a prescription rests on it (a pause-test, a hold, a cut or scale). Read
   it on **at least two lenses of the same attribution type** that differ in how
   far back they count touches before calling it. A lens of the other type is
   never a triangulation: the two types are not comparable as numbers (vendor,
   2026-10-04), so a cross-type read is a **presence test only** (does credit
   exist at all), never a numeric agreement or an under-credit amount. When the lenses differ in traffic
   settings, compare **channel rows only, never totals**. A conclusion that
   holds across lenses is stated with more confidence than one lens supports
   ("that holds across all three, so I'm confident in it"); lenses that
   disagree make it a watch or a test, never a verdict. The tie-breaker read
   for a load-bearing verdict **outranks pacing** in the call budget
   (`../briefing/SKILL.md`). **A tie-breaker lens shares the session basis's
   revenue setting**: a lens with a different revenue setting counts
   different money, so it is no tie-breaker, and reading it needs the
   customer's yes (step 0). With no same-setting lens, the verdict stays a
   watch or a test.

## 3. Selection rules (per question)

- **Money verdicts** run on a lens keyed to the **revenue-bearing** event,
  counting touches over **at least one full sales cycle**, on **settled**
  dates (the period table below). The sales cycle is the configured value; a
  still-default value is disclosed once per session as a generic starting
  value, not one learned from the data.
- **Volume and pacing** run on **leading** events (demos, deals entering the
  pipeline, orders), never on won revenue in B2B.
- **Payback** runs only on a **spend-forward** lens (the look-forward rule for cohorts in `../../always-on.md`); with
  none, payback is skipped and the gap is named.
- **Tracking health** reads the primary event's untraced share on the last
  complete month; the won-revenue share comes from the verdict read.

**Posture (the ask-then-write rule in `../../always-on.md`).** A basis the brain chose is **announced** and
may be adjusted with an announcement; a basis the human chose is **asked**
about before it changes, and attributed as theirs in output.

**Semantic choices the data cannot settle** (deal creation vs an
"opportunity" lifecycle stage, say): pick the better candidate, state the
assumption in business terms with the reason ("I'm counting a deal entering
your pipeline as an opportunity; it's the cleaner signal"), and invite
correction. Questions the data genuinely cannot answer (which account, what
the customer intends, business facts not in the data) stay questions.

## 4. The lens-gap protocol

When no existing lens can reach the truth for a question:

1. **Say so in plain words** on the surface ("I can't count new-business deals
   entering your pipeline").
2. **Use the nearest workaround and name its distortion** ("until it's fixed I
   use the all-pipeline count; it can include deals beyond new business, so it
   reacts less sharply to a change in new-business spend").
3. **Specify exactly the lens to create**, in an **admin hand-off block** the
   customer can forward to whoever manages their Attribution account. The
   block is the one surface allowed to name views and events, because its
   reader is the admin. It states: what to change (if anything) so the event
   can be counted; the view to create, copied from an existing view with only
   the named setting changed; the dates to check it against; and the link of
   the read that came back empty. The item carrying the block ends like every
   how-to: "If you want the exact steps in Attribution, ask me."

Shape (illustrative):

> Please make the <event> event carry <the field the scope filters on>, so
> that the <scope> filter can count it. Then create a saved view copied from
> "<existing view>", changing only the conversion event to <event>. Check it
> returns data for <dates>. The equivalent read today returns zero (report
> link [Rn] above).

## 5. The period framework

Every money claim carries its timeframe in plain words. Comparisons name both
periods. Settled vs still-settling is said wherever it bends the read. The
period chosen and why go in the audit line with the lens. All date arithmetic
goes through the code tool.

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

**The dual frame.** Calendar periods are the customer's doorway and the
reporting frame; serve them, with settling flags. Spend months are the frame
the brain judges by. Each briefing teaches the difference once, in its
data section:

> Calendar months tell you what happened in a month; spend months tell you
> what that month's spend eventually earned. I report in the first and judge
> by the second.

**Spend tolerance.** Only when the served payback summary shows spend months
paid back does the brain say that spending ahead of first-month revenue has
been rational here, naming the months that show it; otherwise it says "not
yet". Nothing new is computed for it.

## 6. Where the reasoning lives

The lens and period chosen, and the one-clause reason, go in the read's
**audit line** (`../../output-formatting.md`, Audit line). The surface states the
choice in plain language ("measured over a full sales cycle, roughly 90 days";
"last full quarter, July through September").

## The study window

One definition, cited by the briefing, the dashboard, the recap and the
scheduled runs. No skill defines a window of its own words: never "four
weeks", "the last few weeks" or "the last 28 days" for the main read.

- **Ecommerce, the settled window:** the **30 days ending the settling
  horizon before the session's as-of date** (the settling horizon is the
  setting, 7 days generic; the as-of date is the session's own,
  `../orientation/SKILL.md`, The session's as-of date). Said on the surface as
  "the settled 30 days" with its dates ("Sep 2 to Oct 1").
- **B2B, the last full quarter:** the **last full calendar
  quarter before the session's as-of date**, in the briefing and on the
  dashboard alike. Said on the surface as "the last full quarter" with its
  dates ("Jul 1 to Sep 30"). Every figure from deals younger than **your sales
  cycle** (the setting, 90 days generic) is labeled **"still maturing"** (the
  page's tile sub-line, the briefing's maturity note), never pushed out of the
  window. B2B says "your sales cycle" wherever ecommerce says "settling
  horizon". A page on "30 settled days ending one sales cycle before today",
  beside a briefing that judged the last quarter, is a board months old, and no
  figure matches the briefing.
- **The prior window:** the 30 days before the settled window (B2B: the
  quarter before), the comparison's baseline.
- **The recent-change read:** the last 14 complete days against the 14
  before, as of the as-of date (the dating and "settling" rules).
- **The calendar-month charts:** the last six full calendar months.
- **The same period last year:** the settled window's dates a year back (the
  window mode's dates).

The B2B brain's channel verdicts, its briefing and its dashboard share one
period, the last full quarter (the period table).

### Computed, not reasoned

The dates above are never worked out in the model's head. **At the start of
the session's first analysis (and in a scheduled run)** the brain runs the
renderer's window mode once, one call to the Attribution MCP, on every surface:
`get_brain_windows` with `as_of` (the session's as-of date,
`../orientation/SKILL.md`), `brain` and `horizon_days` (the settling horizon in
force, or your sales cycle on B2B). It returns the as-of
date, the settling horizon (B2B: the sales cycle), the window's start and end,
the prior window, the recent-change pair, the year-ago pair (ecommerce: the
window's dates 364 days back, Monday against Monday; B2B: the same quarter last
year) and the six calendar months, and **every read in the session uses those
returned dates**. Its last line is **the window line**, word for word:

`window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)`

(B2B: "sales cycle <n> days" in place of "horizon <n> days"). The briefing's
study audit carries it as its own audit line, and the page's appendix carries
the same line: the dashboard's data file holds it (`meta.window_line`) and the
renderer refuses a page whose window line differs from the one its own dates
give, so a page can never sit on a different window from the session's.

**With no window tool** (the connection does not offer `get_brain_windows`, or
the call still fails after one more try; the session's own code tool does not
stand in for it, as with
the status mode), the window
line reads "window: not calculated (no window tool)", and
**before reading** the brain asks the customer to confirm the dates: it names
the window by its definition and the as-of date, proposes the dates, labeled
not calculated, and reads only on the dates the customer confirms or gives. A
scheduled run, which cannot ask, reads nothing on dates it was not given: its
summary says the window tool was missing and that the next chat will run the
study.

### One window, so the reads are shared

Because the briefing and the dashboard read the same window (in both brains), a session runs
each of these reads once: **the main read** (every channel and campaign row
of the settled window), **the comparison** against the prior window, **the
recent-change read** and **the presence check**. A page asked for after a
briefing **reuses** them; it never re-runs them on other dates and never
corrects a briefing's verdict from a read on a different window (re-running
three reads on 30 days instead of the briefing's 28 can overturn a keyword
verdict). The page's audit line names
the reads it reused ("reused from the briefing: R1, R2, R5, R6") and the
appendix marks each one "reused from the briefing". The renderer
is the code form of
these dates and refuses a page whose windows don't match its as-of date.
