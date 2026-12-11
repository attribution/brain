---
name: cohort-payback-review
description: CAC payback and cohort quality for a DTC brand - how long each month's newly acquired visitors take to earn back the spend that brought them, compared at the same age. Use it for "how long until my cohorts pay back," "are recent cohorts worse than older ones," "what's my payback by acquisition month," "cohort ROAS over time," "when does spend break even." Do not use for B2B deal payback by channel, which break-even-payback-by-channel reads.
metadata:
  brain: "dtc-ecommerce"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_cohort_report"
---

# Cohort Payback Review

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view facts - read `../../look-forward-attribution.md` before explaining
> any forward-view result or anomaly.** This skill runs on a look-forward
> (Marketer Spend) view (the no-semantics rule in `../../always-on.md`): **forward accrual has no time cap**, and a
> stored lookback is **inert** here (the parameter-pool rule). A forward-view zero is
> **never** a time-window cap - work the forward-view-zero drill-down in that doc (basis → reassignment → immaturity →
> tracking).
>
> **Scope reading:** read `look_forward_scope` from `list_project_views` for
> the bound look-forward view, never from a header, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says (the cohort
> report counts no conversions, so the fractional-count clause does not arise).
> Both scopes pass the refuse-on-backward gate. The cohort report ignores the
> conversion event and the event property filter: never narrate or scope a cohort
> result by either (`../../look-forward-attribution/view-parameter-pool.md`, section 1).

## What this skill does

Answers DTC **CAC-payback and cohort-quality** questions — how long a cohort of **newly-acquired visitors** takes to
earn back its spend, and whether recent cohorts pay back slower — from `get_cohort_report`'s served values. A **thin
DTC wrapper** on the shared reading core **`../../cohort-payback-discipline.md`**.

## When to trigger

- Cohort payback time, CAC payback by acquisition month/week, whether recent cohorts are worse, LTV / ROAS by cohort.

Do NOT trigger:

- For single-period performance or leaks (`weekly-pacing-review` / `profit-leak-finder`, a different basis),
  new-vs-returning (`new-vs-returning-split`, the customer-segment gate), or journeys (`journey-patterns`).

## Required tools

- `get_cohort_report` — async; its `started report polling` URL(s) pass through **verbatim**.
- `list_project_views` (preferred) or `get_project_context` — the view's **direction** (`attribution_type`) BEFORE
  calling.
- Deliberately **not** `get_dashboard_report`: its fractional credit never mixes with cohort accrual.
- The **code-execution tool** - only the Plan-line re-check date (a date in the output plus the configured duration)
  and the partial-month day count, labeled "calculated by code" (`../../decision-framework.md`, `DF-GRAMMAR`). No
  metric arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
still on its template placeholder means the brain is unbound — stop and say so. Reads:

- `look_forward_view_id` — a **binding field**: the look-forward (Marketer Spend) view (step 2).
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — **not passed** to `get_cohort_report` (revenue-only; the parameter-pool rule). Cohort
  revenue is the view's revenue group, read from `list_project_views`.

No verdict thresholds of its own. It reads `decision_framework` for the action box's legend line.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter `filter_ids`
(a campaign can be either). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

Apply the shared core end to end: **`../../cohort-payback-discipline.md`**. The DTC-specific steps:

1. **Establish project context** (`../orientation/SKILL.md`).

2. **Resolve the look-forward view (binding), then the refuse-on-backward gate.** Resolve `look_forward_view_id` per
   `../../config-resolution.md`; on the placeholder, **STOP** (unbound). Otherwise read `attribution_type` and
   **refuse on a backward view** per the core doc — name the look-forward / Marketer Spend requirement, do not
   narrate the hybrid. **Any binding write is gated:** a write to `brain-config.local.md` goes through the
   config-write gate (`../../config-resolution.md`) — show the exact write, get an explicit yes, then write; never
   announce-then-write.

3. **Resolve the model and read the view's settings.** Per `../pick-attribution-model/SKILL.md`
   (`primary_attribution_model` unless the user named one). No conversion event for the cohort call; no cohort output
   is narrated or scoped by an event; `../pick-conversion-event/SKILL.md` applies only to its new-vs-returning gate,
   out of scope here. A forward view narrowed only by its event or an event property filter serves this read; one
   narrowed by its revenue group is asked first (`../../look-forward-attribution/view-parameter-pool.md`, Which
   forward view serves the cohort read). From `list_project_views`, read the revenue group and `look_forward_scope`.

