---
name: cost-per-opportunity
description: What it costs to generate a sales opportunity, channel by channel, and how that cost is trending in a B2B pipeline. Use it for "what's my cost per opportunity," "CPO by channel," "which channels generate the cheapest opportunities," "how is cost per opp trending this quarter," "cost per pipeline opportunity." Do not use for where closed-won revenue came from, which closed-won-revenue-attribution answers.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "b2b-enterprise-slg"
  version: "1.0.1"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Cost Per Opportunity

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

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

Answers "**what does it cost each channel to generate a sales opportunity, and
how is that trending?**" It runs `get_dashboard_report` keyed to the
**opportunity-created event** and reads the server's **Cost Per Conversion** — a
server-computed ratio that, with the opportunity event, **is** cost-per-opportunity
(the server has already divided spend by opportunity Conversions). It is a
**reference pattern**, not an invocable function.

It applies the B2B substrate disciplines by reference —
`../../small-n-verdict-suppression.md` (single-digit counts, one opportunity moves
every ratio), `../../no-math-discipline.md`, `../../config-resolution.md`,
`../../zero-result-protocol.md` — plus the months-scale maturity, window-is-semantics,
and Unknown-Source honesty gates.

## When to trigger

- The user asks what an opportunity costs by channel, which channels generate the
  cheapest opportunities, or how cost-per-opportunity is trending.

Do NOT trigger:

- For deal payback / break-even by channel — that's `break-even-payback-by-channel`.
- For "where did closed-won revenue come from" — that's `closed-won-revenue-attribution`.
- For an **opportunity-to-won conversion rate** or any MQL/SQL/opportunity
  **stage-conversion** analysis — that spans two stage events and is the deferred
  **stage-level** half. This skill produces **no** stage rate.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_dashboard_report` — keyed to the `opportunity_event` via
  `conversion_event_name`. The server serves **Cost Per Conversion** (= CPO),
  **Conversions** (opportunity count), **Spend**, and the rest. Async: surface
  its `started report polling` URL **verbatim**.
- `list_project_views` / `get_project_context` — orientation and the resolved
  view's settings (`../orientation/SKILL.md`).
- No look-forward precondition binds this skill: `get_dashboard_report` has no
  look-forward requirement, so the look-forward rule for cohorts does **not** apply here (only the
  cohort centerpiece binds it).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`; a binding field still on its
placeholder means the brain is unbound — the skill stops rather than pass a
placeholder to the MCP. Reads:

- `default_view_id` — **binding field**: the view to run on.
- `opportunity_event` — **binding field**: the opportunity-created event, passed
  as `conversion_event_name`. If it is the template placeholder, the skill stops
  (unbound).
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon in months (opportunities settle over
  part of the cycle → recent periods provisional).
- `deal_count_materiality_floor` — below it a per-channel CPO verdict degrades to
  an observation (`../../small-n-verdict-suppression.md`).
- `cpo_target` — the optional served-CPO-vs-target comparison; ships **unset** in
  the template, so the skill discloses when no target is set.
- `unknown_source_alert_share` — above it, force the Unknown-Source disclosure.

## Protocol

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol —
   reuse `get_project_context` if visible, else call it.

2. **Resolve binding and event.** Resolve `default_view_id` and
   `opportunity_event` per `../../config-resolution.md`; stop on a placeholder. Resolve the model (`../pick-attribution-model/SKILL.md`).

3. **Call `get_dashboard_report`** with the view, `conversion_event_name` =
   `opportunity_event`, `attribution_model`, and the date range. Surface the
   `started report polling` URL **verbatim**.

4. **Read CPO verbatim**. The per-channel **Cost Per
   Conversion** IS cost-per-opportunity — read it as returned. **Never recompute**
   it by dividing Spend by Conversions, and never "check" it against your own
   division: the server already divided, so the "spans two events" concern is
   resolved server-side. Lead with the server `## Summary`.

5. **Scope guard — no opportunity→won rate.** Do **NOT** compute an
   opportunity-to-won conversion rate (or any stage-to-stage rate); that spans two
   stage events and is the deferred stage-level half. This skill
   reports cost-per-opportunity only.

6. **Apply the B2B gates:**
   - **Small-N** (`deal_count_materiality_floor`,
     `../../small-n-verdict-suppression.md`): read the channel's opportunity count
     (Conversions); below the floor the CPO is an **observation, not a verdict** —
     one opportunity moves every ratio.
   - **Maturity in months** (`sales_cycle_days`): flag recent-period CPO
     provisional — opportunities are still landing.
   - **Unknown-Source** (`unknown_source_alert_share`): read the Unknown Source
     row's share of opportunities; above the threshold, disclose it — **never
     redistribute it, never read it as a channel verdict** (the Unknown-Source disclosure rule in `../../always-on.md`).
   - **Served-CPO-vs-target** (`cpo_target`): if a target is set, compare the
     served Cost Per Conversion against it **qualitatively** (above / at / below —
     two known values, no-math-safe; never recomputed). If `cpo_target` is unset,
     say so and skip the comparison (default-reliance disclosure).

7. **Optional cross-period trend.** If the user asks how CPO is trending, a
   week/quarter-over-quarter delta is **code-computed via the code-execution
   tool, inputs shown, labeled the brain's calculation** (source 2) — the
   model never does the arithmetic. Same-basis (two dashboard reads keyed to the
   same event), and a still-settling recent period is flagged provisional.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`: the served **Cost Per Conversion** (= CPO) is
Attribution-warranted and **read verbatim, never recomputed** —
a re-derived ratio is a model-invented number wearing a served label. The
served-CPO-vs-`cpo_target` check is a comparison of two known values (no-math-safe).
Any cross-period trend is **code-computed (the brain's calculation)**, never model mental
arithmetic. Small-N suppression **withholds a verdict, it never invents a
number**. **No opportunity→won rate is produced** (scope guard, step 5). An
all-zero report is a **data question** (`../../zero-result-protocol.md`) — diagnose the read (event, window, view) before concluding.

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

In any multi-report read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure:

```
Analysis: cost per opportunity

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <opportunity event> · <date range> · why: <lens and period reason>

### Headline (from the server Summary)
<total opportunities, blended CPO, top/bottom channels — quoted, not re-derived>

### Cost per opportunity by channel (served Cost Per Conversion, read verbatim)
| Channel | Spend | Cost Per Conversion (CPO) | Opportunities |

### Small-N
<any channel below the materiality floor → observation, not a verdict>

### Unknown-Source disclosure
<share disclosed above the alert threshold; never redistributed, never a verdict>

### Target
<served CPO vs cpo_target if set; else "no per-opportunity target set — comparison skipped">

(No opportunity→won rate — that is the deferred stage-level half.)

Next: <one specific next step>.
```

## Closing

End with one specific next step. Examples:

- *Next: tell me your target cost per opportunity so CPO can be read against
  it, not just in absolute terms (saved only through the gate).*
- *Next: pull the prior quarter and code-compute the CPO trend to see whether
  opportunity cost is rising.*
- *Next: investigate Channel Gamma's opportunity volume before trusting its CPO —
  it is below the materiality floor.*

Never close with filler.

## Example trigger phrases

- "What's my cost per opportunity by channel?"
- "Which channels generate the cheapest opportunities?"
- "How is cost per opp trending this quarter?"
- "What does it cost to create a pipeline opportunity?"
- "Show me CPO by channel."

<!-- TODO: once the stage events (MQL, SQL, opportunity, won) are verified to fire completely and without duplicates on a live account, design the stage-to-stage rates this skill declines today. -->
