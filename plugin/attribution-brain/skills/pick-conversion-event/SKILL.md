---
name: pick-conversion-event
description: Switches the conversion an analysis counts when the question implies a different one than the brain's default - new customers, first-time buyers, all customers, blended revenue or repeat orders. Use it for "new-customer acquisition," "first-time buyers," "total sales across all customers," "blended revenue," "repeat orders." Do not use for comparing attribution models such as first-touch against linear, which pick-attribution-model handles.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_event_names
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_event_names"
---

# Pick Conversion Event

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

Decides which conversion event a downstream `get_dashboard_report` call
should use, based on the user's phrasing and the brain config. Surfaces the
choice so the user can correct it.

## When to trigger

- The user's phrasing implies an event different from the brain's
  `primary_conversion_event` — "new buyers," "first-time," "total sales,"
  "blended revenue," "repeat orders."
- A DTC skill is consulting this protocol while running, to decide which
  `conversion_event_name` to pass to `get_dashboard_report`. (This is a
  *reference* — Claude Code does not invoke one skill from another; the
  consuming skill includes this logic in its own protocol.)

Do NOT trigger:

- When the user explicitly named an event ("use the Purchase event") — use
  what they said, no inference.
- As a standalone analysis. This skill picks a label; it does not analyze.

## Required tools

- None directly. Reads event names from `get_project_context`'s result if
  it is already in conversation context.
- If it is not — including after context compaction or a long gap — calls
  `list_event_names` to fetch them. Bias toward the redundant call over
  assumed context.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`; a binding field still on
its template placeholder means the brain is unbound, so the consuming skill
stops rather than passing a placeholder to `get_dashboard_report`. Reads:

- `primary_conversion_event` — the brain's bound conversion event. Used
  for every analytical question except those that ask about customer
  segments (new vs returning), which take no event (`new-vs-returning-split`).

The brain config does NOT carry separate `new_customer_event` or
`all_orders_event` fields. Customer-segment questions take one route: the ecommerce brain's `new-vs-returning-split` skill, on
Attribution's first-time purchasers report, which decides first-time status
itself; no conversion event is picked for them.

## Protocol

0. **A named event is matched before any read (`../orientation/SKILL.md` A6b).** When the customer names an event or order
   type, match it against the project's event list first; with no exact
   match, ask which they mean in one line, the closest names numbered, and
   read nothing on a guessed name.

1. Inspect the user's phrasing for keywords:
   - "new customer," "first-time," "acquisition," "new buyers,"
     "returning," "repeat," "second order," "existing customers" →
     **no conversion event: route to `new-vs-returning-split`**.
     In the ecommerce brain, read that skill's SKILL.md and run it; it reads
     Attribution's first-time purchasers report, which decides first-time
     status itself and stands in for a dedicated first-order event, so the
     route is the same REGARDLESS of which events the project tracks — even
     if a new-customer-like event appears to exist, do **not** answer from
     it because it seems present. Make **no claim** about whether this
     project has or lacks such an event (the gate is shared across forks). In
     the B2B brain, **stop and explain**: not available in this brain
     version (the reason is the brain version, not the project's data; no
     B2B skill performs the split, and `new-vs-returning-split` is ecommerce
     only). Do **not** silently return `primary_conversion_event` as a
     substitute, and do **not** foreground or volunteer an all-orders /
     total-revenue figure as a proxy — answering with all-orders numbers when
     the user asked about new- or returning-customer activity is a
     no-math-spirit violation even though no arithmetic happens. Do **not**
     name specific external products (for example Shopify, Klaviyo) the
     brain has no knowledge of. The split's figures are served only, on the
     attribution type the report ran with (its "Attribution Type" line,
     read on every call; the views list when the line is absent): backward
     with the lookback named, forward with the type named and never a
     lookback, read like a cohort. This same gate is the always-on floor in
     the customer-segment gate in `../../always-on.md`. This skill is the
     richer handler when selected.
   - "total," "all sales," "blended," "everything," "all orders" →
     `primary_conversion_event` (the primary event IS the all-orders event;
     the segment split is the new-vs-returning skill's, never an event's).
   - No keyword signal → `primary_conversion_event`.
2. If `primary_conversion_event` is missing from config, surface the
   gap explicitly — no silent fallback. Tell the user the brain isn't
   bound to a project's conversion event yet and ask them to run
   `get_project_context` and set the field. Without it, no skill can
   run a dashboard report.
3. Validate the chosen event name exists in the project — either from
   `get_project_context`'s result if visible in this conversation, or by
   calling `list_event_names`. If absent, pick the closest match by string
   similarity, then **tell the user what was substituted and why, and
   invite correction.** Never substitute silently. Example: "config names
   'Purchase' but the project's closest match is 'Order Completed' —
   running with 'Order Completed'; reply with a different event name to
   override."
4. Return the chosen event name and a one-line reason.

## Critical: no math, no estimation

Per `../../no-math-discipline.md`, this skill picks a label. It does not count
events, compare event volumes, or estimate which event is "bigger."

## Output format

Per `../../output-formatting.md`. A single line naming either:

- the chosen event and the reason ("matched on 'all sales'" or "config
  default"), or
- for any question about new- or returning-customer activity, regardless of
  which events the project tracks, the route to `new-vs-returning-split`
  (ecommerce), or in the B2B brain the explanation that the split is not
  available in this brain version — without foregrounding an all-orders /
  total-revenue proxy, without naming external products the brain has no
  knowledge of, and without asserting whether the project has such an event.

## Closing

Hand back to the calling skill. This skill has no standalone close.

## Example trigger phrases

- "How did our new-customer acquisition do last week?"
- "Show me total sales by channel."
- "Just first-time buyers, not all orders."
- "Blended revenue across all customers."
- "Use the first-time-customer event for this."
