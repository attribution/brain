---
name: break-even-payback-by-channel
description: Payback by acquisition channel in a B2B pipeline - how long each channel's spend takes to come back in closed-won revenue, and whether recent deal cohorts pay back slower. Use it for "how long until each channel earns back its spend in closed-won revenue," "which channels pay back fastest," "are recent deal cohorts paying back slower," "break-even by channel," "payback by acquisition month." Do not use for DTC customer cohorts, which cohort-payback-review reads.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_cohort_report mcp__plugin_attribution-brain_attribution__get_dashboard_report mcp__plugin_attribution-brain_attribution__whoami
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

Answers the B2B question "**how long does each acquisition channel take to earn
back its spend in closed-won revenue, and are recent cohorts paying back slower
than older ones?**" (Cohort revenue is the view's revenue group: it is called
closed-won only when that group is verified to count won deals alone.) It runs `get_cohort_report` on the look-forward view, scoped
per acquisition channel, and reads the server's payback values.

This is a **thin B2B wrapper** on the shared reading core
**`../../cohort-payback-discipline.md`** (the same core the DTC
`cohort-payback-review` wraps). The whole reading methodology —
refuse-on-backward, unbound-view stop, read-served-verbatim, never-recompute,
lead-with-Summary, compare-at-same-age, window-is-semantics, polling-verbatim,
basis separation — lives in that doc and is applied here by reference. This
wrapper adds only the B2B framing (**deal payback / acquisition channels**), the
B2B config binding, per-channel cohort-Source scoping, a **tool-entitlement preflight**
(`get_cohort_report` must be callable, checked via `whoami` before the binding
dance), and the B2B gates
(maturity **in months**, small-N verdict suppression, Unknown-Source honesty).
The count- and share-based gates read a **companion deal-won `get_dashboard_report`
snapshot** (the cohort matrix surfaces neither a deal count nor an Unknown-Source
share) **for gating and disclosure only** — never mixed as an operand with the
cohort accrual (a time-semantics hazard). It is a **reference
pattern**, not an invocable function.

## When to trigger

- The user asks how long a channel takes to earn back its spend in closed-won
  revenue, which channels pay back fastest, whether recent deal cohorts pay back
  slower, or about break-even / payback by acquisition month or channel.

Do NOT trigger:

- For "what did each channel cost per opportunity" — that's `cost-per-opportunity`.
- For "where did closed-won revenue come from" (single-period attribution, no
  payback) — that's `closed-won-revenue-attribution`.
