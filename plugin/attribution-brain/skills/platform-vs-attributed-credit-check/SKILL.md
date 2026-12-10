---
name: platform-vs-attributed-credit-check
description: Compares what an ad platform reports with what Attribution shows, from figures the user pastes - channel by channel, over the same window, with the gap and its direction, never inventing a platform number. Use it for "Meta says I drove $50k but Attribution shows less," "is Google overstating ROAS," "reconcile the platform numbers." Do not use for comparing attribution models, which pick-attribution-model handles.
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Platform-vs-Attributed Credit Check

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Sets the platform figures the user pastes beside what Attribution credits to
the same channel over the same window, with a direction word per pair: never a
computed delta, never an invented platform number. Resolving the gap is the
buyer's call.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders, and like for like.** Platform "conversions" (usually
  leads) go beside deals entering the pipeline (the opportunity event), and
  beside won deals only when the platform reports closed deals. Say "won
  deals" and "deals entering your pipeline", never orders.
- **The 3-deal floor on any verdict.** Under the minimum deal count (3 generic,
  `../../small-n-verdict-suppression.md`) the two figures are shown side by
  side, unjudged.
- **Your sales cycle for maturity.** Deals younger than your sales cycle are
  "still maturing", and the comparison says so.

## When to trigger

- The user pastes platform numbers and asks how Attribution compares, or names
  a discrepancy ("Meta says X but I'm seeing Y").

Do NOT trigger:

- Without platform numbers: report the Attribution view alone with
  `get_dashboard_report` (or hand off to `weekly-pacing-review`).
- For "should I cut Meta spend": that's `budget-reallocation-grounded`.

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward
  view, its `look_forward_scope`.
- `get_dashboard_report` (one call) — Attribution's view of the same window.
- May consult `get_project_context` for channel names if not already visible.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id`.
- `primary_attribution_model` — passed as `attribution_model`; named in the output.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `platform_aliases` — the buyer-extensible **platform → pattern map** (Meta/Facebook, Google/AdWords, TikTok, X/Twitter; the B2B map adds LinkedIn), matched **against the live filter-tree channel names** (the customer-vocabulary rule in `../orientation/SKILL.md`). Discloses reliance on the default map.

## Protocol

1. **Parse the user-pasted platform numbers.** Only what was pasted; never
   infer a missing field. Minimum: a platform name and one numeric metric,
   else ask for more.

2. **Resolve the platform to the project's ACTUAL channel name** (the customer-vocabulary rule in `../orientation/SKILL.md`).
   Match `platform_aliases` against the live tree's top-level channel names
   (`get_project_context`): **exactly one** match → its **real name** (e.g.
   `Meta Ads: <brand> - <currency>`); **no** match → say the platform isn't
   tracked here and stop; **more than one** → **CONFIRM with the buyer**,
   listing the candidates. **Never** map to a name the project does not use.

3. **Resolve the date window.** The user names the window the platform
   numbers came from; if not, ask. Never guess.

4. **Call `get_dashboard_report`** with the resolved view, event, model,
   start, and end.

5. **Extract the Attribution-side figures for the resolved channel.** From its
   top-of-tree row, **verbatim**: Spend, Conversions, Revenue, Profit (loss),
   Conversion Rate, Visits, and **served ROAS**.

6. **Side-by-side comparison.** For each metric both sides have:
   - "Platform (Meta): Revenue **<amount>**. Attribution (linear): Revenue
     **<amount>**, channel **<resolved real channel>**. Direction: Attribution
     **lower than** platform."
   The direction word is one of: "higher than," "lower than," "about
   the same as." The skill **does not compute the difference**; asked "by how
   much", give both values and say the brain does not compute deltas.
   - **ROAS pair (served, not recomputed).** Served ROAS beside the platform's,
     with a direction word and the **different-denominator caveat**: the gap is
     **expected, not an error**.

7. **Name the model.** In plain words on the surface, by name in the audit
   line, and offer a re-run ("I shared credit across every ad and
   visit before each sale; giving all credit to the last or the first touch
   may move the Attribution figure closer to or further from Meta's
   last-click view.").

8. **Surface the warranty boundary (once per session)** verbatim before the reconciliation
   table.

9. **Output the gap as observation, not verdict.** "Should I cut Meta?" hands
   off to `budget-reallocation-grounded`.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`:

- **Never invent platform numbers.** Name only what the user pasted.
- **Never compute the gap.** No subtraction or percentage change.
- **Never normalize windows the user did not match.** Different windows: refuse
  and explain.
- **An all-zero Attribution side is a data question**
  (`../../zero-result-protocol.md`): diagnose channel resolution, window and
  view before narrating it.
- **Show Attribution's served ROAS beside the platform's; never recompute or
  equate them.**

## Output format

**The briefing's order (`../../output-formatting/action-box.md`, Action box):**
the label (and the warranty, the canonical boundary, once per session in its
fixed position, `../../output-formatting/warranty-boundary.md`, Warranty boundary; there is no
adapted form), then the reads with their links and audit lines, then the
headline and the data, then what it means, then **what to do: the action
box** (built as that section says, after the data it rests on, never above
it), then the standing lines, then "Next:".

Per `../../output-formatting.md`:

```
Analysis: platform vs Attribution credit check (platform: <platform name as user named it>)

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

### Side-by-side (mapped channel: <Attribution channel>)
| Metric        | Platform (as pasted)   | Attribution (<model>)  | Direction              |
| Spend         | <user's number or "—"> | <Attribution verbatim> | <higher/lower/same/—>  |
| Conversions   | <user's number or "—"> | <Attribution verbatim> | <…>                    |
| Revenue       | <user's number or "—"> | <Attribution verbatim> | <…>                    |
| ROAS          | <user's number or "—"> | <Attribution served ROAS verbatim> | <higher/lower/about the same> — different denominators, gap expected |
(rows the user did not paste show "—" on the Platform side; the brain
 does not infer missing platform figures. The ROAS row shows Attribution's
 SERVED ROAS verbatim — never recomputed and never equated with
 the platform's last-click ROAS: the denominators differ, so a gap is
 expected, not an error.)

### What this means
Under <model> attribution, Attribution credits the <channel> channel
with <direction-word> Revenue than the platform self-reports for the
window <start> to <end>. Possible explanations include the platform's
last-click view crediting touches Attribution distributes across other
channels, view-through conversions counted by the platform but not by
Attribution, or window-edge timing differences.

### Re-run option
This comparison is under `<model>`. To see how the gap changes under
another model, ask: "re-run under `last_touch`" or any of `linear`,
`first_touch`, `time_decay`, `position_based`.
```

## Closing

One specific next step (e.g. re-run under `last_touch`); never filler.

## Example trigger phrases

- "Meta says I did \$50k last week but I'm seeing less in Attribution."
- "Is Google overstating ROAS?"
