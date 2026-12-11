---
name: closed-won-revenue-attribution
description: Channel by channel in a B2B pipeline, two reads on one report - where closed-won revenue came from (revenue, return and profit on the deal-won event, the unclaimed share shown plainly), and what a sales opportunity costs and how that cost is trending. Use it for "where did our closed-won revenue come from," "which channels drove won deals," "closed-won revenue by channel," "what's my cost per opportunity," "CPO by channel," "how is cost per opp trending." Do not use for payback by channel.
metadata:
  brain: "b2b-enterprise-slg"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Closed-Won Revenue Attribution

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Two reads of `get_dashboard_report` by channel, under multi-touch attribution; run the one the question asks:

- **Won deals:** "**where did our closed-won revenue actually come from, by channel?**", keyed to the **deal-won
  event**: per-channel Revenue, Conversions (deals), ROAS, Cost Per Conversion (cost per won deal), and Profit (loss).
- **Cost per opportunity:** "**what does it cost each channel to generate a sales opportunity, and how is that
  trending?**", keyed to the **opportunity-created event**: the served **Cost Per Conversion** **is**
  cost-per-opportunity (CPO).

The **load-bearing** move in both is **Unknown-Source honesty**: the touchless / CRM-imported share is disclosed
prominently, **never redistributed, and never ranked as a channel win**.

## When to trigger

- Where closed-won revenue came from, which channels drove won deals, deal attribution by channel / source.
- What an opportunity costs by channel, the cheapest channels, or the CPO trend.

Do NOT trigger:

- For deal payback / break-even by channel — that's `cohort-payback-review`.
- For an **opportunity-to-won conversion rate** or any MQL/SQL/opportunity **stage-conversion** analysis (the
  deferred **stage-level** half). This skill produces **no** stage rate.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_dashboard_report` — keyed via `conversion_event_name` to the deal-won `primary_conversion_event` (won deals) or
  the `opportunity_event` (cost per opportunity: **Cost Per Conversion** = CPO, **Conversions** = opportunities,
  **Spend**). Async: surface its `started report polling` URL **verbatim**.
- `list_project_views` / `get_project_context` — orientation and the resolved view's settings
  (`../orientation/SKILL.md`).

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
still on its placeholder means the brain is unbound — the skill stops rather than pass a placeholder to the MCP.
Reads:

- `default_view_id` — **binding field**: the view to run on.
- `primary_conversion_event` (won deals) or `opportunity_event` (cost per opportunity) — **binding field**: passed as
  `conversion_event_name`.
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon; recent periods **understate** revenue, and recent CPO is provisional.
- `deal_count_materiality_floor` — below it a channel's figure is an observation
  (`../../small-n-verdict-suppression.md`).
- `unknown_source_alert_share` — above it, force the prominent Unknown-Source disclosure.
- `cpo_target` — cost per opportunity only; optional, ships **unset**, and the skill says when none is set.

## Protocol

1. **Establish project context.** Reuse `get_project_context` if visible, else call it (`../orientation/SKILL.md`).

2. **Resolve binding and event.** Resolve `default_view_id` and the read's event per `../../config-resolution.md`;
   stop on a placeholder. Resolve the model (`../pick-attribution-model/SKILL.md`). **Won deals: read the revenue
   group from `list_project_views`.** Dashboard Revenue is the view's revenue group: call it "closed-won" or
   "deal-won" revenue only when that group is verified to contain only the deal-won event; otherwise revenue as your
   revenue setting counts it, stated once as a correctable assumption.

3. **Call `get_dashboard_report`** with the view, `conversion_event_name` = the read's event, `attribution_model`, and
   the date range. Surface the `started report polling` URL **verbatim**.

4. **Lead with the server `## Summary`**, quoted, not re-ranked or re-summed; per-channel figures **verbatim**, served
   ratios **never recomputed**: CPO is never "checked" from Spend and Conversions.

