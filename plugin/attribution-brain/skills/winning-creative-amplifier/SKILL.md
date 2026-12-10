---
name: winning-creative-amplifier
description: Finds the paid winners worth scaling - lines with spend ranked by profit, best first, with return against the customer's target as a label, and never a forecast of what scaling would earn. Use it for "what's working," "where should I spend more," "show me my winners," "what should I scale," "where's the room to grow." Do not use for cutting the losers, which profit-leak-finder finds.
metadata:
  brain: "dtc-ecommerce"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Winning Creative Amplifier

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view note:** on a look-forward view, the forward rules are the
> no-semantics rule's (`../../always-on.md`).
> See `../../look-forward-attribution.md` before explaining a forward-view
> result or anomaly.
>
> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

The scale-side **mirror of `profit-leak-finder`**: **winning** leaves best-first, only ones you can scale.
**Population guard (fixes the inversion):** controllable paid leaves with Spend > 0 only. **Stage 1 — surface
(rank-based), with a ROAS-vs-target filter-and-label on top:** ranked by served `Profit (loss)`, kept only at or
above target. **Stage 2 — judge:** the demand-harvester caveat, the "scale is a forward claim" refusal,
provisionality, and the warranty boundary. **The skill does NOT derive ROAS**; it compares the served column to the
target.

## When to trigger

- What's working, where to spend more, what to scale, the winners, room to grow; or the paid units behind growth a
  `weekly-pacing-review` showed.

Do NOT trigger:

- For "what should I kill" (`profit-leak-finder`), channel-level summaries, or budget-shift scenarios
  (`budget-reallocation-grounded`).

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward view, its `look_forward_scope`.
- `get_dashboard_report` (one call) — the markdown tree with Profit (loss), Spend, Revenue, Conversions at every node.
- `get_project_context` if not already visible (`../orientation/SKILL.md`).

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`) still on its template placeholder means
the brain is unbound — stop and say so, never pass a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id` to `get_dashboard_report`.
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `scale_profit_floor`, `scale_min_conversions` — **context labels, NOT gates** (step 8).
- `scale_spend_ceiling` — **RETIRED as a surfacing gate**. Scaling pace is `max_spend_shift_per_period` (step 11).
- `per_channel_targets` — step 8b's target: the channel's `overrides` entry, else `blanket_roas`.
- `conversion_settling_days` — step 9. `manual_rollup_channels` — **excluded** (step 7).

