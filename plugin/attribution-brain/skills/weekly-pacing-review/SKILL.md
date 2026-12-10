---
name: weekly-pacing-review
description: A weekly check-in on marketing performance - the last seven days against the seven before, both date ranges named, with spend, revenue, profit, visits and conversions and the days still settling flagged; also the morning check and the Monday summary. Use it for "how did last week go," "weekly pacing review," "what's the week look like vs last week," "show me this week vs prior," "morning check." Do not use for the whole picture, which the briefing gives.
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
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

The last 7 days against the prior 7: spend, visits, conversions, revenue,
profit and channel movers, as what / so-what / now-what. **Per-metric
provenance** (Decision ①): Spend, Revenue, Profit deltas, top gains/drops
and sign-flips are **Attribution-warranted**, from the comparison's server
`## Summary`; Visits and Conversions deltas are **"calculated by code" (the
buyer validates)** over the two dashboard Total rows (permitted source 2,
`../../no-math-discipline.md`). **Warranted ≠ basis-sound:** the maturity
gate (step 11) governs every delta. All three reads are dashboard-basis,
**same-basis — NOT a paths-rule hazard**.

## When to trigger

- A weekly pacing review, check-in or week-over-week comparison; a cadence
  prompt on `weekly_review_day` (default Monday).

Do NOT trigger:

- Drill-downs ("which campaigns lost money this week?"): `profit-leak-finder`.
- Other cadences (month or quarter over the one before): 7-vs-7 only.
- A standalone attribution-model question: `pick-attribution-model`.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_comparison` — **once** (step 6); for the **Monday
  summary**, once more against the same weekdays a year earlier.
- `get_dashboard_report` — **twice**, once per window (step 7).
- The **code-execution tool** — the Visits/Conversions deltas (step 12).
- `get_project_context` when project context isn't already visible.

## Required configuration

Per `../../config-resolution.md` (`brain-config.local.md` overrides
`brain-config.md`). A binding field still on its template placeholder means
the brain is unbound: stop and say so, never pass a placeholder.

- `default_view_id` — passed as `view_id` to all three calls.
- `primary_attribution_model` — passed as `attribution_model` (both sides
  and both dashboard reads).
- `primary_conversion_event` — passed as `conversion_event_name`.
- `conversion_settling_days` — the forward settling assumption for the
  maturity label (step 11), distinct from the backward `lookback_window`.
- `alert_variance_threshold` — the percent move worth escalating, compared
  only against a code-computed or server-warranted percent delta.
- `manual_rollup_channels` — declared rollups, excluded from the movers
  (step 14), not from the Summary topline; if empty, note none is excluded.

Per the loud-defaults rule (`../../config-resolution.md`), a threshold still
carrying its "Generic DTC default" marker is disclosed.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter
`filter_ids`. A retry after a refused scope goes in the audit line only
(`../../output-formatting/corrections.md`, Scoped reads).

### Window derivation (transparent, not hidden)

```
as_of            = <today, or user-provided YYYY-MM-DD>
current_window   = [as_of - 6 days,    as_of]            (7 days inclusive)
prior_window     = [as_of - 13 days,   as_of - 7 days]   (the immediately preceding 7 days)
```

The only by-hand date math; made visible by the transparency check (step 9)
and stated in plain English ("Comparing **<current_start>
to <current_end>** against **<prior_start> to <prior_end>**, as-of
**<as_of>**.").

### Steps

1. **Establish project context.** Reuse `get_project_context`'s result if
   visible, else call it (`../orientation/SKILL.md`).
2. **Resolve the conversion event.** `primary_conversion_event` (`../pick-conversion-event/SKILL.md`).
3. **Resolve the model.** The user's named model, else
   `primary_attribution_model` (`../pick-attribution-model/SKILL.md`).
4. **Resolve the as-of date.** Today in the project's timezone, unless the
   user names one.
5. **Derive the two windows** by hand, per the rule above.

6. **Call `get_dashboard_comparison`** with explicit
   `start_a`/`end_a` = `current_window` and `start_b`/`end_b` = `prior_window`,
   plus resolved `view_id`, `attribution_model`, `conversion_event_name`.
   Pass explicit A/B windows (never rely on B's previous-equivalent default)
   so the comparison's two periods align exactly with the two dashboard reads.
   **Surface its `started report polling` URL(s) verbatim**.

7. **Call `get_dashboard_report` for `current_window`** and again for
   `prior_window` — the **same explicit `start`/`end`** as step 6, same
   `view_id` / `attribution_model` / `conversion_event_name`.

   > **Parameter alignment — read before editing.** Keep ALL THREE calls on
   > the same explicit windows derived from one as-of; never a `date_preset`
   > on one call and explicit dates on another.

8. **Read the warranted topline from the comparison `## Summary`**: the
   **Spend, Revenue, Profit** Total deltas (and Profit Δ%), the **top profit
   gains**, **top profit drops** and any **profit sign-flips**; never
   re-ranked or re-summed.

   > **Presentation quirk — state the direction explicitly**.
   > The Summary's arrows read **baseline → subject (B → A)**, while the table columns are ordered
   > **A then B**. Say which is which; the Δ is always **A − B**.

