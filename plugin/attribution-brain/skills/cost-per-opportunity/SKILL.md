---
name: cost-per-opportunity
description: What it costs to generate a sales opportunity, channel by channel, and how that cost is trending in a B2B pipeline. Use it for "what's my cost per opportunity," "CPO by channel," "which channels generate the cheapest opportunities," "how is cost per opp trending this quarter," "cost per pipeline opportunity." Do not use for where closed-won revenue came from, which closed-won-revenue-attribution answers.
metadata:
  brain: "b2b-enterprise-slg"
  version: "1.0.1"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Cost Per Opportunity

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Answers "**what does it cost each channel to generate a sales opportunity, and
how is that trending?**" by reading the served **Cost Per Conversion** of a
`get_dashboard_report` keyed to the **opportunity-created event**: that ratio
**is** cost-per-opportunity (CPO).

## When to trigger

- What an opportunity costs by channel, the cheapest channels, or the CPO trend.

Do NOT trigger:

- For deal payback / break-even by channel — that's `break-even-payback-by-channel`.
- For "where did closed-won revenue come from" — that's `closed-won-revenue-attribution`.
- For an **opportunity-to-won conversion rate** or any MQL/SQL/opportunity
  **stage-conversion** analysis (the deferred **stage-level** half). This
  skill produces **no** stage rate.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_dashboard_report` — keyed to the `opportunity_event` via
  `conversion_event_name`; serves **Cost Per Conversion** (= CPO),
  **Conversions** (opportunities) and **Spend**. Async: surface its
  `started report polling` URL **verbatim**.
- `list_project_views` / `get_project_context` — orientation and the resolved
  view's settings (`../orientation/SKILL.md`).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`; a binding field still on its
placeholder means the brain is unbound — the skill stops rather than pass a
placeholder to the MCP. Reads:

- `default_view_id` — **binding field**: the view to run on.
- `opportunity_event` — **binding field**: passed as `conversion_event_name`.
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon (recent periods provisional).
- `deal_count_materiality_floor` — below it a channel's CPO is an observation
  (`../../small-n-verdict-suppression.md`).
- `cpo_target` — optional; ships **unset**, and the skill says when none is set.
- `unknown_source_alert_share` — above it, force the Unknown-Source disclosure.

## Protocol

1. **Establish project context.** Reuse `get_project_context` if visible, else
   call it (`../orientation/SKILL.md`).

2. **Resolve binding and event.** Resolve `default_view_id` and
   `opportunity_event` per `../../config-resolution.md`; stop on a placeholder. Resolve the model (`../pick-attribution-model/SKILL.md`).

3. **Call `get_dashboard_report`** with the view, `conversion_event_name` =
   `opportunity_event`, `attribution_model`, and the date range. Surface the
   `started report polling` URL **verbatim**.

4. **Read CPO verbatim**. Per channel, Cost Per Conversion as returned;
   **never recompute** or "check" it from Spend and Conversions. Lead with the
   server `## Summary`.

5. **Scope guard — no opportunity→won rate.** No stage-to-stage rate of any kind.

6. **Apply the B2B gates:**
   - **Small-N** (`deal_count_materiality_floor`): below the floor, the CPO is
     an **observation, not a verdict**.
   - **Maturity in months** (`sales_cycle_days`): recent-period CPO is
     provisional.
   - **Unknown-Source** (`unknown_source_alert_share`): above it, disclose the
     share of opportunities — **never redistribute it, never read it as a channel verdict** (the Unknown-Source disclosure rule in `../../always-on.md`).
   - **Served-CPO-vs-target** (`cpo_target`): if set, above / at / below,
     never recomputed; if unset, say so and skip.

7. **Optional cross-period trend.** If asked, the delta is **code-computed via
   the code-execution tool, inputs shown, labeled "calculated by code"**, on
   two reads of the same event; a settling period is flagged provisional.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: served CPO is **read verbatim, never
recomputed**; trends are **calculated by code**; small-N **withholds a
verdict, it never invents a number**. An all-zero report is a **data question**
(`../../zero-result-protocol.md`): diagnose event, window and view first.

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
the label (and the warranty, the canonical boundary, once per session in its
fixed position, `../../output-formatting/warranty-boundary.md`, Warranty boundary; there is no
adapted form), then the reads with their links and audit lines, then the
headline and the data, then what it means, then **what to do: the action
box** (built as that section says, after the data it rests on, never above
it), then the standing lines, then "Next:".

In any multi-report read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure:

```
Analysis: cost per opportunity

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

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

One specific next step (e.g. set a target CPO, saved only through the gate);
never filler.

## Example trigger phrases

- "What's my cost per opportunity by channel?"
- "How is cost per opp trending this quarter?"
