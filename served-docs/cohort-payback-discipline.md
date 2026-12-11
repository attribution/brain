# Cohort-Payback Discipline (the vertical-neutral reading core)

The shared **reading discipline** for any cohort-payback / break-even skill that
composes `get_cohort_report`. It is **vertical-neutral**: it carries the
methodology every payback skill needs, and each brain ships a **thin `SKILL.md`
wrapper** that references this doc and adds only its own framing (DTC "CAC
payback / newly-acquired visitors"; B2B "deal payback / acquisition channels"),
its config binding, and its composition. Methodology prose is **never copied**
between wrappers — it lives here once and is guarded once (the
cross-brain sharing precedent).

This is a **reference pattern, not an invocable function**: Claude Code does not
invoke one skill from another. A consuming skill includes this logic by
reference; the wrapper's protocol points here rather than restating it.

The always-on floor for the two Layer-1 rules below (refuse-on-backward,
never-recompute) lives in `../../always-on.md` and holds even when no skill is
selected. This doc is the fuller handler for when a payback skill **is** selected.

For the forward-view **mechanics** themselves — why `lookback_window` is inert on
a look-forward view (the parameter-pool rule), why forward accrual has **no time
cap**, how the view's look-forward scope sets the boundaries (the next touch and
the view's traffic/cutoff rule under Date range; none under Lifetime), and how
to read a forward-view zero — see **`../../look-forward-attribution.md`** (the no-semantics rule in `../../always-on.md`,
vendor-confirmed). Read it before explaining any forward-view result
or anomaly.

## Binding precondition — the look-forward view (`look_forward_view_id`)

Every payback skill binds a dedicated **look-forward (Marketer Spend) view** via
the config field **`look_forward_view_id`**. This doc names that field directly:
it is the same field name in every brain, so naming it here
does not make the core vertical-specific.

`look_forward_view_id` is a **binding field** resolved per
`../../config-resolution.md`. If it is still the template
**placeholder** (no local override), the skill **STOPS** and states the
cohort/payback family is not bound to a look-forward view — pointing to the
first-run detection step — and does **NOT** pass a placeholder to the MCP. This
unbound-brain stop runs **before** the direction check below: **unbound-brain
 and wrong-direction are two independent layers** of the same
protection.

## Refuse-on-backward gate

`get_cohort_report` is natively a **look-forward** instrument — it anchors
cohorts on first-visit spend and accrues revenue **forward**, which is the "what
did I get for my spend" question payback asks. Run against a **backward-looking**
view it produces a **hybrid — correctly attributed data combined incorrectly** —
that no caveat repairs.

So before calling, read the resolved view's **direction** from
`list_project_views` (the `attribution_type` field: `forward` vs `backward`; the
exact field is verified against the live MCP at build). If the view is
**backward-looking**, **STOP and refuse** — do NOT call `get_cohort_report`.
Name the requirement: a **look-forward / Marketer Spend view**. This is a
**precondition, not a disclosable caveat** — the loud-defaults rule's disclose-and-proceed
pattern does not apply, because the output on a backward view is wrong in a way
no caveat repairs. Only a **look-forward** view proceeds.

## Read served values verbatim; never recompute

Per-cohort **Spend**, **Revenue-to-date**, **ROAS**, and the server-computed
**Break-Even age** are **read verbatim** — Attribution-warranted. The skill
**never recomputes** the ROAS or the Break-Even age: never re-derive a ratio by
**dividing raw numbers**, and never "check" a served ratio against your **own
division**. A re-derived ratio is a model-invented number wearing a served label
(the MCP-call face of the no-math rule).

## What a row's Spend is (vendor-confirmed)

A cohort row's **Spend** is **raw spend on that row's dates: not cumulative,
not attributed, not split** across channels by credit; only the revenue
age columns are cumulative (M1, M2, ..., or the day ages). At `period: Day`
with **one filter group**, a row's Spend is the raw spend on that date across
every filter in the group, sub-groups included (vendor-confirmed). Three caveats travel with any spend date read from a cohort row,
in plain words: spend dates are **as each platform reports them**, with no
timezone conversion; **manual spend** entered for a date range is spread
evenly across its days, so it never shows a single-day step; a group with **no
cost data shows 0**, which is a data question first, never "no
spend". **Never send an empty filter group** (the server refuses one): scope by a group that exists in the filter tree, or
leave the scope off.

## Lead with the server `## Summary`

The headline — paid-back count, median payback age, and the newest-vs-prior
trend — comes from the server-computed **`## Summary`** block. Quote it; do
**not** re-rank the cohorts or re-sum the matrix to build your own headline.

## Compare at the same age, never by totals

A newer cohort has had less time to accrue, so its Revenue-to-date and ROAS are
lower **by age, not by quality**. Compare cohorts at the **same age** (the MN
columns), **never by totals**. A **"—" cell means the cohort is young, not
failing** — never read a missing age column as a zero or a loss.

## Window is semantics — and on a look-forward view the lookback is inert

Payback runs on a **look-forward (Marketer Spend) view**. A saved view is a
**parameter pool**, not a report definition (the no-semantics rule in `../../always-on.md`; vendor-confirmed): it stores settings that a given type and report may not use. The
cohort report on a forward view does not use the lookback, so a stored value is
**inert** - the engine does not read it (vendor-confirmed). Whether a
lookback appears in a served record means nothing (the views list serves the
whole pool; project context and report headers omit it on forward views), and
payback output never names it as a basis. The authority, with the per-report
relevance table, is `../../look-forward-attribution.md`.
So two look-forward views that differ **only** in their lookback value are the
**same computation** — there is **no "does it pay back faster at a different
lookback?" sweep** to run, and a forward-view difference or **zero is never the
window**. Read payback as view-derived and fixed; changing the actual basis means
picking a **different view** (a different `view_id`). Forward reads are shaped by
the real mechanisms only: the **date range selecting touches**, the view's
**look-forward scope** (under Date range, **next-touch reassignment** under the
traffic/cutoff rule; under Lifetime no visit takes over, and the rows-vs-collected
revenue gap is credit held outside the range, never missing revenue), **cohort
immaturity** (settling), and **tracking** (the forward-view-zero drill-down in
`../../look-forward-attribution.md`).

**A filtered forward view:** one narrowed only by its event or an event property
filter serves the cohort read; one narrowed by its revenue group is a different basis and is asked
first (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the cohort read).

**What the cohort report does not use** (the parameter-pool rule; relevance table
in `../../look-forward-attribution.md`, vendor-confirmed): the
cohort report is **revenue-only**. It computes no conversions, so it ignores the
**conversion event** and the **event property filter**: never narrate or scope a
cohort result by either, and never key "closed-won" or any event name to cohort
revenue. Cohort revenue is the view's **revenue group**, read from
`list_project_views`. The **traffic option** changes cohort revenue, never cohort
spend: never explain a cohort spend change by the traffic option. When the
header echoes a field the report does not use, quote the header verbatim as the
ran-with record and say nothing more about that field.

**On a Lifetime view** (scope read from `list_project_views`), the cohort
report reads Lifetime (vendor-confirmed): rows sum to less than the revenue the
range collected, because each later purchase is shared across the whole journey
and only the in-range share shows. Never narrate that gap as missing, lost or
unattributed revenue. (The fractional-count trap does not arise here: the cohort
report counts no conversions.) Both forward scopes pass the refuse-on-backward
gate.

The familiar **dilution** mechanism — under linear, a longer lookback admits more
touchpoints per conversion, so per-touch credit dilutes — is a **backward /
lookback-view** property (real there: a different window is a **different
question, not different accuracy**). It does **not** apply to the look-forward
payback read; do not carry it into forward-view reasoning.

Also **backward-only**, and documented on the Attribution types page:
under Lookback Window a conversion with no visit inside the window drops out of
All Traffic and appears only in Raw Traffic, so a backward window shorter than
the journey **drops conversions**. It never applies to the look-forward payback
read.

## Async: polling URL verbatim

`get_cohort_report` is async: it returns one or more `started report polling`
URL(s). Surface them to the buyer **verbatim** — never suppressed, never
summarized away — kept with the report they belong to. They are the buyer's
audit trail.

## Basis separation — never mix with dashboard credit

Cohort revenue is **whole forward accrual**; it is **not** dashboard **fractional
multi-touch credit** and is **never** mixed with it in a sum, ratio, or change.
The skill states the basis of every figure; a payback skill therefore does
**not** call `get_dashboard_report` for the same reading.

## Structural / all-zero result (`../../zero-result-protocol.md`)

An all-zero or fully-`—` cohort report is a **data question before a tool
question**: diagnose the read (the event exists, the window is right, and the
view really is look-forward) before concluding. A true zero is possible, but
never narrate an empty cohort matrix as a finding without flagging it could be a
data / scope artifact. See `../../zero-result-protocol.md` for the fuller protocol;
this doc cross-references it rather than duplicating it.

## No-math (`../../no-math-discipline.md`)

Reading and comparing served values is permitted; model-invented numbers are
not. Cross-cohort comparison is an **at-same-age comparison of served values**
(which MN cell is larger) — a comparison, not arithmetic; no delta or percentage
is produced by the model. A served-value-vs-config comparison (e.g. served
Break-Even age vs a configured payback target) is a comparison of two known
values — no-math-safe — and recomputes nothing.

## High-stakes framing

A payback-based recommendation to cut or de-fund a cohort / channel is a
major shift → surface the **warranty boundary** before it, and name the
attribution model with an offer to re-run under another.