4. **Choose the cohort `period` and range** (default Month) and **call `get_cohort_report`** with
   `look_forward_view_id` as `view_id`. Surface its `started report polling` URL(s) **verbatim**. **Spend on a cohort
   row** is raw spend on that row's dates, not attributed, cumulative or split; only the revenue age columns are
   cumulative. Never send an empty filter group (`../../cohort-payback-discipline.md`, What a row's Spend is).

5. **Read per the core:** lead with the server `## Summary`; read the matrix verbatim, recompute nothing; compare
   cohorts at the same age ("—" is young, not failing); the lookback is **inert** here (the template's Window note).
   Frame it as DTC **CAC payback for newly-acquired visitors**.

6. **High-stakes framing.** Before a recommendation to cut / de-fund a cohort or channel, surface the **warranty
   boundary** (once per session); name the model and offer a re-run.

7. **Read the plan box now, before writing.** Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing
    box) now; do not write the answer until it is read. The action box, the "Our rules" line and the plan-ledger offer
    come from it.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md` and `../../cohort-payback-discipline.md`: Spend, Revenue-to-date, **ROAS** and
**Break-Even age** are read verbatim and **never recomputed**; comparisons are of served values at the same age; "—"
carries no value. An all-zero / fully-`—` report is a **data question** (`../../zero-result-protocol.md`), never a
finding. Never mixed with dashboard fractional credit.

## Output format

**A partial current month.** When the cohort read includes the
current month, it is younger than a month: say "October is N days old and is
counted but not compared" (N, the days from the month's first day to the
as-of date, is calculated by code; on a local surface,
"October is not yet a full month and is counted but not compared"), and never
say "every cohort paid back in its first month" of a cohort younger than a
month. Its cells are read as served and never set
beside older cohorts' first-month cells.

**Figures not shown in the Attribution dashboard** -
the paid-back count, median payback age and trend, Summary drivers and drains
(or exactly what a served "Not in the Attribution dashboard:" note names) -
carry their first-use label and name their report section in the audit line;
Break-Even age is on the Attribution dashboard (the BE column on the cohort page) and
carries none (`../../output-formatting.md`, Figures not shown in the Attribution dashboard).

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write this skill's output, its action box included.

**The ladder bounds the verb** (`DF-LADDER`). Matured cohorts that pay back sit on the hold rung; a young or
still-accruing cohort is watch-only (`DF-MATURITY`), with a re-check dated one cohort period past the cohort window's
end.

**Handoff for losers: to an experiment, not a reallocation.** A matured cohort that has not broken even is handed to
a **pause or holdout test** (`DF-TEST`), in the Plan form. These cohorts are not scoped by channel, so nothing goes to
`budget-reallocation-grounded`. With no verdict-eligible losers, say so in one line.

Per `../../output-formatting.md`, with this structure:

```
Analysis: cohort payback review

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<cohort report URL — passed through verbatim>)
Audit: get_cohort_report · "<spend-forward view name>" (<view id>) · <direction> · <scope> · <model> · revenue: <revenue group> · cohorts <start> to <end> · why: <lens and period reason>

### Headline (from the server Summary)
<paid-back count, median payback age, newest-vs-prior trend — quoted, not re-derived>

### Cohorts (served values, read verbatim)
| Cohort | Spend | Revenue to date | ROAS | Break-Even | M1 | M2 | … |
(quoted from the report; ROAS and Break-Even are server-computed, not recomputed)

### Read at the same age
<the at-same-age comparison in words; "—" cells are young, not failing.>

### Window note
On this look-forward view the lookback is inert by the parameter-pool rule: it is not named, a different lookback value is the same computation,
not a faster/slower payback and never the cause of a zero. A forward read is
shaped by touches in range, the view's look-forward scope (next-touch
reassignment under Date range; none under Lifetime), cohort maturity, and
tracking — never the window.

Next: <one specific next step>.
```

If the resolved view is **backward-looking**, the output is the refusal — the requirement (a look-forward / Marketer
Spend view), not a table.

## Closing

End with one specific next step, e.g. *Next: if payback is lengthening, run `profit-leak-finder` on the same window to
see which paid leaves are dragging recent cohorts.* Never close with filler.

## Example trigger phrases

- "How long until my cohorts pay back?"
- "Are recent cohorts worse than older ones?"
- "When does my spend break even?"
