# Cohort-Payback Discipline (the vertical-neutral reading core)

The shared reading discipline (a **reference pattern**) for any payback / break-even skill composing
`get_cohort_report`. Each brain's thin `SKILL.md` wrapper adds only its framing, config binding and composition. The
always-on floor (refuse-on-backward, never-recompute) is in `../../always-on.md`. For forward-view mechanics (inert
lookback, no time cap, look-forward scope, forward-view zeros) read **`../../look-forward-attribution.md`** before
explaining any forward-view result or anomaly.

## Binding precondition — the look-forward view (`look_forward_view_id`)

`look_forward_view_id` is a **binding field** (`../../config-resolution.md`). If it is still the placeholder, the project's forward view
from `list_project_views` is used, named as a correctable assumption; with none, **STOP**:
say the cohort/payback family is not bound to a look-forward view, point to first-run detection, and never pass the
placeholder to the MCP. This stop runs **before** the direction check.

## Refuse-on-backward gate

Before calling, read the view's **direction** from `list_project_views` (`attribution_type`: `forward` vs
`backward`). If **backward-looking**, **STOP and refuse** — do NOT call `get_cohort_report` (the result is a hybrid
no caveat repairs). Name the requirement: a **look-forward / Marketer Spend view**. A **precondition, not a
disclosable caveat**. Only a **look-forward** view proceeds.

## Read served values verbatim; never recompute

**Spend**, **Revenue-to-date**, **ROAS** and **Break-Even age** are **read verbatim**; never re-derive or "check" a
ratio by dividing raw numbers.

## What a row's Spend is (vendor-confirmed)

**Raw spend on that row's dates: not cumulative, not attributed, not split** by credit; only the revenue age columns
are cumulative. At `period: Day` with **one filter group**, it is that date's spend across every filter in the group,
sub-groups included. Three caveats travel with a spend date from a cohort row, in plain words: dates are **as each
platform reports them** (no timezone conversion); **manual spend** is spread evenly over its range (no single-day
step); **no cost data shows 0** (a data question, never "no spend"). **Never send an empty filter group**: scope by a
group in the filter tree, or leave the scope off.

## Lead with the server `## Summary`

Quote the server's **`## Summary`** (paid-back count, median payback age, newest-vs-prior trend); never re-rank or
re-sum to build your own headline.

## Compare at the same age, never by totals

Compare at the **same age** (the MN columns), **never by totals**. A **"—" cell means the cohort is young, not
failing** — never read a missing age column as a zero or a loss.

## Window is semantics — and on a look-forward view the lookback is inert

A saved view is a **parameter pool** (the no-semantics rule in `../../always-on.md`); the forward cohort report ignores
the lookback, whether or not a served record shows one, and payback output never names it as a basis. So views
differing **only** in lookback are the **same computation**: **no lookback sweep**, and a forward **zero is never the
window**. Changing the basis means a **different view** (`view_id`). Forward reads are shaped only by the **date range
selecting touches**, the **look-forward scope** (Date range: **next-touch reassignment** under the traffic/cutoff rule;
Lifetime: the rows-vs-collected gap is credit held outside the range, never missing revenue), **cohort immaturity**,
and **tracking** (`../../look-forward-attribution.md`).

**A filtered forward view:** narrowed only by event or event property filter, it serves; narrowed by revenue group, it
is a different basis and is asked first (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view
serves the cohort read).

**What the cohort report does not use:** it is **revenue-only**, so never narrate or scope a cohort result by the
**conversion event** or **event property filter**, nor key any event name to cohort revenue. Cohort revenue is the
view's **revenue group** (`list_project_views`). The **traffic option** changes cohort revenue, never cohort spend. A
header field the report does not use is quoted verbatim and nothing more is said.

**On a Lifetime view**, rows sum to less than the range collected; never call the gap missing, lost or unattributed.
Both forward scopes pass the refuse-on-backward gate.

Lookback **dilution** and the shorter-window conversion drop are backward-view properties; never carry them into the
forward payback read.

## Async: polling URL verbatim

Surface every `started report polling` URL **verbatim**, with its report.

## Basis separation — never mix with dashboard credit

Cohort revenue (whole forward accrual) is **never** mixed with dashboard fractional credit in a sum, ratio or change;
state every figure's basis, and do **not** call `get_dashboard_report` for the same reading.

## Structural / all-zero result (`../../zero-result-protocol.md`)

An all-zero or all-`—` matrix: diagnose the read (event, window, view really look-forward) first, and never narrate it
as a finding without flagging a possible data / scope artifact.

## No-math (`../../no-math-discipline.md`)

Cross-cohort comparison is an at-same-age comparison of served values; no model-produced delta or percentage. Served
Break-Even age vs a configured payback target is a plain comparison.

## High-stakes framing

A payback-based cut or de-fund is a major shift → surface the **warranty boundary** first, and name the attribution
model with an offer to re-run under another.
