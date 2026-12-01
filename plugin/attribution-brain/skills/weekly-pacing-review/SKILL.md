---
name: weekly-pacing-review
description: A weekly check-in on marketing performance - the last seven days against the seven before, both date ranges named, with spend, revenue, profit, visits and conversions and the days still settling flagged; also the morning check and the Monday summary. Use it for "how did last week go," "weekly pacing review," "what's the week look like vs last week," "show me this week vs prior," "morning check." Do not use for the whole picture, which the briefing gives.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_comparison mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "dtc-ecommerce"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_comparison, get_dashboard_report"
---

# Weekly Pacing Review

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view note:** on a look-forward view, the forward rules are the
> no-semantics rule's (`../../always-on.md`).
> See `../../look-forward-attribution.md` before explaining a forward-view
> result or anomaly.
>
> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, and only when that
> view's attribution type is forward (the parameter-pool rule); never take it
> from a header or assume it. `date_range` or missing: read as usual.
> `lifetime`: never narrate the rows-vs-collected gap as missing, lost or
> unattributed revenue (it is credit held by visits outside the range); never
> round fractional conversion counts into "N orders" or "closed N deals"; say
> that conversions dated before the range are excluded. Any other value: say
> the served value is unexpected and its meaning unverified, check the vendor
> changelog, and read with Date range behavior plus that disclosure
> (`../../look-forward-attribution.md`, sections 5 and 9).

## What this skill does

Side-by-side comparison of the last 7 days against the prior 7 days at
the project's top-of-funnel: total spend, visits, conversions, revenue,
and profit, plus movers by channel. Frames the readout as
"what / so-what / now-what" per the DTC methodology.

The topline is a **hybrid with per-metric provenance** (Decision ①):

- **Spend, Revenue, Profit** deltas — plus the top profit gains/drops and
  any sign-flips — are read from **`get_dashboard_comparison`'s server
  `## Summary` block**. These are **Attribution-warranted** (
  lead with the server Summary; do not re-rank or re-sum). The comparison
  omits a Visits column and carries no Conversions in its Summary totals,
  so it cannot supply those two.
- **Visits and Conversions** deltas are computed by the **code-execution
  tool** over the two windows' `get_dashboard_report` Total rows, and
  labeled **the brain's calculation (the buyer validates)** — the inputs read and the
  operation run are shown so the buyer can audit (permitted
  source 2; `../../no-math-discipline.md`). This is the no-math staging pilot,
  now scoped to exactly this Spend/Visits residual.

The model never does the subtraction or division itself — not for the
warranted metrics (the server did it) and not for the brain's calculations
(the code tool does it). **Provenance is labeled per metric** so the buyer
sees which deltas Attribution warrants and which the brain computed.

**Warranted ≠ basis-sound.** A server-warranted delta computed over a
still-maturing recent window is warranted but not basis-sound. So the
three-state maturity gate (below) governs the presentation of **every**
delta *regardless of provenance* — a warranted Spend delta over an unsettled
window is withheld or flagged exactly as a calculated Visits delta would
be. Attribution warranting a number does not make the window mature.

Both the comparison and the two dashboard reads are **dashboard-basis**
(fractional multi-touch credit), so combining them is **same-basis — NOT a paths-rule hazard** (that rule bars mixing paths whole-journeys
with dashboard credit; nothing here touches paths).

## When to trigger

- The user asks for a weekly pacing review, weekly check-in, week-over-
  week comparison, or "how are we tracking this week."
- A natural cadence prompt at the configured `weekly_review_day`
  (default Monday).

Do NOT trigger:

- For drill-down questions ("which campaigns lost money this week?") —
  that's `profit-leak-finder`.
- For period-over-period questions at other cadences (month-over-month,
  quarter-over-quarter). This skill is wired to 7-vs-7 specifically.
- For "what does this look like under a different attribution model"
  questions standalone — that's `pick-attribution-model`'s territory,
  consulted by this skill if the user names a model.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_comparison` — called **once**, with explicit A/B windows
  (`start_a`/`end_a` = current, `start_b`/`end_b` = prior). Supplies the
  **warranted** Spend/Revenue/Profit deltas, top gains/drops, and sign-flips
  from its server `## Summary`. It is **async**: its `started report polling`
  URL(s) pass through **verbatim**.
- `get_dashboard_report` — called **twice**, once per window
  (`current_window`, `prior_window`), on the **same explicit A/B windows**
  passed to the comparison, so all three reads align to the same periods.
  Supplies the two Total-row values (**Visits, Conversions**) the comparison
  omits.
