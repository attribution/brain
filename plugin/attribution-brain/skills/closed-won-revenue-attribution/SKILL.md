---
name: closed-won-revenue-attribution
description: Where closed-won revenue came from, channel by channel, in a B2B pipeline - revenue, return and profit per channel on the deal-won event, with the share no source claims shown plainly. Use it for "where did our closed-won revenue come from," "which channels drove won deals," "closed-won revenue by channel," "what's my deal attribution," "how much pipeline revenue came from each source." Do not use for what an opportunity costs, which cost-per-opportunity answers.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "b2b-enterprise-slg"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Closed-Won Revenue Attribution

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

Answers "**where did our closed-won revenue actually come from, by channel, under
multi-touch attribution?**" It runs `get_dashboard_report` keyed to the
**deal-won event** and reads the server's per-channel Revenue (the view's
revenue group: closed-won revenue only when that group is verified to contain
only the deal-won event), Conversions (deal count), ROAS, Cost Per Conversion (cost per won
deal), and Profit (loss). It is a **reference pattern**, not an invocable
function.

The **load-bearing** move for this vertical is **Unknown-Source honesty**: in
B2B a large share of revenue sits on **Unknown Source** (touchless /
CRM-imported deals). This skill discloses that share prominently, **never
redistributes it, and never ranks it as a channel win**. It applies the B2B
substrate by reference — `../../small-n-verdict-suppression.md`,
`../../no-math-discipline.md`, `../../config-resolution.md`,
`../../zero-result-protocol.md` — plus months-scale maturity and window-is-semantics.

## When to trigger

- The user asks where closed-won revenue came from, which channels drove won
  deals, or about deal attribution by channel / source.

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
- No look-forward precondition binds this skill: `get_dashboard_report` has no
  look-forward requirement, so the look-forward rule for cohorts does **not** apply (only the
  cohort centerpiece binds it).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`; a binding field still on its
placeholder means the brain is unbound — the skill stops rather than pass a
placeholder to the MCP. Reads:

- `default_view_id` — **binding field**: the view to run on.
- `primary_conversion_event` — **binding field**: the deal-won event, passed as
  `conversion_event_name`. If it is the placeholder, the skill stops.
- `primary_attribution_model` — passed as `attribution_model`.
- `sales_cycle_days` — the settling horizon in months; recent periods
  **understate** revenue (deals lag the cycle).
- `deal_count_materiality_floor` — below it a per-channel verdict degrades to an
  observation (`../../small-n-verdict-suppression.md`).
- `unknown_source_alert_share` — above it, force the prominent Unknown-Source
  disclosure.

## Protocol

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol —
   reuse `get_project_context` if visible, else call it.

2. **Resolve binding and event.** Resolve `default_view_id` and
   `primary_conversion_event` per `../../config-resolution.md`; stop on a
   placeholder. Resolve the model (`../pick-attribution-model/SKILL.md`).
   **Read the revenue group from `list_project_views`.** Dashboard Revenue is
   the view's revenue group, not the deal-won event's own revenue. Call it
   "closed-won" or "deal-won" revenue only when the bound view's revenue group
   is verified to contain only the deal-won event; otherwise call it revenue as
   your revenue setting counts it, stated once as a correctable assumption.

3. **Call `get_dashboard_report`** with the view, `conversion_event_name` = the
   deal-won event, `attribution_model`, and the date range. Surface the
   `started report polling` URL **verbatim**.

4. **Lead with the server `## Summary`** — total revenue, top
   revenue channels, top drains — quoted, not re-ranked or re-summed. Read
   per-channel Revenue, Conversions, ROAS, Cost Per Conversion, and Profit
   **verbatim**; **never recompute** a served ratio.

5. **Unknown-Source disclosure (load-bearing).** Read the **Unknown Source**
   row's share of revenue. When it exceeds `unknown_source_alert_share`,
   **disclose it prominently** — name what share of revenue is touchless /
   CRM-imported. **Never redistribute** that revenue across channels, and
   **never rank Unknown Source as a channel win** (the Unknown-Source disclosure rule in `../../always-on.md`): it is an
   identity-resolution reality, not an acquisition channel. If the share is very
   large, say plainly that channel attribution covers only the non-Unknown
   remainder.

6. **Apply the other B2B gates:**
   - **Small-N** (`deal_count_materiality_floor`,
     `../../small-n-verdict-suppression.md`): a channel below the floor (its
     Conversions deal count) degrades to an **observation, not a verdict** — one
     deal moves every ratio.
   - **Maturity in months** (`sales_cycle_days`): recent periods **understate**
     revenue because deals lag the cycle — disclose the recent period as
     not-yet-settled, **not** a channel failing.
   - **Window-is-semantics:** on a backward view, name its lookback (on a forward
     view the lookback does not apply: the parameter-pool rule); a different
     window means a different view, not a knob.

7. **High-stakes framing.** A recommendation to cut / de-fund a channel on this
   read is a major shift → surface the **warranty boundary** (once per session); name the
   model and offer a re-run.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`: per-channel Revenue, Conversions, ROAS, Cost Per
Conversion, and Profit are **read verbatim** — Attribution-warranted — and served
ratios are **never recomputed**. Headlines come from the server
`## Summary`, never a re-summed total. The Unknown-Source share is
**disclosed, never redistributed** — redistributing it would be inventing
per-channel numbers the data does not support. Small-N suppression **withholds a
verdict, it never invents a number**. An all-zero report is a **data question**
(`../../zero-result-protocol.md`) — diagnose the read before
concluding.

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

Per `../../output-formatting.md`, with this structure:

```
Analysis: closed-won revenue by channel

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

End with one specific next step. Examples:

- *Next: investigate the Unknown-Source share with your CRM team — a large
  touchless share means channel attribution covers only the visible remainder.*
- *Next: re-read last quarter once its deals settle, since recent revenue is
  understated by the sales-cycle lag.*
- *Next: confirm Channel Gamma's deal volume before acting on its attribution —
  it is below the materiality floor.*

Never close with filler.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "Where did our closed-won revenue come from?"
- "Which channels drove won deals last quarter?"
- "Show me closed-won revenue by channel."
- "What's my deal attribution by source?"
- "How much won revenue came from each channel?"