- For MQL/SQL/opportunity **stage-conversion** rates — deferred.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_cohort_report` — the workhorse, on the look-forward view, scoped per
  channel via `filter_group_ids` (the Source selector — the B2B "by channel"
  layer). Async: it returns `started report polling` URL(s) passed through
  **verbatim**.
- `list_project_views` (or `get_project_context`) — to read the resolved view's
  **direction** (`attribution_type`: `forward` vs `backward`) BEFORE calling, for
  the refuse-on-backward gate (`../orientation/SKILL.md`).
- `get_dashboard_report` — a **companion read, GATE AND DISCLOSURE ONLY**. The live cohort matrix surfaces no per-cohort deal count and no
  Unknown-Source share, so this companion, keyed to the **deal-won event over the
  cohort-formation window** (the same `start`/`end` that selected the cohorts),
  supplies exactly two things: per-channel **Conversions** (deal counts) for the
  `deal_count_materiality_floor` small-N gate, and the **Unknown Source** row's
  share for the `unknown_source_alert_share` disclosure. **No companion value is
  ever an operand with a cohort value** — counts gate verdicts, the share triggers
  disclosure, nothing else. The hazard here is **TIME-SEMANTICS MIXING** (an
  accrual matrix and a period snapshot never exchange numbers), **not** the
  paths/dashboard basis rule — both reads are dashboard-family fractional, so
  the paths rule is not implicated. The companion window is **named in the
  output** so the gate's basis is visible. The cohort accrual reading itself
  still mixes with nothing (`../../cohort-payback-discipline.md`).
- `whoami` — the **tool-entitlement preflight (third gate)**. Read the
  `mcp_tools` claim and the exposed tool list and confirm `get_cohort_report`
  is callable **before** the binding dance; if it is not (a `dashboard_only`
  preset), stop with the escalation message rather than starting to bind. The
  claim resolves to a wildcard, a dashboard-only fallback, a deny-all, or a
  whitelist with presets; the exposed list is authoritative.
- The **code-execution tool** - computes only the action box's Plan-line
  re-check date (a date already in the output plus the configured duration),
  labeled the brain's calculation (`../../decision-framework.md`, `DF-GRAMMAR`). No metric
  arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field still
on its template placeholder means the brain is unbound — the skill stops rather
than passing a placeholder to the MCP. Reads:

- `look_forward_view_id` — **binding field**: the look-forward (Marketer Spend)
  view the cohort report requires. If it is the template **placeholder**, the
  skill **stops** (unbound) **before** the direction check — the two
  independent layers described in `../../cohort-payback-discipline.md`.
- `primary_conversion_event` — the **deal-won** event, passed as
  `conversion_event_name` to the companion `get_dashboard_report` only, never
  to `get_cohort_report`, which is revenue-only and ignores it (the
  parameter-pool rule).
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon **in months**; drives the maturity
  label (immature cohorts withheld / provisional — the immaturity trap).
- `deal_count_materiality_floor` — below it a per-channel cohort verdict
  degrades to an observation (`../../small-n-verdict-suppression.md`).
- `payback_target_months` — the served Break-Even age is compared against it (a
  comparison of two known values — no-math-safe; the age is never recomputed).
- `unknown_source_alert_share` — above it, force the Unknown-Source disclosure.

Skills disclose reliance on any still-loud-marked default.

## Protocol

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

Apply the shared core end to end (`../../cohort-payback-discipline.md`); the
B2B-specific binding, scoping, and gates:

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol — reuse
   `get_project_context`'s result if visible, else call it.

2. **Tool-entitlement preflight (third gate) — before the binding dance.** Call
   `whoami` and read its `mcp_tools` claim and the exposed tool list (the claim
   resolves to a wildcard, a dashboard-only fallback, a deny-all, or a whitelist
   with presets; the exposed list is authoritative). If `get_cohort_report` is
   **not** exposed (e.g. a `dashboard_only` preset), **STOP** before resolving
   any binding field and say, in marketer language: *"This connection can't run
   payback analysis yet — your Attribution admin needs to widen its access to
   include cohort reporting."* The three gates, in order: **tools entitled →
   config bound → view exists.**

3. **Resolve the look-forward view (binding), then refuse-on-backward.** Resolve
   `look_forward_view_id`; if it is the placeholder, **STOP** (unbound).
   Otherwise read the view's `attribution_type` and **refuse on a backward view**
    — name the look-forward / Marketer Spend requirement; do not narrate
   the hybrid. **Any binding write is gated:** if the buyer chooses to bind (now
   or after a look-forward view is created), that write to `brain-config.local.md`
   goes through the single config-write gate (`../../config-resolution.md`)
   — show the exact intended write, get an explicit yes, then write; never
   announce-then-write.

4. **Resolve event and model.** Consult `../pick-conversion-event/SKILL.md`
   (collapses to `primary_conversion_event`, the deal-won event; new-vs-returning
   is out of scope) and `../pick-attribution-model/SKILL.md`. The event keys
   the companion dashboard read only; the cohort call carries none, and no
   cohort output is narrated or scoped by an event or the event property filter.
   **Read the revenue group from `list_project_views`.** Call cohort revenue
   "closed-won" only when the bound view's revenue group is verified to contain
   only the deal-won event; otherwise call it revenue as your revenue setting
   counts it, stated as a correctable assumption. The same rule covers the
   companion dashboard's revenue figures (dashboard revenue is the view's
   revenue group too): never "deal-won revenue" unless the group is verified.

5. **Scope per channel and call `get_cohort_report`** with `look_forward_view_id`
   as `view_id`, `period` = Month, and `filter_group_ids` for each acquisition
   channel of interest (the Source scoping). Surface every `started report
   polling` URL **verbatim**. **Then read the companion
   `get_dashboard_report`** keyed to the deal-won event over the **same
   cohort-formation window** — GATE AND DISCLOSURE ONLY (per-channel Conversions
   for the small-N floor, the Unknown Source row's share for disclosure). Name
   that window in the output; surface its polling URL verbatim too.
   **Spend on a cohort row** is raw spend on that row's dates, not
   attributed, not cumulative and not split; only the revenue age columns are
   cumulative. Never send an empty filter group (`../../cohort-payback-discipline.md`,
   What a row's Spend is).

6. **Read per the core:** lead with the server `## Summary`; read
   Spend / Revenue-to-date / ROAS / Break-Even verbatim and recompute nothing; compare cohorts at the **same age** (a "—" cell is young, not
   failing); the lookback is **inert on this look-forward view** by the
   parameter-pool rule and is never named as a basis, whether or not a
   record serves it, so a different lookback value is the same computation, never a faster/slower
   payback and never the cause of a zero (window-is-semantics, per
   `../../look-forward-attribution.md`).

