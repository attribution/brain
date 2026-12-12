---
name: cohort-payback-review
description: Payback on the cohort report, for either brain - ecommerce, how long each month's newly acquired visitors take to earn back the spend that brought them, compared at the same age; B2B, how long each acquisition channel takes to earn back its spend in closed-won revenue. Use it for "how long until my cohorts pay back," "are recent cohorts worse," "payback by acquisition month," "which channels pay back fastest," "break-even by channel." Do not use for single-period leaks or pacing.
metadata:
  brain: "shared"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_cohort_report, get_dashboard_report, whoami"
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

A **thin wrapper** on the shared reading core **`../../cohort-payback-discipline.md`**, from `get_cohort_report`'s
served values, in the brain in use:

- **Ecommerce:** **CAC payback and cohort quality**: how long a cohort of **newly-acquired visitors** takes to earn
  back its spend, and whether recent cohorts pay back slower.
- **B2B:** "**how long does each acquisition channel take to earn back its spend in closed-won revenue, and are recent
  cohorts paying back slower?**", scoped per channel, with a **tool-entitlement preflight** and the B2B gates, which
  read a **companion deal-won `get_dashboard_report` snapshot** **for gating and disclosure only**.

## When to trigger

- Cohort payback time, CAC payback by acquisition month/week, whether recent cohorts are worse, LTV / ROAS by cohort;
  B2B: channel payback in closed-won revenue, fastest payback, break-even by month or channel.

Do NOT trigger:

- For single-period performance or leaks (`weekly-pacing-review` / `profit-leak-finder`, a different basis),
  or new-vs-returning (`new-vs-returning-split`, the customer-segment gate).
- B2B: cost per opportunity, or where closed-won revenue came from, no payback
  (`closed-won-revenue-attribution`); MQL/SQL/opportunity **stage-conversion** rates (deferred).

## Required tools

- `get_cohort_report` — async; its `started report polling` URL(s) pass through **verbatim**.
- `list_project_views` (preferred) or `get_project_context` — the view's **direction** (`attribution_type`) BEFORE
  calling.
- `get_dashboard_report` — **B2B only**, a **companion read, GATE AND DISCLOSURE ONLY** (step 5): per-channel
  **Conversions** (deal counts) and the **Unknown Source** row's share. **No companion value is ever an operand with a
  cohort value** (**TIME-SEMANTICS MIXING**). Ecommerce deliberately does **not** call it: its fractional credit
  never mixes with cohort accrual.
- `whoami` — **B2B only**, the **tool-entitlement preflight** (step 2).
- The **code-execution tool** - only the Plan-line re-check date (a date in the output plus the configured duration)
  and the partial-month day count, labeled "calculated by code" (`../../decision-framework.md`, `DF-GRAMMAR`). No
  metric arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a placeholder is never passed (its binding-fields rule). Reads:

- `look_forward_view_id` — a **binding field**: the look-forward (Marketer Spend) view (step 3).
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — **never passed** to `get_cohort_report` (revenue-only; the parameter-pool rule). Cohort
  revenue is the view's revenue group, read from `list_project_views`. B2B: the **deal-won** event, passed as
  `conversion_event_name` to the companion read only.
- B2B: `sales_cycle_days`, `deal_count_materiality_floor`, `payback_target_months`, `unknown_source_alert_share` — the
  step 7 gates. Disclose reliance on any still-loud-marked default.

Ecommerce has no verdict thresholds of its own. Both read `decision_framework` for the action box's legend line.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter `filter_ids`
(a campaign can be either). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

Apply the shared core end to end: **`../../cohort-payback-discipline.md`**. Then:

1. **Establish project context** (`../orientation/SKILL.md`).

2. **B2B: tool-entitlement preflight, before the binding.** Call `whoami` and read its `mcp_tools` claim and the
   exposed tool list (the exposed list is authoritative). If `get_cohort_report` is **not** exposed (e.g. a
   `dashboard_only` preset), **STOP** before resolving any binding field and say: *"This connection can't run
   payback analysis yet — your Attribution admin needs to widen its access to include cohort reporting."* The three
   gates, in order: **tools entitled → config bound → view exists.**

3. **Resolve the look-forward view (binding), then the refuse-on-backward gate.** Resolve `look_forward_view_id` per
   `../../config-resolution.md`; on the placeholder, its binding-fields rule. Otherwise read `attribution_type` and
   **refuse on a backward view** per the core doc — name the look-forward / Marketer Spend requirement, do not
   narrate the hybrid. **Any binding write is gated:** a write to `brain-config.local.md` goes through the
   config-write gate (`../../config-resolution.md`) — show the exact write, get an explicit yes, then write; never
   announce-then-write.

4. **Resolve the model and read the view's settings.** Per `../pick-attribution-model/SKILL.md`
   (`primary_attribution_model` unless the user named one). From `list_project_views`, read the revenue group and
   `look_forward_scope`. No cohort output is narrated or scoped by an event. A forward view narrowed only by its
   event or an event property filter serves this read; one narrowed by its revenue group is asked first
   (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the cohort read).
   - **Ecommerce:** no conversion event for the cohort call; `../pick-conversion-event/SKILL.md` applies only to its
     new-vs-returning gate, out of scope here.
   - **B2B:** the deal-won event per `../pick-conversion-event/SKILL.md`, for the companion read only. Call cohort (and
     companion) revenue "closed-won" only when the revenue group is verified to contain only the deal-won event;
     otherwise call it revenue as your revenue setting counts it, stated as a correctable assumption. Never
     "deal-won revenue" unless verified.

