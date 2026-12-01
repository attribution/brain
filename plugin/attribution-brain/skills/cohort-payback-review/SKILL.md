---
name: cohort-payback-review
description: CAC payback and cohort quality for a DTC brand - how long each month's newly acquired visitors take to earn back the spend that brought them, compared at the same age. Use it for "how long until my cohorts pay back," "are recent cohorts worse than older ones," "what's my payback by acquisition month," "cohort ROAS over time," "when does spend break even." Do not use for B2B deal payback by channel, which break-even-payback-by-channel reads.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_cohort_report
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
> (Marketer Spend) view (the no-semantics rule in `../../always-on.md`): **forward accrual has no time cap**;
> forward reach depends on the view's look-forward scope - the next touch and the
> view's traffic/cutoff rule under **Date range**, none under **Lifetime** (no
> visit takes over, so the cohort's rows sum to less than the range collected:
> credit held outside the range, never missing revenue); and the lookback, like
> any parameter the cohort report does not use, follows the parameter-pool rule:
> on this forward view a stored lookback is **inert**, never a forward time
> window. A forward-view zero is **never** a time-window cap - work the
> forward-view-zero drill-down in that doc (basis → reassignment → immaturity →
> tracking).
>
> **Scope reading:** read `look_forward_scope` from `list_project_views` for
> the bound look-forward view; never take it from a header or assume it.
> `date_range` or missing: read as usual. `lifetime`: the cohort report reads
> Lifetime, so never narrate the gap between the cohort rows and the revenue
> the range collected as missing, lost or unattributed revenue (it is credit
> held by visits outside the range), and say that conversions dated before the
> range are excluded. (The fractional-count trap does not arise: the cohort
> report counts no conversions.) Any other value: say the served value is
> unexpected and its meaning unverified, check the vendor changelog, and read
> with Date range behavior plus that disclosure. Both scopes pass the
> refuse-on-backward gate. The cohort report ignores the conversion event and
> the event property filter: never narrate or scope a cohort result by either
> (`../../look-forward-attribution/view-parameter-pool.md`, section 1).

## What this skill does

Answers DTC **CAC-payback and cohort-quality** questions — how long a cohort of
**newly-acquired visitors** takes to earn back its acquisition spend, and whether
recent cohorts are paying back faster or slower than older ones — by running
`get_cohort_report` and reading its server-computed values.

This skill is a **thin DTC wrapper** on the shared reading core
**`../../cohort-payback-discipline.md`**. The whole reading methodology — the
refuse-on-backward gate, the unbound-view stop, read-served-verbatim,
never-recompute, lead-with-Summary, compare-at-same-age, window-is-semantics,
polling-URL-verbatim, and basis separation — lives in that doc and is applied
here by reference. The wrapper adds only the DTC framing (CAC
payback / newly-acquired visitors), the DTC config binding, and the composition.
It is a **reference pattern**, not an invocable function.

## When to trigger

- The user asks how long until a cohort pays back, what CAC payback looks
  like by acquisition month/week, whether recent cohorts are worse than
  older ones, or about LTV / ROAS by acquisition cohort.

Do NOT trigger:

- For single-period "how is X performing" or "where am I losing money"
  questions — that's `weekly-pacing-review` / `profit-leak-finder` on
  `get_dashboard_report` (a different basis; do not mix).
- For new-vs-returning / first-time-vs-repeat customer questions — that's
  `new-vs-returning-split` (the customer-segment gate);
  cohort payback is not a new-vs-returning split.
- For journey / assist-path questions — that's `journey-patterns`.

## Required tools

- `get_cohort_report` — the workhorse. Async: it returns one or more
  `started report polling` URL(s) that pass through **verbatim**.
- `list_project_views` (or `get_project_context`) — to read the resolved
  view's **direction** (`attribution_type`: `forward` vs `backward`) BEFORE
  calling, for the refuse-on-backward gate. Prefer `list_project_views`
  (authoritative per-view settings; `../orientation/SKILL.md`).
- Deliberately does **not** call `get_dashboard_report`: dashboard Conversions
  are fractional multi-touch credit on a different basis and must never be
  mixed with cohort revenue accrual (`../../cohort-payback-discipline.md`).
