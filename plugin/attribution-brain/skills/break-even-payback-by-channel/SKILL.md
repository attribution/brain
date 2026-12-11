---
name: break-even-payback-by-channel
description: Payback by acquisition channel in a B2B pipeline - how long each channel's spend takes to come back in closed-won revenue, and whether recent deal cohorts pay back slower. Use it for "how long until each channel earns back its spend in closed-won revenue," "which channels pay back fastest," "are recent deal cohorts paying back slower," "break-even by channel," "payback by acquisition month." Do not use for DTC customer cohorts, which cohort-payback-review reads.
metadata:
  brain: "b2b-enterprise-slg"
  version: "1.0.1"
  required_tools: "get_project_context, list_project_views, get_cohort_report, get_dashboard_report, whoami"
---

# Break-Even Payback by Channel

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view facts - read `../../look-forward-attribution.md` before explaining
> any forward-view result or anomaly.** This skill runs on a look-forward
> (Marketer Spend) view; the forward rules are the no-semantics rule's (`../../always-on.md`).
> A forward-view zero is **never** a time-window cap - work the
> forward-view-zero drill-down in that doc (basis → reassignment → immaturity →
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

Answers "**how long does each acquisition channel take to earn back its spend in closed-won revenue, and are recent
cohorts paying back slower than older ones?**" with `get_cohort_report` on the look-forward view, scoped per channel.
A **thin B2B wrapper** on the shared reading core **`../../cohort-payback-discipline.md`**, adding the B2B binding,
per-channel scoping, a **tool-entitlement preflight**, and the B2B gates, which read a **companion deal-won
`get_dashboard_report` snapshot** **for gating and disclosure only**.

## When to trigger

- Channel payback in closed-won revenue, fastest payback, slower recent deal cohorts, break-even by month or channel.

Do NOT trigger:

- For "what did each channel cost per opportunity" — that's `cost-per-opportunity`.
- For "where did closed-won revenue come from" (no payback) — that's `closed-won-revenue-attribution`.
- For MQL/SQL/opportunity **stage-conversion** rates — deferred.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_cohort_report` — on the look-forward view, scoped per channel via `filter_group_ids`. Async: its `started
  report polling` URL(s) pass through **verbatim**.
- `list_project_views` (or `get_project_context`) — the view's **direction** (`attribution_type`: `forward` vs
  `backward`) BEFORE calling, for the refuse-on-backward gate (`../orientation/SKILL.md`).
- `get_dashboard_report` — a **companion read, GATE AND DISCLOSURE ONLY** (step 5): per-channel **Conversions** (deal
  counts) and the **Unknown Source** row's share. **No companion value is ever an operand with a cohort value**
  (**TIME-SEMANTICS MIXING**).
- `whoami` — the **tool-entitlement preflight (third gate)** (step 2).
- The **code-execution tool** - only the Plan-line re-check date (a date in the output plus the configured duration),
  labeled "calculated by code" (`../../decision-framework.md`, `DF-GRAMMAR`). No metric arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
still on its template placeholder means the brain is unbound — stop. Reads:

- `look_forward_view_id` — **binding field**: the look-forward (Marketer Spend) view (step 3).
- `primary_conversion_event` — the **deal-won** event, passed as `conversion_event_name` to the companion
  `get_dashboard_report` only, never to `get_cohort_report` (the parameter-pool rule).
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days`, `deal_count_materiality_floor`, `payback_target_months`, `unknown_source_alert_share` — the
  step 7 gates. Disclose reliance on any still-loud-marked default.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter `filter_ids`
(a campaign can be either). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

Apply the shared core end to end (`../../cohort-payback-discipline.md`); the B2B-specific steps:

1. **Establish project context** (`../orientation/SKILL.md`).

2. **Tool-entitlement preflight (third gate) — before the binding dance.** Call `whoami` and read its `mcp_tools`
   claim and the exposed tool list (the exposed list is authoritative). If `get_cohort_report` is **not** exposed
   (e.g. a `dashboard_only` preset), **STOP** before resolving any binding field and say: *"This connection can't run
   payback analysis yet — your Attribution admin needs to widen its access to include cohort reporting."* The three
   gates, in order: **tools entitled → config bound → view exists.**

3. **Resolve the look-forward view (binding), then refuse-on-backward.** On the placeholder, **STOP** (unbound).
   Otherwise read `attribution_type` and **refuse on a backward view** — name the look-forward / Marketer Spend
   requirement; do not narrate the hybrid. **Any binding write is gated:** a write to `brain-config.local.md` goes
   through the config-write gate (`../../config-resolution.md`) — show the exact write, get an explicit yes, then
   write; never announce-then-write.

4. **Resolve event and model.** Per `../pick-conversion-event/SKILL.md` (the deal-won `primary_conversion_event`) and
   `../pick-attribution-model/SKILL.md`. The event keys the companion read only; no cohort output is narrated or
   scoped by an event or the event property filter. **Read the revenue group from `list_project_views`.** Call cohort
   (and companion dashboard) revenue "closed-won" only when the group is verified to contain only the deal-won event;
   otherwise call it revenue as your revenue setting counts it, stated as a correctable assumption. Never "deal-won
   revenue" unless verified.

5. **Scope per channel and call `get_cohort_report`** with `look_forward_view_id` as `view_id`, `period` = Month, and
   `filter_group_ids` for each channel of interest. Surface every `started report polling` URL **verbatim**. **Then
   read the companion `get_dashboard_report`** keyed to the deal-won event (`conversion_event_name`) over the **same
   cohort-formation window** (`start`/`end`) — GATE AND DISCLOSE ONLY. Name that window in the output; surface its
   polling URL verbatim. **Spend on a cohort row** is raw
   spend on that row's dates, not attributed, cumulative or split; only the revenue age columns are cumulative.
   Never send an empty filter group (`../../cohort-payback-discipline.md`, What a row's Spend is).

6. **Read per the core:** lead with the server `## Summary`; read Spend / Revenue-to-date / ROAS / Break-Even
   verbatim, recompute nothing; compare cohorts at the **same age** ("—" is young, not failing); the lookback is
   **inert** here (the template's Window note; `../../look-forward-attribution.md`).

7. **Apply the B2B gates** — count- and share-based gates read the **companion snapshot**, never the cohort matrix,
   and a companion value is **never combined** with a cohort value:
   - **Maturity in months** (`sales_cycle_days`): label immature channel-cohorts provisional or withhold them.
   - **Small-N** (`deal_count_materiality_floor`, `../../small-n-verdict-suppression.md`): a channel whose companion
     **deal count** is below the floor gets an **observation, not a verdict**.
   - **Unknown-Source** (`unknown_source_alert_share`): above the threshold, disclose the **Unknown Source row's
     share** prominently — **never redistribute it, never read it as a channel verdict** (the Unknown-Source
     disclosure rule in `../../always-on.md`).
   - **Served-vs-target:** compare the served Break-Even age against `payback_target_months`.

8. **High-stakes framing.** Before a recommendation to cut / de-fund a channel, surface the **warranty boundary**
   (once per session); name the model and offer a re-run.

9. **Read the plan box now, before writing.** Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing
    box) now; do not write the answer until it is read. The action box, the "Our rules" line and the plan-ledger offer
    come from it.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md` and `../../cohort-payback-discipline.md`: Spend, Revenue-to-date, **ROAS** and
**Break-Even age** are read verbatim and **never recomputed**; comparisons are of served values at the same age.
Small-N suppression **withholds a verdict, it never invents a corrected number**. An all-zero / fully-"—" report is a
**data question** (`../../zero-result-protocol.md`). Never mixed with paths credit.

## Output format

**Figures not shown in the Attribution dashboard** -
the paid-back count, median payback age and trend, Summary drivers and drains
(or exactly what a served "Not in the Attribution dashboard:" note names) -
carry their first-use label and name their report section in the audit line;
Break-Even age is on the Attribution dashboard (the BE column on the cohort page) and
carries none (`../../output-formatting.md`, Figures not shown in the Attribution dashboard).

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write this skill's output, its action box included.

**The ladder bounds the verb** (`DF-LADDER`). Matured cohorts inside target sit on the hold rung; an immature cohort
is watch-only (`DF-MATURITY`), with a re-check dated one sales cycle past the cohort window's end. A sub-floor channel
stays out of the box (`DF-FLOOR`), fenced as watching-not-acting with its metric and re-check.

**Handoff for losers: to an experiment, not a reallocation.** A verdict-eligible loser (above the deal-count floor,
matured past the sales cycle, not breaking even inside target) is handed to a **pause or holdout test** (`DF-TEST`),
in the Plan form. The brain has no B2B reallocation skill. With no verdict-eligible losers, say so in one line.

Because this skill pulls a companion `get_dashboard_report` alongside the cohort read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure:

```
Analysis: break-even payback by channel

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<cohort report URL — passed through verbatim>)
Audit: get_cohort_report · "<spend-forward view name>" (<view id>) · <direction> · <scope> · <model> · revenue: <revenue group> · cohorts <start> to <end> · why: <lens and period reason>

### Headline (from the server Summary)
<paid-back count, median payback age in months, newest-vs-prior trend — quoted>

### Cohorts (served values, read verbatim)
| Cohort | Deals | Spend | Revenue to date | ROAS | Break-Even | M1 | M2 | … |

### Small-N
<any channel-cohort below the materiality floor → observation, not a verdict>

### Maturity (months)
<immature cohorts labeled provisional / withheld; "—" cells are young, not failing>

### Unknown-Source disclosure
<share disclosed above the alert threshold; never redistributed, never a verdict>

### Window note
<the view's lookback is INERT on this look-forward view by the parameter-pool
rule, so it is not named and a different lookback value is the same
computation, never a faster/slower payback and never the cause of a zero; a
forward read is shaped by touches in range, the view's look-forward scope
(next-touch reassignment under Date range; none under Lifetime), maturity, and
tracking — not the window>

Next: <one specific next step>.
```

If the resolved view is **backward-looking**, the output is the refusal — the requirement (a look-forward / Marketer
Spend view), not a table.

## Closing

End with one specific next step, e.g. *Next: re-read the immature cohorts at the next month-end once they age past
the sales cycle, to confirm whether the payback trend holds.* Never close with filler.

## Example trigger phrases

- "How long until each channel earns back its spend in closed-won revenue?"
- "Which acquisition channels pay back fastest?"
- "Show me break-even by channel."