5. **Call `get_cohort_report`** with `look_forward_view_id` as `view_id`; surface every `started report polling` URL
   **verbatim**. Dates: the six calendar months from `get_brain_windows` (`../../basis-selection.md`, The study window). **Spend on a cohort row** is raw spend on that row's dates, not attributed, cumulative or split; only
   the revenue age columns are cumulative. Never send an empty filter group (`../../cohort-payback-discipline.md`,
   What a row's Spend is).
   - **Ecommerce:** choose the cohort `period` and range (default Month).
   - **B2B:** `period` = Month and `filter_group_ids` for each channel of interest. **Then read the companion
     `get_dashboard_report`** keyed to the deal-won event over the **same cohort-formation window** (`start`/`end`) —
     GATE AND DISCLOSE ONLY. Name that window in the output; surface its polling URL verbatim.

6. **Read per the core:** lead with the server `## Summary`; read Spend / Revenue-to-date / ROAS / Break-Even
   verbatim, one row per served row (never merged), recompute nothing; compare cohorts at the **same age** ("—" is young, not failing); the lookback is
   **inert** here (the template's Window note). Ecommerce frames it as **CAC payback for newly-acquired visitors**.

7. **B2B: apply the gates** — count- and share-based gates read the **companion snapshot**, never the cohort matrix,
   and a companion value is **never combined** with a cohort value:
   - **Maturity in months** (`sales_cycle_days`): label immature channel-cohorts provisional or withhold them
     (the Maturity (months) section below).
   - **Small-N** (the minimum deal count, `../../small-n-verdict-suppression.md`): a channel whose companion
     **deal count** is below the floor gets an **observation, not a verdict**.
   - **Unknown-Source** (`unknown_source_alert_share`): above the threshold, disclose the **Unknown Source row's
     share** prominently — **never redistribute it, never read it as a channel verdict** (the Unknown-Source
     disclosure rule in `../../always-on.md`).
   - **Served-vs-target:** compare the served Break-Even age against `payback_target_months`.

8. **High-stakes framing.** Before a recommendation to cut / de-fund a cohort or channel, surface the **warranty
   boundary** (once per session); name the model and offer a re-run.

9. **Read the plan box now, before writing.** Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing
    box) now; do not write the answer until it is read. The action box, the "Our rules" line and the plan-ledger offer
    come from it.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md` and `../../cohort-payback-discipline.md`: Spend, Revenue-to-date, **ROAS** and
**Break-Even age** are read verbatim and **never recomputed**; comparisons are of served values at the same age; "—"
carries no value. Small-N suppression **withholds a verdict, it never invents a corrected number**. An all-zero /
fully-`—` report is a **data question** (`../../zero-result-protocol.md`), never a finding. Never mixed with dashboard
fractional credit or paths credit.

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

**The ladder bounds the verb** (`DF-LADDER`). Matured cohorts that pay back (B2B: inside target) sit on the hold
rung; a young or still-accruing cohort is watch-only (`DF-MATURITY`), with a re-check dated one cohort period past the
cohort window's end (B2B: one sales cycle). B2B: a sub-floor channel stays out of the box (`DF-FLOOR`), fenced as
watching-not-acting with its metric and re-check.

**Handoff for losers: to an experiment, not a reallocation.** A verdict-eligible loser (matured and not breaking
even; B2B: also above the deal-count floor, past the sales cycle and outside target) is handed to a **pause or
holdout test** (`DF-TEST`), in the Plan form. Ecommerce cohorts are not scoped by channel, so nothing goes to
`budget-reallocation-grounded`; the brain has no B2B reallocation skill. With no verdict-eligible losers, say so in
one line.

B2B: because the companion `get_dashboard_report` runs beside the cohort read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure:

```
Analysis: cohort payback review          [B2B: Analysis: break-even payback by channel]

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<cohort report URL — passed through verbatim>)
Audit: get_cohort_report · "<spend-forward view name>" (<view id>) · <direction> · <scope> · <model> · revenue: <revenue group> · cohorts <start> to <end> · why: <lens and period reason>

### Headline (from the server Summary)
<paid-back count, median payback age (B2B: in months), newest-vs-prior trend — quoted, not re-derived>

### Cohorts (served values, read verbatim)
| Cohort | [B2B: Deals |] Spend | Revenue to date | ROAS | Break-Even | M1 | M2 | … |
(quoted from the report; ROAS and Break-Even are server-computed, not recomputed)

### Read at the same age
<the at-same-age comparison in words; "—" cells are young, not failing.>

[B2B only:]
### Small-N
<any channel-cohort below the materiality floor → observation, not a verdict>
### Maturity (months)
<this heading word for word, always printed, the headline's cohorts included: mature only by a served or
code-computed age, never by the calendar (nor a hint at it) or a hand count; otherwise provisional>
### Unknown-Source disclosure
<share disclosed above the alert threshold; never redistributed, never a verdict>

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

End with one specific next step, e.g. *Next: if payback is lengthening, ask me for a profit leak review of the same window to
see which paid leaves are dragging recent cohorts* (B2B: *re-read the immature cohorts at the next month-end once
they age past the sales cycle*). Never close with filler.

## Example trigger phrases

- "How long until my cohorts pay back?"
- "Are recent cohorts worse than older ones?"
- "Which acquisition channels pay back fastest?"
- "Show me break-even by channel."