9. **Transparency check (the off-by-one tripwire).** The comparison header
   echoes `A=<start_a>→<end_a> vs B=<start_b>→<end_b>`, and each dashboard
   response its range. Compare all three to step 5's windows. Any mismatch:
   **stop and surface the mismatch**. If they match, quote the tools' echoed
   headers.

10. **Read Visits and Conversions from the two Total rows (Attribution-
    warranted)**: the bolded `**Total**` row of each `get_dashboard_report`
    response, read directly.

11. **Basis-soundness gate — maturity LABEL (three states), BEFORE any
    delta, warranted or calculated by code** (`../../no-math-discipline.md`,
    the look-forward reading rules). The current window binds. Let
    `age = as_of − window_end` (days), against **`conversion_settling_days`**:

    - **Incomplete** — not fully closed (`window_end` on/after today). →
      **Withhold every delta**; show both raw values and the Summary totals,
      the recent one marked **incomplete**, say the period has not closed yet,
      and offer to re-run once closed.
    - **Provisional (complete but still settling)** — closed but
      `age < conversion_settling_days`. → **Show the deltas**, **labeled
      provisional**: still settling, firming up over roughly the next
      `conversion_settling_days` days. If that field still carries its
      Generic DTC default marker, **disclose the reliance** ("the default
      7-day settling horizon, which you haven't customized").
    - **Settled** — `age ≥ conversion_settling_days`. → The **clean
      (settled)** deltas.

    The label applies to every delta. If `conversion_settling_days` is
    unavailable, treat the window as **provisional** and say so.

12. **Compute the Visits and Conversions deltas with the code-execution
    tool** (provisional or settled; skipped when **incomplete**), per metric:
    - `absolute_delta = current − prior`
    - `percent_delta  = (current − prior) / prior × 100` — guard
      `prior == 0` → report `n/a (prior is 0)`, do not divide.

    **Show the inputs read and the operation run.** **Label these two deltas
    calculated by code (the buyer validates).** Never recompute the
    Spend/Revenue/Profit deltas.

13. **Threshold comparison.** Compare each code-computed or server-warranted
    `percent_delta` against `alert_variance_threshold` (comparing two known
    numbers is allowed); disclose a defaulted threshold.

14. **Top movers by channel (from the Summary; direction words for the
    rest).** Lead with the Summary's **top profit gains / drops /
    sign-flips**, not re-ranked. Beyond the Summary, walk the comparison's
    channel rows **excluding channels declared in `manual_rollup_channels`**
    (a phantom mover otherwise; `../../no-math-discipline.md`), in
    **direction words** (the server ΔProfit may be quoted). The Summary's top
    gains and drops carry the first-use label "(computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard)" unless the report's own "Not in the Attribution
    dashboard:" note leaves them out (`../../output-formatting.md`, Figures not shown in the Attribution dashboard). A channel absent from one period is said
    ("not present in the prior window"), never filled with `\$0`.

15. **What / so-what / now-what framing.**
    - **What** — the topline with per-metric provenance, labeled **settled**
      or **provisional** (or, **incomplete**, raw values, deltas withheld).
    - **So what** — the qualitative read.
    - **Now what** — one specific next step (NOT filler).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn before it appears; with no code tool, "not
calculated". Never print a figure and retract it.

Per `../../no-math-discipline.md`: read values verbatim, never re-derived;
comparing or sorting them is allowed, a magnitude by hand is not; the only
by-hand arithmetic is the window derivation. **All-zero reads are a data
question** (`../../zero-result-protocol.md`): diagnose the read first, say a
true zero is possible, never narrate zero as a clean finding.

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
label (and the warranty, once per session,
`../../output-formatting/warranty-boundary.md`, Warranty boundary), reads with
links and audit lines, headline and data, what it means, **the action box**
(after its data; tracking first when the untraced share is above the alert
line, the register rule in `../../always-on.md`; sub-floor observations fenced after it), the standing
lines, then "Next:".

Per `../../output-formatting.md`. **Settled** path:

```
Analysis: weekly pacing review

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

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
| Visits        | <A>         | <B>       | <abs>/<pct> | calculated by code                    |
| Conversions   | <A>         | <B>       | <abs>/<pct> | calculated by code                    |
(Summary arrows read B → A; change = A − B, stated explicitly.)

Where the changes come from: Spend/Revenue/Profit changes are **Attribution-warranted**,
read from get_dashboard_comparison's server ## Summary (not recomputed).
Visits/Conversions changes are **calculated by code** (current − prior,
and (current − prior)/prior × 100, over the two warranted Total rows —
inputs shown below). Validate before acting.

Inputs (calculated by code): Visits <A> − <B>; Conversions <A> − <B>.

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

**Three label states** (step 11): **Settled**, as above; **Provisional**, the
same plus the still-settling line; **Incomplete**, **omit the Δ columns**,
the recent value marked `(incomplete)`.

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

**Route-aware.** That is the line where the session has the Claude app's
scheduling tool (a yes takes the create-on-yes path below). Without it, the
same line ends "; ask me and I will give you the steps." **Never for a task
that exists:** once this session has listed the tasks (a set-up ask, or a
setting change, `../../settings.md` section 3) and found one for this
project, the line says what exists instead ("You already have the
morning check and the weekly briefing; they will use these settings from
their next run.").

Read `../weekly-pacing-review/references/scheduled-tasks.md` (When they ask to set it up; Show, then wait for yes; No scheduling tool: the steps) when the customer asks to set up, change or list a scheduled task, or says yes to a task change the brain showed, or the first message is the weekly-briefing prompt (its page and its last line, step 4).

Read `../weekly-pacing-review/references/morning-check.md` (The morning check (a scheduled run)) when the first message is the morning-check prompt, the customer asks for the morning check, or a scheduled run has a due re-check to settle (What is due).

Read `../weekly-pacing-review/references/scheduled-run.md` (The week a scheduled run reads; The last line of every scheduled run; The push) when the first message is one of the brain's scheduled prompts or the Monday summary line, or you run the morning check.

## Closing

End with **one specific next step** in the Now-what stanza, never filler:

- *Next: run `profit-leak-finder` against the same window to identify
  which campaigns, ad sets and keywords are dragging Profit (loss) down.*

**The capability pointer.** At most one more line, word for word, from this
skill's rows in `../../capability-map.md` section 2 (the first whose
condition showed and ability is unused); never a list
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "How did last week go?" / "Weekly pacing review."
- "Show me this week vs last week." / "Run the weekly check-in."