Any threshold still carrying its "Generic DTC default" marker is disclosed ("flagged per the default \$500 scale
context label, which you haven't customized"); canonical in `../../output-formatting.md`.

## Protocol

### Stage 1 — population guard + rank-based surfacing

1. **Establish project context** (`../orientation/SKILL.md`).

2. **Resolve the conversion event** per `../pick-conversion-event/SKILL.md` — `primary_conversion_event`.

3. **Resolve the model** per `../pick-attribution-model/SKILL.md`: the named model, else `primary_attribution_model`.

4. **Resolve the date window.** Default `last 30 days`; explicit `start`/`end`, never a saved preset. Record
   `window_end` and the as-of date for step 9.

5. **Call `get_dashboard_report`** with the resolved params.

6. **Walk the response to find terminal leaves** (the `└─` depth detection of `profit-leak-finder`; **never
   double-count a parent with its children**).

7. **Population guard — paid, controllable, Spend > 0 only, no rollups.** Keep only terminal leaves with **`Spend` >
   0**; **exclude every `Spend` = \$0 leaf** (organic, direct, most email, AI-referral, affiliate-payout-only).
   **Also exclude every leaf under a channel in `manual_rollup_channels`**: a rollup re-slices spend counted under a
   real channel and would surface as a **phantom top winner**; the parent check does NOT catch it
   (`../../no-math-discipline.md`). If the list is empty, **note** no rollup is excluded.

8. **Rank-based surfacing.** Keep leaves with **positive `Profit (loss)`**, verbatim, **ranked best-first**. No
   floor or ceiling gates the surface. Annotate the **context labels** (not gates): `Profit (loss) ≥
   scale_profit_floor` ("strong profit"), `Conversions ≥ scale_min_conversions` ("trusted signal"); disclose
   still-default labels.

8b. **ROAS-vs-target filter-and-label (on top of the profit rank; NOT a rank replacement).** Read each winner's
    served `ROAS` verbatim and resolve its target. **Keep** winners at or above target, **labeled** *above target* /
    *at target*, **still ordered by `Profit (loss)` best-first**. A winner **below** target is **removed from the
    scale list** and pointed to `profit-leak-finder`'s *review (below ROAS target)* surface. ROAS is **never
    recomputed**. Disclose default-reliance on `blanket_roas`.

### Stage 2 — judgment

9. **Maturity / short-window provisionality.** `age = as_of − window_end`. If `age < conversion_settling_days` or the
   window is short, the winners are **provisional**; say a longer window gives a more stable read. Disclose the
   default settling reliance. This never gates the list to empty.

10. **Attribution-vs-incrementality caveat (scale-side; once per scale-recommendation set, NOT per leaf)** —
    `../../no-math-discipline/attributed-credit-not-incrementality.md`, "attributed credit is not causal
    incrementality": the template's Caveat block, in its words.

11. **Scale is a FORWARD CLAIM — refuse to forecast it.** The skill **must NOT** forecast "scale this and you'll earn
    $X more." It surfaces what is **working now**; scaling **assumes the next dollar performs like the last**, which
    attribution **cannot confirm**. Recommend increasing **gradually within `max_spend_shift_per_period`** and
    **watching**. Asked "how much more will I make if I scale this?": decline, explain why, and offer to re-pull after
    a gradual increase.

12. **Model + re-run; warranty.** Name the model and offer a re-run under another. Surface the warranty boundary
    (once per session) **before** the scale recommendation.

### Against the objective (`../../settings.md`, section 1b; `../briefing/SKILL.md`, Optimizing against the objective)

- **The rank follows the goal, by rule.** Under **growth**, winners are ranked by the comparison's served revenue
  change, largest first, ties broken by the served orders change, when the session has a comparison read; otherwise,
  and under every other goal, by served profit best-first. The audit line prints the sort ("ranked by: revenue change
  (growth)"; "ranked by: profit (blended)").
- **The target is the pair's.** The ROAS-vs-target label uses the line's own target (a range's low end, "(expected
  4x to 6x)" beside it), else the period in force's paid floor, else the paid return target; never all-channel ROAS
  against a paid target.
- Read `../winning-creative-amplifier/references/increase-list.md` (The increase list (growth in a peak period)) when the goal in force is growth and the period is a peak, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).
- **Fences.** A never-touch line is named once as fenced and is never on the list; a purpose-tagged line is judged
  on its own measure, on its stored setup.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`:

- Read Profit (loss), Spend, Revenue, Conversions **verbatim** and **rank** them; never double-count a parent.
- **Reads ROAS, never derives it** (never `Revenue / Spend`, nor invite the buyer to). A magnitude gap vs target, if
  asked, goes through the code-execution tool (calculated by code). **No scale forecast** (step 11).
- **An all-zero / empty winner set is a data question** (`../../zero-result-protocol.md`): diagnose event, window and
  view first; never narrate "no paid winners" as clean without flagging a possible data / scope artifact.

## Output format

Read `../../output-formatting/action-box.md` (Action box) when you write this skill's output: the briefing's order, the box after the data it rests on.

Per `../../output-formatting.md`, with this structure:

```
Analysis: scale candidates

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

### Scale candidates — paid (Spend > 0) winners AT/ABOVE ROAS target, ranked by Profit (loss) best-first (N)
(\$0 organic / direct / email motions excluded — you can't buy more of them.
 ROAS-vs-target is a filter-and-label on top of the profit rank, not a rank
 replacement. Profit/Conversions context labels and the ROAS target disclosed
 where still default.)

1. <channel> → … → <leaf>
   Spend <Spend>, Revenue <Revenue>, Profit (loss) <Profit>, Conversions <Conv>,
   served ROAS <ROAS> vs target <target>
   [above target | strong profit ≥ $<scale_profit_floor> | trusted signal ≥ <scale_min_conversions> conv]
2. …

(Profitable paid winners BELOW target are not scale candidates — they surface
 on profit-leak-finder's "review (below ROAS target)" list instead.)

### Maturity
<settled → stable | provisional → short / still-settling window, a longer
 window gives a more stable read; default disclosed>

### Caveat (once, not per line)
A high-attributed-profit paid leaf may be a genuine scalable winner OR an
over-attributed demand-harvester (e.g. branded search) where scaling adds
little incremental growth — attribution can't tell them apart; needs an
incrementality test / MMM the brain does not run.

### Scaling is a forward claim
Scaling assumes the next dollar performs like the last — attribution cannot
confirm that (diminishing returns). Increase gradually within
<max_spend_shift_per_period> and watch; no projected "you'll earn $X more."

Next: <one specific next step>.
```

With no paid Spend > 0 winners, say so plainly and suggest a longer window rather than loosening a gate (there is
none).

## Closing

End with one specific next step keyed to what surfaced, e.g. *Next: confirm the top paid winners against the platform
UI, then increase budget by no more than `max_spend_shift_per_period` (default 25%) on each and watch — don't
front-load.* Never close with filler.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "What's working?"
- "Show me my winners."
- "What should I scale?"