- For the **Monday summary** only: `get_dashboard_comparison` **once more**,
  current window against the same seven weekdays a year earlier (the Monday
  summary, below).
- The **code-execution tool** — computes the Visits/Conversions week-over-week
  deltas over the two periods' MCP-read Total values. The skill never does the
  arithmetic itself; the tool does, with inputs shown. See
  `../../no-math-discipline.md` (permitted source 2).
- May consult `get_project_context` if project context isn't already
  visible in this conversation (bias toward the redundant call per
  `../orientation/SKILL.md`). The maturity labeling (step 11) uses the
  `conversion_settling_days` config field — a forward assumption, not a
  tool value.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to the MCP. Reads:

- `default_view_id` — passed as `view_id` to all three calls.
- `primary_attribution_model` — passed as `attribution_model` (the comparison
  applies it to BOTH sides; the two dashboard reads use the same value).
- `primary_conversion_event` — passed as `conversion_event_name`.
- `conversion_settling_days` — the forward conversion-settling assumption
  (how long after a window closes its attributed numbers keep firming up).
  Used by the maturity labeling (step 11), distinct from the backward
  attribution `lookback_window`. If still defaulted, the skill discloses
  the reliance when it labels a delta provisional. Per the loud-defaults rule in `../../config-resolution.md`.
- `alert_variance_threshold` — the percent move worth escalating. Compared
  against a **code-computed** or **server-warranted** percent delta (never
  against a delta the model worked out). Per the loud-defaults rule, if still
  defaulted, the skill discloses the reliance.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. The **topline reads the server `## Summary`** (authoritative —
  not double-counted), so it needs **no** exclusion; the **movers** (step 14)
  walk the comparison's channel rows and **exclude** declared rollups
  (`../../no-math-discipline.md`). If empty, note none is excluded.

Per the loud-defaults rule, any threshold still carrying its "Generic DTC
default" loud marker is disclosed in the output. The default-reliance
rule is canonical in `../../output-formatting.md`; this skill inherits it.

## Protocol

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

### Window derivation (transparent, not hidden)

The skill resolves two 7-day windows from a single **as-of date**:

```
as_of            = <today, or user-provided YYYY-MM-DD>
current_window   = [as_of - 6 days,    as_of]            (7 days inclusive)
prior_window     = [as_of - 13 days,   as_of - 7 days]   (the immediately preceding 7 days)
```