- The **code-execution tool** - computes only the action box's Plan-line
  re-check date (a date already in the output plus the configured duration),
  labeled the brain's calculation (`../../decision-framework.md`, `DF-GRAMMAR`). No metric
  arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field still
on its template placeholder means the brain is unbound — the skill stops and
says so rather than passing a placeholder to the MCP. Reads:

- `look_forward_view_id` — a **binding field**: the look-forward (Marketer
  Spend) view the cohort report requires. If it is still the template
  **placeholder**, the skill **stops** (unbound-brain) **before**
  the direction check — the two independent layers described in
  `../../cohort-payback-discipline.md`.
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — **not passed** to `get_cohort_report`: the cohort
  report is revenue-only and ignores the conversion event (the parameter-pool
  rule). Cohort revenue is the view's revenue group, read from
  `list_project_views`.

No methodology thresholds — this skill reads and compares served values; it
has no verdict thresholds of its own. It reads the framework-selection field
(`decision_framework`) for the action box's legend line, and the
**code-execution tool** computes the Plan line's re-check date
(the brain's calculation, `DF-GRAMMAR`).

## Protocol

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

Apply the shared core end to end: **`../../cohort-payback-discipline.md`**. The
DTC-specific binding and framing:

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol —
   reuse `get_project_context`'s result if already visible, else call it.

2. **Resolve the look-forward view (binding), then the refuse-on-backward
   gate.** Resolve `look_forward_view_id` per `../../config-resolution.md`; if it
   is the placeholder, **STOP** (unbound). Otherwise read the view's
   `attribution_type` and **refuse on a backward view** per the core doc — name
   the look-forward / Marketer Spend requirement, do not narrate the hybrid.
   **Any binding write is gated:** if the buyer then chooses to bind, that write
   to `brain-config.local.md` goes through the single config-write gate
   (`../../config-resolution.md`) — show the exact intended write, get an
   explicit yes, then write; never announce-then-write.

3. **Resolve the model and read the view's settings.** Consult
   `../pick-attribution-model/SKILL.md` (`primary_attribution_model` unless the
   user named one). No conversion event is resolved for the cohort call: the
   cohort report ignores it (and the event property filter), so no cohort
   output is narrated or scoped by an event; `../pick-conversion-event/SKILL.md`
   applies only to its new-vs-returning gate, which stays out of scope. A forward view narrowed only by its event or an event property
   filter serves this read; one narrowed by its revenue group is asked first
   (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the
   cohort read). From `list_project_views`, read the bound view's revenue group and
   `look_forward_scope` (scope reading, above).

4. **Choose the cohort `period` and range** (default Month) and **call
   `get_cohort_report`** with `look_forward_view_id` as `view_id`. Surface its
   `started report polling` URL(s) **verbatim**.
   **Spend on a cohort row** is raw spend on that row's dates, not
   attributed, not cumulative and not split; only the revenue age columns are
   cumulative. Never send an empty filter group (`../../cohort-payback-discipline.md`,
   What a row's Spend is).

5. **Read per the core:** lead with the server `## Summary`; read the
   matrix verbatim and recompute nothing; compare cohorts at the same
   age (a "—" cell is young, not failing); the lookback is **inert on this
   look-forward view** by the parameter-pool rule and is never named
   as a basis, whether or not a record serves it, so a different lookback value is the same
   computation, never a faster/slower payback and never the cause of a zero
   (window-is-semantics, per `../../look-forward-attribution.md`). Frame all of it
   as DTC **CAC payback for newly-acquired visitors**.

6. **High-stakes framing.** A recommendation to cut / de-fund a cohort or
   channel is a major shift → surface the **warranty boundary** (once per session) before
   it; name the model and offer a re-run.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md` and `../../cohort-payback-discipline.md`: the ban
is on model-invented numbers; reading and comparing served values is permitted.
Per-cohort Spend, Revenue-to-date, **ROAS**, and **Break-Even age** are read
verbatim and **never recomputed**; cross-cohort comparison is
an at-same-age comparison of served values, not arithmetic; a "—" cell carries
no value. An all-zero / fully-`—` cohort report is a **data question**
(`../../zero-result-protocol.md`) — diagnose the read before
concluding, and never narrate an empty matrix as a finding. Cohort revenue
(whole forward accrual) is never mixed with dashboard fractional credit.

## Output format

**A partial current month.** When the cohort read includes the
current month, it is younger than a month: say "October is N days old and is
counted but not compared" (N, the days from the month's first day to the
as-of date, is the brain's calculation, by the code tool; on a local surface,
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

**The box is a plan, not a posture** (`../../decision-framework.md`; the
plan-bearing action boxes in `../../output-formatting.md`). Every justification
cites its framework rule in plain words ("our rule: a test settles an unclear result"), the code in the box's audit line; a call not derivable
from a cited rule is labeled "(judgment)". Every non-certain bullet carries a
**Plan** line: the adjudicating metric with the report to re-run, the re-check
date (computed by the code-execution tool from a date already in the output
plus the configured duration, labeled the brain's calculation, never mental math), and
the reversal condition. One legend line under the box says whether the
decision framework is still the generic default: read the framework-selection
field in the brain's config and disclose reliance while it carries its loud
marker.

**Tight constraints, restated here because live output drifts from them:**

- **Every bullet cites a framework section or is labeled "(judgment)" - the
  tracking bullet included.** "Fix tracking first" cites `DF-LADDER` (a
  tracking gap caps the ladder); it is not exempt because it looks obvious.
- **One number per justification.** Any further figure stays in the data
  above the box, where it keeps its report link.
- **Regular dashes only** (" - "), never an em-dash or en-dash: in the
  headlines, the justifications, the Plan lines, **and the legend line**
  ("Our rules: your decision framework - the generic default, which you
  haven't customized.").

**Offer to record the plan (the plan ledger).** The box ends, directly under
the legend line, with one plain-text offer - not a numbered item: "Want me to
save this as your plan and track the tests? I'll show you exactly what I'd
record first.
If you want it narrower or staged, say so - this plan is a proposal." In Claude chat with no state backend, the plan-file line replaces it (`../../output-formatting.md`): no chat line says "track the tests". It is a write-gate offer (`../../config-resolution/plan-ledger.md`, Plan and
test ledger): nothing is written until the buyer sees the exact entries and
says yes. Each test entry carries its baseline (figure, link, window, basis)
and its threshold (the brain's moved-threshold default unless overridden, and
disclosed) - a test without both is not adjudicable and is not offered for the
ledger. The offer never displaces the next step: when an Unknown-Source
disclosure above the alert share appears, the next-step section still begins
with fixing tracking.

**When the buyer pushes back on scope, re-prescribe within the framework**
(`../../decision-framework.md`, `DF-GRAMMAR`, Buyer-revised scope). Narrower,
staged, or a holdout instead of a pause-and-watch: revise and re-prescribe
through the same grammar and the same write gate. Looser than the evidence
supports: say it is outside the framework and record it only as the buyer's
own call, never prescribe it.

**The ladder bounds the verb** (`DF-LADDER`). Matured cohorts that pay back sit
on the hold rung; a young or still-accruing cohort is watch-only
(`DF-MATURITY`), with a re-check dated one cohort period past the cohort
window's end.

**Handoff for losers: to an experiment, not a reallocation.** A matured cohort
that has not broken even is handed to a **pause or holdout test**
(`DF-TEST`), written in the Plan form. This skill's cohorts are not scoped by
channel, so there are no channel candidates to hand to
`budget-reallocation-grounded`. When there are no verdict-eligible losers, say
so in one line.

Per `../../output-formatting.md`, with this structure:

```
Analysis: cohort payback review

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

If the resolved view is **backward-looking**, the output is the refusal — the
requirement (a look-forward / Marketer Spend view), not a table.

## Closing

End with one specific next step. Examples:

- *Next: compare the newest cohort against the prior one at M1 and M2 once it
  ages in, to confirm whether the declining trend holds.*
- *Next: if payback is lengthening, run `profit-leak-finder` on the same
  window to see which paid leaves are dragging recent cohorts.*
- *Next: tell me which of your views is the look-forward (Marketer Spend)
  one, so this review can run.*

Never close with filler.

## Example trigger phrases

- "How long until my cohorts pay back?"
- "Are recent cohorts worse than older ones?"
- "What's my CAC payback by acquisition month?"
- "Show me cohort ROAS over time."
- "When does my spend break even?"