7. **Apply the B2B gates** — the count- and share-based gates read the
   **companion deal-won snapshot** (step 5), never the cohort matrix; a companion
   value only gates or discloses, it is **never combined** with a cohort value
   (time-semantics mixing):
   - **Maturity in months** (`sales_cycle_days`): label immature channel-cohorts
     provisional or withhold them — the immaturity trap.
   - **Small-N** (`deal_count_materiality_floor`,
     `../../small-n-verdict-suppression.md`): read the channel's **deal count** from
     the companion snapshot's Conversions; a channel below the floor degrades to
     an **observation, not a verdict** — one deal moves every ratio. The count
     gates only; it is never an operand with the cohort accrual.
   - **Unknown-Source** (`unknown_source_alert_share`): read the **Unknown Source
     row's share** from the companion snapshot; above the threshold, disclose it
     prominently — **never redistribute it, never read it as a channel verdict**
     (the Unknown-Source disclosure rule in `../../always-on.md`). The share is a disclosure trigger only.
   - **Served-vs-target:** compare the served Break-Even age against
     `payback_target_months` (two known values — no-math-safe).

8. **High-stakes framing.** A recommendation to cut / de-fund a channel is a
   major shift → surface the **warranty boundary** (once per session) before it; name the
   model and offer a re-run.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md` and `../../cohort-payback-discipline.md`: the ban
is on model-invented numbers; reading and comparing served values is permitted.
Per-cohort Spend, Revenue-to-date, **ROAS**, and **Break-Even age** are read
verbatim and **never recomputed**. Cross-cohort comparison is
an at-same-age comparison of served values, not arithmetic. The served
Break-Even-vs-`payback_target_months` check is a comparison of two known values.
Small-N suppression **withholds a verdict, it never invents a corrected number**.
An all-zero / fully-"—" cohort report is a **data question**
(`../../zero-result-protocol.md`) — diagnose before concluding.
The companion deal-won snapshot's counts and Unknown-Source share **gate and
disclose only** — no companion value is ever an operand with a cohort accrual
value (**time-semantics mixing**, an accrual matrix and a period snapshot never
exchanging numbers; this is not the paths rule, as both reads are
dashboard-family fractional). Cohort accrual is still never mixed with
whole-journey paths credit.

## Output format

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

**The ladder bounds the verb** (`DF-LADDER`). Matured cohorts inside target sit
on the hold rung; an immature cohort is watch-only (`DF-MATURITY`), with a
re-check dated one sales cycle past the cohort window's end. A sub-floor
channel stays out of the box (`DF-FLOOR`), fenced as watching-not-acting with
its metric and re-check.

**Handoff for losers: to an experiment, not a reallocation.** A verdict-eligible
loser (above the deal-count floor, matured past the sales cycle, not breaking
even inside target) is handed to a **pause or holdout test** (`DF-TEST`),
written in the Plan form. The brain has no B2B reallocation skill: a
dashboard-basis reallocation would misread recent spend on a long cycle. When
there are no verdict-eligible losers, say so in one line.

Because this skill pulls a companion `get_dashboard_report` alongside the cohort read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure:

```
Analysis: break-even payback by channel

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

If the resolved view is **backward-looking**, the output is the refusal — the
requirement (a look-forward / Marketer Spend view), not a table.

## Closing

End with one specific next step. Examples:

- *Next: re-read the immature cohorts at the next month-end once they age past
  the sales cycle, to confirm whether the payback trend holds.*
- *Next: scope the cohort report to your top paid channel to read its
  channel-specific payback against the target.*
- *Next: tell me which of your views is the look-forward (Marketer Spend)
  one, so this review can run.*

Never close with filler.

## Example trigger phrases

- "How long until each channel earns back its spend in closed-won revenue?"
- "Which acquisition channels pay back fastest?"
- "Are recent deal cohorts paying back slower than older ones?"
- "Show me break-even by channel."
- "What's my payback by acquisition month?"