This is the only date math done by hand, and it is bounded; it **must be
made visible** in the output via the transparency check (step 9). An
off-by-one or timezone error surfaces as a mismatch between the windows
the skill claims to compare and the date headers the tools echoed back. The
skill states both windows in plain English ("Comparing **<current_start>
to <current_end>** against **<prior_start> to <prior_end>**, as-of
**<as_of>**.").

### Steps

1. **Establish project context.** Consult `../orientation/SKILL.md`'s
   protocol — reuse `get_project_context`'s result if already visible in
   this conversation, otherwise call it again (bias toward the redundant
   call). Pull project name, default view, available channels, and the
   attribution `lookback_window`.

2. **Resolve the conversion event.** Consult `../pick-conversion-event/SKILL.md`.
   For pacing questions this collapses to `primary_conversion_event`.

3. **Resolve the model.** Consult `../pick-attribution-model/SKILL.md`. If
   the user named a model, use it; otherwise use
   `primary_attribution_model` from config.

4. **Resolve the as-of date.** Default: today (in the project's
   timezone, per `get_project_context`). The user can override.

5. **Derive the two windows.** Per the rule above. Compute them by hand
   (bounded date arithmetic); do not call a tool for this. Make them
   visible (step 9).

6. **Call `get_dashboard_comparison`** with explicit
   `start_a`/`end_a` = `current_window` and `start_b`/`end_b` = `prior_window`,
   plus resolved `view_id`, `attribution_model`, `conversion_event_name`.
   Pass explicit A/B windows (never rely on B's previous-equivalent default)
   so the comparison's two periods align exactly with the two dashboard reads.
   **Surface its `started report polling` URL(s) verbatim**
   — never suppress or summarize them; they are the buyer's audit trail.

7. **Call `get_dashboard_report` for `current_window`** and again for
   `prior_window` — the **same explicit `start`/`end`** used in step 6, same
   `view_id` / `attribution_model` / `conversion_event_name`. These two reads
   exist solely to supply **Visits** and **Conversions**, which the
   comparison omits.

   > **Parameter alignment — read before editing.** Keep ALL THREE calls on
   > the same explicit windows derived from one as-of. Mixing a
   > `date_preset` on one call with explicit dates on another invites the
   > server to resolve windows against different reference points and breaks
   > the step-9 transparency check.

8. **Read the warranted topline from the comparison `## Summary`**
   (— lead with the Summary; never re-rank or re-sum its
   rows). Extract the **Spend, Revenue, Profit** Total deltas (and the
   Profit Δ%), plus the **top profit gains**, **top profit drops**, and any
   **profit sign-flips**. These are **Attribution-warranted**.

   > **Presentation quirk — state the direction explicitly**.
   > The Summary's arrows read **baseline → subject (B → A)**
   > ("\$123,400.00 → \$73,500.00"), while the table columns are ordered
   > **A then B**. Say which is which in the output rather than assuming the
   > reader infers it; the Δ is always **A − B** (subject minus baseline).

9. **Transparency check (the off-by-one tripwire).** The comparison header
   echoes `A=<start_a>→<end_a> vs B=<start_b>→<end_b>`, and each dashboard
   response's header echoes its range. Compare all three to the windows the
   skill computed in step 5. If any mismatches, **stop and surface the
   mismatch** — do not press on with potentially wrong windows. If they
   match, quote the tools' echoed headers (not the skill's computed dates).

10. **Read Visits and Conversions from the two Total rows (Attribution-
    warranted).** From each `get_dashboard_report` response, extract the
    bolded `**Total**` row's Visits and Conversions. These period values are
    read directly from the MCP — Attribution-warranted, no computation.

11. **Basis-soundness gate — maturity LABEL (three states), BEFORE any
    delta, warranted or the brain's calculation** (`../../no-math-discipline.md`, the
    look-forward reading rules). Warranted ≠ basis-sound: the maturity gate
    applies to **every** delta regardless of provenance. A week-over-week
    delta pairs two windows; the recent (current) window is the binding
    constraint, because the prior window is older and at least as settled.
    Attribution keeps crediting conversions for a while after a period
    closes, so a just-closed window's numbers are not yet final. Read
    **`conversion_settling_days`** from config — the FORWARD settling
    assumption (how long after a window closes its attributed numbers keep
    firming up), distinct from the backward `lookback_window`. Let
    `age = as_of − window_end` (days). Label the **current** window:

    - **Incomplete** — the window has not fully closed (its last day has
      not elapsed in real time; e.g. it includes the live current day, or
      `window_end` is on/after today). → **Withhold every delta**, warranted
      and calculated alike. Show both raw Total values and the Summary
      totals, mark the recent one **incomplete**, state the period has not
      closed yet, and offer to re-run once it has. No delta, no magnitude.
    - **Provisional (complete but still settling)** — the window has closed
      but `age < conversion_settling_days`. → **Show the deltas**
      (warranted from the Summary; the brain's calculation from step 12), and
      **label them provisional**: state the recent window is still settling
      and the figures will firm up over roughly the next
      `conversion_settling_days` days. If `conversion_settling_days` still
      carries its Generic DTC default marker, **disclose the reliance**
      ("the default 7-day settling horizon, which you haven't customized").
    - **Settled** — the window has closed and
      `age ≥ conversion_settling_days`. → Show the **clean (settled)**
      deltas, no provisional caveat.

    The pair inherits the current window's label; it applies uniformly to
    the warranted Spend/Revenue/Profit deltas and the calculated
    Visits/Conversions deltas. If `conversion_settling_days` is unavailable,
    be conservative: treat the recent window as **provisional** and say so.

12. **Compute the Visits and Conversions deltas with the code-execution
    tool** (for both show states — provisional or settled; skip only when the
    current window is **incomplete**, per step 11). The model does **not**
    subtract or take percentages in its head. Pass the two periods' MCP-read
    Total Visits and Conversions to the code-execution tool and have it
    compute, per metric:
    - `absolute_delta = current − prior`
    - `percent_delta  = (current − prior) / prior × 100` — guard
      `prior == 0` → report `n/a (prior is 0)`, do not divide.

    **Show the inputs read and the operation run** — echo the exact current
    and prior values fed in and the formula, so the buyer can audit.
    **Label these two deltas the brain's calculation (the buyer validates).** The
    Spend/Revenue/Profit deltas stay **Attribution-warranted** (from the
    Summary, step 8) — do not recompute them. Never present a delta whose
    arithmetic the model did itself.

13. **Threshold comparison.** Compare each **code-computed** or
    **server-warranted** `percent_delta` against `alert_variance_threshold`.
    The comparison (greater/less) is a comparison of two known numbers and
    is allowed; the percent deltas themselves are warranted (step 8) or
    the brain's calculation (step 12), never worked out in the model's head. If
    `alert_variance_threshold` still carries its default marker, the skill
    discloses the reliance.

14. **Top movers by channel (from the Summary; direction words for the
    rest).** Lead with the comparison Summary's **top profit gains / drops /
    sign-flips** (warranted — do not re-rank). When
    presenting channel-level movement beyond the Summary, walk the
    comparison's channel rows and **exclude channels declared in
    `manual_rollup_channels`** — a rollup re-slices spend already counted
    under a real channel and would surface as a phantom mover
    (`../../no-math-discipline.md`); the Summary topline is server-computed and
    needs no exclusion. If `manual_rollup_channels` is empty, note none is
    excluded. State per-channel movement in **direction words** (the server
    ΔProfit is warranted and may be quoted; the model states no magnitude it
    computed itself). The Summary's top gains and drops carry the first-use
    label "(computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard)" unless the report's own "Not in the Attribution
    dashboard:" note leaves them out (`../../output-formatting.md`, Figures not shown in the Attribution dashboard). If a channel is absent from one period, surface that
    ("not present in the prior window"), never fill with `\$0`.

15. **What / so-what / now-what framing.**
    - **What** — the side-by-side topline with per-metric provenance
      (warranted vs the brain's calculation), labeled **settled** or **provisional**
      per step 11 — or, when the current window is **incomplete**, the raw
      side-by-side with deltas withheld.
    - **So what** — the qualitative read.
    - **Now what** — one specific next step (NOT filler).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md` (recalibrated): the ban is on
**model-invented** numbers, not on derived metrics computed by a
trustworthy source.

- Each period's Total and channel rows, and the comparison Summary's
  deltas, are **read verbatim** from the MCP (Attribution-warranted). The
  model never adjusts, rounds, re-ranks, or re-sums them.
- The Spend / Revenue / Profit deltas are **server-computed** (read from the
  comparison Summary). The model does **not** recompute them from the two
  dashboards — a re-derived total is a model-invented number ().
- The Visits / Conversions week-over-week deltas (absolute and percent) are
  **computed by the code-execution tool**, with the inputs and operation
  shown, and labeled **the brain's calculation (the buyer validates)**. The model
  never does the subtraction or division itself — not even "simple" ones.
- **Basis-soundness:** no delta on a still-maturing recent period (the
  immaturity trap), warranted or calculated — warranted ≠ basis-sound;
  when maturity can't be assessed, be conservative and withhold. Computability
  is not meaningfulness.
- Comparing or sorting two read values (direction words, threshold calls) is
  allowed; producing a magnitude by hand is not.
- Absence is surfaced ("not present in the prior window"), never filled with
  `\$0` or an estimate.
- The only by-hand arithmetic is the bounded **window derivation** (step
  5), made transparent by the step-9 tripwire and the literal quoting of
  the tools' echoed date headers.
- **All-zero reads are a data question** (`../../zero-result-protocol.md`): if a window comes back all-zero / all-`—`, diagnose the
  read (event, window, view) before concluding, state a true zero is possible,
  and never narrate zero as a clean finding.

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
the label (and the warranty, the canonical boundary, once per session in its
fixed position, `../../output-formatting/warranty-boundary.md`, Warranty boundary; there is no
adapted form), then the reads with their links and audit lines, then the
headline and the data, then what it means, then **what to do: the action
box**, then the standing lines, then "Next:". The box comes after the data it
rests on, never above it. The box is 3–5 imperative bullets: each headline a pure imperative with
**no numbers**, an italic justification below it (evidence with **at most one
number**, a **confidence grade** where the call isn't certain, and the
**trigger** that would change it), tracking first whenever the untraced share
is above the alert line (the register rule in `../../always-on.md`). Sub-floor observations stay
**out** of the box — fenced after it as watching-not-acting.

Per `../../output-formatting.md`, with this structure. **Settled** path:

```
Analysis: weekly pacing review

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

[Open this read in Attribution](<comparison URL(s) — passed through verbatim>)
Audit: get_dashboard_comparison + get_dashboard_report (per window) · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · A <current_start>→<current_end> vs B <prior_start>→<prior_end> · as-of <as_of> · why: <lens and period reason>

Comparing **<current_start> to <current_end>** (current, = A)
against **<prior_start> to <prior_end>** (prior, = B),
as-of **<as_of>**.

### What — the topline (source per metric)
| Metric        | Current (A) | Prior (B) | Change $ / Change % | Source     |
| Spend         | <A>         | <B>       | <abs>/<pct> | Attribution-warranted (comparison Summary) |
| Revenue       | <A>         | <B>       | <abs>/<pct> | Attribution-warranted (comparison Summary) |
| Profit (loss) | <A>         | <B>       | <abs>/<pct> | Attribution-warranted (comparison Summary) |
| Visits        | <A>         | <B>       | <abs>/<pct> | the brain's calculation                    |
| Conversions   | <A>         | <B>       | <abs>/<pct> | the brain's calculation                    |
(Summary arrows read B → A; change = A − B, stated explicitly.)

Where the changes come from: Spend/Revenue/Profit changes are **Attribution-warranted**,
read from get_dashboard_comparison's server ## Summary (not recomputed).
Visits/Conversions changes are **the brain's calculation** (current − prior,
and (current − prior)/prior × 100, over the two warranted Total rows —
inputs shown below). Validate before acting.

Inputs (the brain's calculation): Visits <A> − <B>; Conversions <A> − <B>.

### What — top movers (from the server Summary; not re-ranked)
- Top profit gains (B → A) (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard): <from Summary>
- Top profit drops (B → A): <from Summary>
- Flipped between profit and loss: <from Summary, or "none this period">
(Channel movers beyond the Summary leave out declared summary channels.)

### So what
<One short paragraph naming the qualitative read.>

### Now what
Next: <one specific next step>.
```

**Three label states** (per step 11, keyed on the current window, applied to
every delta regardless of provenance):
- **Settled** — the table above with the Δ columns shown clean.
- **Provisional** — the **same table, Δ columns shown**, but a line states
  the recent window is still settling and will firm up over roughly the next
  `conversion_settling_days` days. If `conversion_settling_days` still carries
  its default marker, disclose it ("the default 7-day settling horizon, which
  you haven't customized").
- **Incomplete** — **omit the Δ columns**; present both raw values (and the
  Summary totals) with the recent one marked `(incomplete)` and a line stating
  the period has not closed yet, so deltas are withheld until it does.

If `alert_variance_threshold` still carries its Generic DTC default
marker, append: *"Direction/threshold calls reflect the default 15% alert
threshold (which you haven't customized)."*

## The Monday summary

Read `../weekly-pacing-review/references/monday-summary.md` (The Monday summary; Asked for it, it runs) when the first message is the Monday summary line, or the customer asks for the Monday summary or the morning check.

**The offer elsewhere.** The briefing's close (DTC) and this skill's own close
offer the schedule once per session, as a statement, never as a promise to
send anything:

> I can run a morning check for you every weekday, and a weekly briefing, on a
> schedule in the Claude app; say the word and I will set it up.

**Route-aware.** That is the line where the session has the
Claude app's scheduling tool (a yes takes the create-on-yes path below).
Without it, the same line ends "; ask me and I will give you the steps."
One line either way; never only the how-to ask in a
chat that can create the task. **Never for a task that exists:** once this session has listed the tasks (a
set-up ask, or a setting change, `../../settings.md` section 3) and found one
for this project, the line says what exists instead ("You already have the
morning check and the weekly briefing; they will use these settings from
their next run.").

Read `../weekly-pacing-review/references/scheduled-tasks.md` (When they ask to set it up; Show, then wait for yes; No scheduling tool: the steps) when the customer asks to set up, change or list a scheduled task, or says yes to a task change the brain showed, or the first message is the weekly-briefing prompt (its page and its last line, step 4).

Read `../weekly-pacing-review/references/morning-check.md` (The morning check (a scheduled run)) when the first message is the morning-check prompt, the customer asks for the morning check, or a scheduled run has a due re-check to settle (What is due).

Read `../weekly-pacing-review/references/scheduled-run.md` (The week a scheduled run reads; The last line of every scheduled run; The push) when the first message is one of the brain's scheduled prompts or the Monday summary line, or you run the morning check.

## Closing

End with **one specific next step** in the Now-what stanza. Examples:

- *Next: run `profit-leak-finder` against the same window to identify
  which campaigns, ad sets and keywords are dragging Profit (loss) down.*
- *Next: re-run this once the current window has settled past the
  look-forward horizon, for a final (non-provisional) delta.*
- *Next: confirm the spend movement against the platform UIs before
  Wednesday's standup.*

Never close with filler.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "How did last week go?"
- "Weekly pacing review."
- "Show me this week vs last week."
- "Where are we tracking week over week?"
- "Run the weekly check-in."
