---
name: winning-creative-amplifier
description: Finds the paid winners worth scaling - lines with spend ranked by profit, best first, with return against the customer's target as a label, and never a forecast of what scaling would earn. Use it for "what's working," "where should I spend more," "show me my winners," "what should I scale," "where's the room to grow." Do not use for cutting the losers, which profit-leak-finder finds.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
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

The scale-side **mirror of `profit-leak-finder`**. Where profit-leak ranks
losing leaves worst-first, this ranks **winning** leaves best-first — but
only ones you can actually scale.

- **Population guard (fixes the inversion).** Consider ONLY **controllable
  paid leaves with Spend > 0**. An unbuyable **Spend = 0** motion (organic,
  direct, most email) is **not** a scale candidate — you can't "spend more"
  on it — so it is **excluded**. The old "low spend = room to scale" logic
  did the opposite: it surfaced \$0 motions at the top of the Scale list and
  excluded genuinely-scaled paid winners by a spend ceiling.
- **Stage 1 — surface (rank-based), with a ROAS-vs-target filter-and-label
  on top.** Among paid Spend > 0 leaves, rank winners by returned
  `Profit (loss)` **best-first** — the rank **stays**. **No** dollar floor
  gates the surface to empty; **no** ceiling drops a scaled winner.
  `scale_profit_floor` and `scale_min_conversions` are loud-marked **context
  labels** (a winner is more compelling with higher profit and more
  conversions), **not** gates. `scale_spend_ceiling` is **retired** as a
  surfacing gate. **On top of the profit rank**, apply ROAS-vs-target as a
  **filter-and-label, NOT a rank replacement**: surface the paid winners whose
  **server-served** ROAS is **at or above** their resolved target
  (`per_channel_targets` override else `blanket_roas`), each **labeled
  above / at target**, still ordered by `Profit (loss)`. A profitable winner
  **below** target is **not a scale candidate** — it drops to
  `profit-leak-finder`'s *review (below ROAS target)* surface. Ranking *by* the
  served ratio is deliberately rejected (a tiny-spend, huge-ROAS leaf would top
  the list — computability is not meaningfulness).
- **Stage 2 — judge.** The over-attribution / demand-harvester caveat, the
  "scale is a forward claim" refusal, short-window provisionality, and the
  warranty boundary before any scale recommendation.

Reads Spend, Revenue, Profit (loss), Conversions, and served ROAS
**verbatim**, and ranks on the returned `Profit (loss)` column. **The skill
does NOT derive ROAS** — `get_dashboard_report` serves ROAS today,
so the skill **reads** the served column and **compares** it to the config
target; computing `Revenue / Spend` yourself would violate
`../../no-math-discipline.md` (), so it never re-derives
a ratio. (Reading, ranking, and comparing returned values are no-math-safe —
.)

## When to trigger

- The user asks what's working, where to spend more, what to scale, what
  the winners are, or where the room to grow is.
- A weekly review (run by `weekly-pacing-review`) surfaces topline growth
  and the user wants to identify which paid units to reinforce.

Do NOT trigger:

- For "what should I kill" questions — that's `profit-leak-finder`.
- For aggregate / channel-level summaries — this skill walks terminal
  leaves only.
- For budget-shift scenarios — that's `budget-reallocation-grounded`.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_report` (one call) — the markdown tree with Profit (loss),
  Spend, Revenue, Conversions at every node.
- May consult `get_project_context` if project context isn't already
  visible in this conversation (bias toward the redundant call per
  `../orientation/SKILL.md`).