5. **Unknown-Source disclosure (load-bearing).** When the **Unknown Source** share (of revenue, or of opportunities)
   exceeds `unknown_source_alert_share`, **disclose it prominently**; **never redistribute** it or **rank Unknown
   Source as a channel win** (the Unknown-Source disclosure rule in `../../always-on.md`). If very large, say channel
   attribution covers only the remainder; its share only as served, never "80%+" or "most".

6. **Apply the other B2B gates:**
   - **Small-N** (the minimum deal count, never applied to opportunities): below the floor, an **observation, not a verdict**.
   - **Maturity in months** (`sales_cycle_days`): recent periods **understate** revenue and recent CPO is
     provisional — not-yet-settled, **not** a channel failing. Settled only from a code-computed age; with no code run,
     "not calculated" and the period provisional.
   - **Window-is-semantics:** on a backward view, name its lookback (on a forward view the lookback does not apply:
     the parameter-pool rule); a different window means a different view, not a knob.
   - **Cost per opportunity: served-CPO-vs-target** (`cpo_target`): if set, above / at / below, never recomputed; if
     unset, say so and skip. **No opportunity→won rate**, and no stage-to-stage rate of any kind.

7. **Cost per opportunity: optional cross-period trend.** If asked, the delta is **code-computed via the
   code-execution tool, inputs shown, labeled "calculated by code"**, on two reads of the same event; a settling
   period is flagged provisional.

8. **High-stakes framing.** A cut / de-fund recommendation on this read → surface the **warranty boundary** (once per
   session); name the model and offer a re-run.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears; with no code tool it never appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: figures **read verbatim**, ratios (served CPO included) **never recomputed**,
headlines from the server `## Summary`; trends are **calculated by code**; the Unknown-Source share **disclosed,
never redistributed**; small-N **withholds a verdict, it never invents a number**. An all-zero report is a **data
question** (`../../zero-result-protocol.md`) — diagnose event, window and view before concluding.

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
the label (and the warranty, the canonical boundary, once per session in its
fixed position, `../../output-formatting/warranty-boundary.md`, Warranty boundary; there is no
adapted form), then the reads with their links and audit lines, then the
headline and the data, then what it means, then **what to do: the action
box** (built as that section says, after the data it rests on, never above
it), then the standing lines, then "Next:".

In any multi-report read, apply `../../output-formatting/cross-report-verification.md`'s cross-report figure-verification rule — re-verify each served figure against its named source report before writing it.

Per `../../output-formatting.md`, with this structure (won deals; cost per opportunity in brackets):

```
Analysis: closed-won revenue by channel          [Analysis: cost per opportunity]

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <deal-won event> · revenue: <revenue group, verified won-only or not> · <date range> · why: <lens and period reason>
       [CPO: · <opportunity event> · in place of the deal-won event and revenue fields]

### Headline (from the server Summary)
<total revenue, top revenue channels — quoted, not re-derived; "closed-won"
only when the revenue group is verified won-only, else "revenue as your revenue
setting counts it" with the correctable assumption>
[CPO: total opportunities, blended CPO, top/bottom channels — quoted]

### Revenue by channel (served values, read verbatim)
| Channel | Revenue | Deals | ROAS | Cost per won deal | Profit (loss) |
[### Cost per opportunity by channel (served Cost Per Conversion, read verbatim)
| Channel | Spend | Cost Per Conversion (CPO) | Opportunities |]

### Unknown-Source disclosure (load-bearing; never a verdict)
<what share is Unknown Source; never redistributed, never ranked>

### Small-N
<any channel below the materiality floor → observation, not a verdict>

### Maturity
<recent periods understate revenue — deals lag the cycle; not a failing channel>

[### Target
<served CPO vs your per-opportunity target if set; else "no per-opportunity target set — comparison skipped">
(No opportunity→won rate — that is the deferred stage-level half.)]

Next: <one specific next step>.
```

## Closing

One specific next step (cost per opportunity: e.g. set a target CPO, saved only through the gate); never filler.

## Example trigger phrases

- "Where did our closed-won revenue come from?"
- "Show me closed-won revenue by channel."
- "What's my cost per opportunity by channel?"
- "How is cost per opp trending this quarter?"
