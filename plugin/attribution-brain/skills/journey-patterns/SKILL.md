---
name: journey-patterns
description: What converting journeys look like - the common paths to a purchase, which channels assist, and how many touches come before the sale. Use it for "what does the path to conversion look like," "which channels assist," "how many touches before they buy," "most common path to purchase," "show me the conversion paths," "what's the assist picture." Do not use for re-reading an analysis under another attribution model, which pick-attribution-model does.
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_paths_report"
---

# Journey Patterns

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says. On
> `lifetime` the paths report adds conversions after the visitor's next visit
> past the range while touchpoints stay inside it (vendor-confirmed): say so.
> The paths report does not use the attribution model or the revenue group:
> never explain a paths result by either.

## What this skill does

Answers "what do converting journeys look like" (common paths, assisting
channels, touches before a purchase, journey length) by reading
`get_paths_report`'s pattern table (top 50 plus a quantified long tail)
verbatim. Two facts govern it:

- **Whole-journey basis.** A paths "Conversion" is a **whole
  converting journey**, NOT the fractional multi-touch credit
  `get_dashboard_report` reports. The two **never reconcile** and are
  **never** mixed in a sum, ratio, or change.
- **Live GET — no polling URL.** There is **no** `started report polling`
  line; say plainly there is no polling URL for this report.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders.** Paths key to the won event (or the opportunity event
  for the pipeline); say "won deals" and "deals entering your pipeline", never
  orders or purchases (the paths rule in `../../always-on.md`).
- **The 3-deal floor on any verdict.** A pattern covering fewer deals than the
  minimum (3 generic, `../../small-n-verdict-suppression.md`) is described,
  never judged.
- **Your sales cycle for maturity.** The window is the last full quarter
  (`../../basis-selection.md`, The study window); deals younger than your sales
  cycle are "still maturing".

## When to trigger

- What converting journeys / paths look like, which channels assist, how many
  touchpoints precede conversion, the most common path, the assist picture.

Do NOT trigger:

- For performance / profit / spend (`weekly-pacing-review`,
  `profit-leak-finder`): a different basis.
- For CAC-payback / cohort questions — that's `cohort-payback-review`.
- For new-vs-returning questions — `new-vs-returning-split` (the customer-segment gate).

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward
  view, its `look_forward_scope`.
- `get_paths_report` — a **live GET**. Options: `labels` ("channels" default,
  or "filters" for campaign-level patterns), `combine_recurring` (collapse
  consecutive repeats of a touchpoint), path search (`match_operator` with one
  of `match_filter_id` / `match_filter_group_id`), and `include_diagram` (a
  server-built mermaid sankey, passed through **verbatim**).
- May consult `get_project_context` if not already visible
  (`../orientation/SKILL.md`).
- Deliberately does **NOT** call `get_dashboard_report`.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_paths_report`. Reads:

- `default_view_id` — passed as `view_id`.
- `primary_attribution_model` — passed as `attribution_model` because the tool
  accepts it, but the paths report does not use it (vendor-confirmed): never explain a paths result by the model; the audit line marks
  it "(sent, not used by paths)".
- `primary_conversion_event` — passed as `conversion_event_name`.

## Protocol

1. **Establish project context.** Reuse `get_project_context` if visible, else
   call it (`../orientation/SKILL.md`).

2. **Resolve the conversion event and model.** Per
   `../pick-conversion-event/SKILL.md` and `../pick-attribution-model/SKILL.md`.

3. **Resolve the date range and options.** Explicit `start`/`end`; `labels`
   "channels" unless campaign-level is wanted; `combine_recurring` when
   retargeting chains drown the patterns; path search or `include_diagram`
   only when the user asks.

4. **Call `get_paths_report`.** Say there is **no polling URL**; pass any
   ```mermaid block through **verbatim**.

5. **Structural-emptiness check BEFORE concluding anything** (the paths-
   specific face of the all-zero rule). Conversions with **no web-visit
   journey** (CRM-imported / offline, or heavy **Unknown-Source** credit) have
   **no paths**. Before reporting "no journeys," **disclose** that an empty or
   thin result may mean **these conversions carry no journeys, NOT that there
   was no activity**.

6. **Lead with the server `## Summary`**: total conversions, distinct paths
   (with the **quantified long tail**), most common path, top revenue path,
   average touchpoints — quoted, never re-ranked or re-summed.

7. **Read the pattern table verbatim**, stating the **whole-journey basis**.
   Paths **Revenue** is what the conversion events carry (not the view's
   revenue group): never mix it with dashboard revenue.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: served pattern values are **read
verbatim**; no re-summed totals or re-derived shares. Paths Conversions
**never** share a sum, ratio, or change with a dashboard figure. Emptiness is a **data question** (`../../zero-result-protocol.md`).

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
Analysis: journey patterns

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_paths_report · "<view name>" (<view id>) · <model> (sent, not used by paths) · <conversion event> · <start> to <end> · labels: <channels|filters> · why: <lens and period reason>
(Live report — no polling link for this one; the report call above is its record.)

### Headline (from the server Summary)
<total conversions across N distinct paths incl. the quantified long tail;
 most common path; top revenue path; avg touchpoints — quoted, not re-derived>
(Whole-journey basis: these Conversions are whole journeys, NOT the Attribution dashboard report's
 fractional multi-touch credit — the two do not match up and are never mixed.)

### Patterns (served, read verbatim)
| # | Conversions | Share | Revenue | Avg Rev | Avg Time to Conv | Touches | Path |
(quoted from the report; whole-journey basis)

### If empty or thin
An empty or single-degenerate-path result may mean these conversions carry NO
web-visit journeys (CRM-imported / offline, or heavy Unknown-Source credit) —
NOT that there was no activity. Do not report "no journeys" as a finding
without this caveat.

Next: <one specific next step>.
```

## Closing

One specific next step (e.g. re-run with `combine_recurring`); never filler.

## Example trigger phrases

- "What does the path to conversion look like?"
- "Which channels assist?"
