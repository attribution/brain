---
name: closed-won-revenue-attribution
description: Where closed-won revenue came from, channel by channel, in a B2B pipeline - revenue, return and profit per channel on the deal-won event, with the share no source claims shown plainly. Use it for "where did our closed-won revenue come from," "which channels drove won deals," "closed-won revenue by channel," "what's my deal attribution," "how much pipeline revenue came from each source." Do not use for what an opportunity costs, which cost-per-opportunity answers.
metadata:
  brain: "b2b-enterprise-slg"
  version: "1.0.0"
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

Answers "**where did our closed-won revenue actually come from, by channel, under
multi-touch attribution?**" from `get_dashboard_report` keyed to the
**deal-won event**: per-channel Revenue, Conversions (deals), ROAS, Cost Per
Conversion (cost per won deal), and Profit (loss). The **load-bearing** move
is **Unknown-Source honesty**: the touchless / CRM-imported share is disclosed
prominently, **never redistributed, and never ranked as a channel win**.

## When to trigger

- Where closed-won revenue came from, which channels drove won deals, deal
  attribution by channel / source.

Do NOT trigger:

- For deal payback / break-even by channel — that's `break-even-payback-by-channel`.
- For cost per opportunity — that's `cost-per-opportunity`.
- For MQL/SQL/opportunity **stage-conversion** analysis — deferred.
- For new-vs-returning / first-time customer questions — not answerable in this brain version: no B2B skill performs the split.

## Required tools

- `get_dashboard_report` — keyed to the deal-won `primary_conversion_event` via
  `conversion_event_name`. Async: surface its `started report polling` URL
  **verbatim**.
- `list_project_views` / `get_project_context` — orientation and the resolved
  view's settings (`../orientation/SKILL.md`).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`; a binding field still on its
placeholder means the brain is unbound — the skill stops rather than pass a
placeholder to the MCP. Reads:

- `default_view_id` — **binding field**: the view to run on.
- `primary_conversion_event` — **binding field**: the deal-won event, passed as
  `conversion_event_name`.
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon; recent periods **understate**
  revenue.
- `deal_count_materiality_floor` — below it a channel verdict is an
  observation (`../../small-n-verdict-suppression.md`).
- `unknown_source_alert_share` — above it, force the prominent Unknown-Source
  disclosure.

## Protocol

1. **Establish project context.** Reuse `get_project_context` if visible, else
   call it (`../orientation/SKILL.md`).

2. **Resolve binding and event.** Resolve `default_view_id` and
   `primary_conversion_event` per `../../config-resolution.md`; stop on a
   placeholder. Resolve the model (`../pick-attribution-model/SKILL.md`).
   **Read the revenue group from `list_project_views`.** Dashboard Revenue is
   the view's revenue group: call it "closed-won" or "deal-won" revenue only
   when that group is verified to contain only the deal-won event; otherwise
   revenue as your revenue setting counts it, stated once as a correctable
   assumption.

3. **Call `get_dashboard_report`** with the view, `conversion_event_name` = the
   deal-won event, `attribution_model`, and the date range. Surface the
   `started report polling` URL **verbatim**.

4. **Lead with the server `## Summary`**, quoted, not re-ranked or re-summed;
   per-channel figures **verbatim**, served ratios **never recomputed**.

5. **Unknown-Source disclosure (load-bearing).** When the **Unknown Source**
   share of revenue exceeds `unknown_source_alert_share`, **disclose it
   prominently**; **never redistribute** it or **rank Unknown Source as a channel win** (the Unknown-Source disclosure rule in `../../always-on.md`).
   If very large, say channel attribution covers only the remainder.

6. **Apply the other B2B gates:**
   - **Small-N** (`deal_count_materiality_floor`): below the floor, an
     **observation, not a verdict**.
   - **Maturity in months** (`sales_cycle_days`): recent periods **understate**
     revenue — not-yet-settled, **not** a channel failing.
   - **Window-is-semantics:** on a backward view, name its lookback (on a forward
     view the lookback does not apply: the parameter-pool rule); a different
     window means a different view, not a knob.

7. **High-stakes framing.** A cut / de-fund recommendation on this read →
   surface the **warranty boundary** (once per session); name the model and
   offer a re-run.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: figures **read verbatim**, ratios **never
recomputed**, headlines from the server `## Summary`; the Unknown-Source share
**disclosed, never redistributed**; small-N **withholds a verdict, it never
invents a number**. An all-zero report is a **data question**
(`../../zero-result-protocol.md`) — diagnose the read before concluding.

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
the label (and the warranty, the canonical boundary, once per session in its
fixed position, `../../output-formatting/warranty-boundary.md`, Warranty boundary; there is no
adapted form), then the reads with their links and audit lines, then the
headline and the data, then what it means, then **what to do: the action
box** (built as that section says, after the data it rests on, never above
it), then the standing lines, then "Next:".

Per `../../output-formatting.md`, with this structure:

```
Analysis: closed-won revenue by channel

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <deal-won event> · revenue: <revenue group, verified won-only or not> · <date range> · why: <lens and period reason>

### Headline (from the server Summary)
<total revenue, top revenue channels — quoted, not re-derived; "closed-won"
only when the revenue group is verified won-only, else "revenue as your revenue
setting counts it" with the correctable assumption>

### Revenue by channel (served values, read verbatim)
| Channel | Revenue | Deals | ROAS | Cost per won deal | Profit (loss) |

### Unknown-Source disclosure (load-bearing; never a verdict)
<what share of revenue is Unknown Source; never redistributed, never ranked>

### Small-N
<any channel below the materiality floor → observation, not a verdict>

### Maturity
<recent periods understate revenue — deals lag the cycle; not a failing channel>

Next: <one specific next step>.
```

## Closing

One specific next step; never filler.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "Where did our closed-won revenue come from?"
- "Show me closed-won revenue by channel."