No code-execution tool is needed: the skill reads and ranks returned values.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id` to `get_dashboard_report`.
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `scale_profit_floor` — a **context label, NOT a gate**: a winner with
  higher Profit (loss) than this reads as more compelling, but the value
  does not decide which leaves surface (rank-based). Disclose reliance if
  still the default.
- `scale_min_conversions` — a **context label, NOT a gate**: more
  conversions = more trustworthy signal, but does not gate surfacing.
  Disclose reliance if still the default.
- `scale_spend_ceiling` — **RETIRED as a surfacing gate** (as a gate it causes the
  inversion). Not used to decide candidacy; kept only as an optional pace
  reference. Scaling pace is `max_spend_shift_per_period`.
- `per_channel_targets` (`blanket_roas` + a per-channel `overrides` map) —
  the ROAS target for the **filter-and-label on top of the profit rank**
  (step 8). A winner's **resolved target** is its channel's `overrides` entry
  if present, else `blanket_roas`. The skill **compares** the server-served
  ROAS against that target (two known values, no-math-safe) and **never
  recomputes** ROAS. Surface winners at/above target; a
  profitable winner below target is not a scale candidate (it is
  `profit-leak-finder`'s review surface). Disclose reliance if `blanket_roas`
  still carries its default marker.
- `max_spend_shift_per_period` — the scaling-pace guard: any scale increase
  is recommended within this bound, gradually, never as a projected return.
- `conversion_settling_days` — the forward conversion-settling assumption
  (reused from `weekly-pacing-review` / `profit-leak-finder`): recent-window
  winners are provisional until settled.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. Leaves under these are **excluded** from the winner population
  and ranking (`../../no-math-discipline.md`). Critical here: a rollup has
  Spend > 0 and high attributed profit, so the Spend > 0 guard alone does NOT
  remove it — only this declaration does. If empty, the skill notes no rollup
  is excluded.

Per the loud-defaults rule, any threshold still carrying its "Generic DTC default"
loud marker is disclosed in the output ("flagged per the default \$500 scale
context label, which you haven't customized"). The default-reliance rule is
canonical in `../../output-formatting.md`.

## Protocol

### Stage 1 — population guard + rank-based surfacing

1. **Establish project context** by consulting `../orientation/SKILL.md` — reuse
   `get_project_context`'s result if already visible, otherwise call it.

2. **Resolve the conversion event** by consulting
   `../pick-conversion-event/SKILL.md` — collapses to `primary_conversion_event`.

3. **Resolve the model** by consulting `../pick-attribution-model/SKILL.md`. If
   the user named a model, use it; otherwise `primary_attribution_model`.

4. **Resolve the date window.** Default: `last 30 days`. Pass explicit
   `start`/`end`, never a saved preset. Record `window_end` and the as-of
   date for the Stage 2 maturity check.

5. **Call `get_dashboard_report`** with the resolved params.

6. **Walk the response to find terminal leaves** (same `└─` depth detection
   as `profit-leak-finder`; **never double-count a parent with its
   children** — see that skill's silent-break callout).

7. **Population guard — paid, controllable, Spend > 0 only, no rollups.**
   Keep only terminal leaves with **`Spend` > 0**. **Exclude every `Spend` =
   \$0 leaf** (organic, direct, most email, AI-referral, affiliate-payout-only,
   and other unbuyable motions): a winner you cannot buy more of is not a
   scale candidate. **Also exclude every leaf under a channel in
   `manual_rollup_channels`** (config): a rollup (an all-paid / all-platform
   bucket) re-slices spend already counted under a real channel — and because
   it has **Spend > 0 and high attributed profit**, it would otherwise surface
   as a **phantom top winner** that double-counts the real channel. The
   no-parent-double-count check does NOT catch this cross-channel overlap
   (`../../no-math-discipline.md`). Together these guards fix the inversion. If
   `manual_rollup_channels` is empty, **note** no rollup is excluded.

8. **Rank-based surfacing.** Among the paid Spend > 0 leaves, keep those with
   **positive `Profit (loss)`** (winners), read verbatim, and **rank by
   `Profit (loss)` best-first** (sorting returned values is no-math-safe).
   There is **no** dollar floor or ceiling gating the surface — a winner
   cannot be hidden by a mis-scaled threshold, and a genuinely-scaled paid
   winner is not dropped by a ceiling. Annotate each with the **context
   labels** (not gates): whether `Profit (loss) ≥ scale_profit_floor`
   ("strong profit") and `Conversions ≥ scale_min_conversions` ("trusted
   signal"); disclose reliance on still-default labels.

8b. **ROAS-vs-target filter-and-label (on top of the profit rank; NOT a rank
    replacement).** For each ranked winner, read its **server-served** `ROAS`
    verbatim and resolve its target (`per_channel_targets.overrides` for the
    leaf's channel if present, else `blanket_roas`). **Keep** the winners
    whose served ROAS is **at or above** target and **label** each *above
    target* / *at target*, **still ordered by `Profit (loss)` best-first** —
    the ROAS is a filter-and-label layered on the profit rank, never the rank
    itself. A profitable winner **below** target is **removed from the scale
    list** (it is not scale-worthy) and pointed to `profit-leak-finder`'s
    *review (below ROAS target)* surface. The comparison is served-ROAS-vs-
    config (two known values); the skill **never recomputes** ROAS. Ranking *by* the served ratio is rejected — a
    tiny-spend, huge-ROAS leaf would top the list (computability is not
    meaningfulness). Disclose default-reliance on `blanket_roas` if unmarked.

### Stage 2 — judgment

9. **Maturity / short-window provisionality.** Let `age = as_of −
   window_end`. If the window is still settling (`age <
   conversion_settling_days`), or the window is short, the winners are
   **provisional** — signal needs time to stabilize; say so and that a
   longer window gives a more stable read. Disclose the default-settling
   reliance. Rank-based, so this does **not** gate the list to empty.

10. **Attribution-vs-incrementality caveat (scale-side; once per
    scale-recommendation set, NOT per leaf)** — `../../no-math-discipline/attributed-credit-not-incrementality.md`,
    "attributed credit is not causal incrementality": a high-attributed-
    profit paid leaf may be a **genuine scalable winner** OR an
    **over-attributed demand-harvester** (e.g. **branded search** capturing
    demand created upstream by other channels), where scaling produces
    **little incremental growth**. Attribution alone cannot tell them apart;
    distinguishing needs an incrementality test or a media-mix model the
    brain does not run.

11. **Scale is a FORWARD CLAIM — refuse to forecast it** (the
    calculation-vs-projection gate, scale-side mirror of
    budget-reallocation's destination-forecast refusal). The skill **must
    NOT** forecast "scale this and you'll earn $X more." It surfaces what is
    **working now** and states that scaling **assumes the next dollar
    performs like the last** — which attribution **cannot confirm**
    (diminishing returns are real). Recommend increasing **gradually within
    `max_spend_shift_per_period`** and **watching**, never a projected
    return. If the user asks "how much more will I make if I scale this?",
    decline the forecast, explain why, and offer to re-pull after a gradual
    increase to measure what actually happened.

12. **Model + re-run; warranty.** Name the model used and
    offer to re-run under another. Surface the warranty boundary (once per session) **before**
    the scale recommendation (recommending more spend is a major shift).

### Against the objective (`../../settings.md`, section 1b; `../briefing/SKILL.md`, Optimizing against the objective)

- **The rank follows the goal, by rule.** Under **growth**, winners are ranked
  by the comparison's served revenue change, largest first, ties broken by
  the served orders change, when the session has a comparison read; otherwise,
  and under every other goal, by served profit best-first, as above. The
  audit line prints the sort ("ranked by: revenue change (growth)"; "ranked
  by: profit (blended)").
- **The target is the pair's.** The ROAS-vs-target label uses the line's own
  target (a range's low end, "(expected 4x to 6x)" beside it), else the period
  in force's paid floor, else the paid return target; never all-channel ROAS
  against a paid target.
- Read `../winning-creative-amplifier/references/increase-list.md` (The increase list (growth in a peak period)) when the goal in force is growth and the period is a peak, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).
- **Fences.** A never-touch line is named once as fenced and is never on the
  list; a purpose-tagged line is judged on its own measure, on its stored setup.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`:

- The skill reads Profit (loss), Spend, Revenue, Conversions **verbatim**
  and **ranks** them. It computes nothing.
- **Reads ROAS, never derives it.** The skill **does NOT derive ROAS** —
  `get_dashboard_report` serves ROAS, so the skill **reads** the
  served column and **compares** it to the config target (the filter-and-label,
  step 8b); it never computes `Revenue / Spend` itself. If
  the user asks for a magnitude gap vs target, route it through the
  code-execution tool (the brain's calculation), never the model's head. Do **not**
  invite the buyer to divide Revenue by Spend.
- **No scale forecast.** The skill does NOT estimate "scale this 2× and
  you'd capture $X more." That is projection — refused (step 11).
- The Spend > 0 population guard and the Profit (loss) rank are comparisons
  and sorts of returned values, not arithmetic.
- **Never double-count a parent with its children** — report the terminal
  leaf, not the aggregate.
- **An all-zero / empty winner set is a data question** (`../../zero-result-protocol.md`): diagnose the read (event, window, view) before concluding;
  "no paid winners in this window" can be genuine, but never narrate it as a
  clean finding without flagging it could be a data / scope artifact.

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
Analysis: scale candidates

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

If no paid Spend > 0 winners exist, say so plainly (the account may have no
controllable winners in this window), and suggest a longer window rather than
loosening a gate (there is none).

## Closing

End with one specific next step keyed to what surfaced. Examples:

- *Next: confirm the top paid winners against the platform UI, then increase
  budget by no more than `max_spend_shift_per_period` (default 25%) on each
  and watch — don't front-load.*
- *Next: re-run under `first_touch` to see whether the branded-search
  winners still rank when upstream channels get the credit.*
- *Next: re-run on a longer window for a more stable read before scaling.*

Never close with filler.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "What's working?"
- "Show me my winners."
- "Where should I spend more?"
- "What should I scale?"
- "Where's the room to grow?"
