---
name: platform-vs-attributed-credit-check
description: Compares what an ad platform reports with what Attribution shows, from figures the user pastes - channel by channel, over the same window, with the gap and its direction, never inventing a platform number. Use it for "Meta says I drove $50k but Attribution shows less," "is Google overstating ROAS," "reconcile the platform numbers." Do not use for comparing attribution models, which pick-attribution-model handles.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Platform-vs-Attributed Credit Check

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

Compares what an ad platform reports about its own performance (which
the user pastes) to what Attribution's multi-touch model credits to the
same channel over the same window. Surfaces the gap with direction
words for each metric pair — never computing a delta, never inventing
platform numbers the user did not paste.

The skill exists because platform-self-reported numbers (Meta's
last-click ROAS, Google's view-through conversions, TikTok's modeled
attribution) routinely diverge from a multi-touch attribution view.
Surfacing the gap is the point; resolving it is the buyer's call.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders, and like for like.** An ad platform's "conversions"
  are usually leads or form fills, so they are set beside Attribution's deals
  entering the pipeline (the opportunity event), and beside won deals only
  when the platform reports closed deals; the gap is named on the measure
  both sides count, never on a mismatched pair. The surface says "won deals"
  and "deals entering your pipeline", never orders.
- **The 3-deal floor on any verdict.** No over- or under-statement verdict on
  a channel under the minimum deal count (3 generic,
  `../../small-n-verdict-suppression.md`): the two figures are shown side by
  side, unjudged.
- **Your sales cycle for maturity.** A platform's count for a recent window
  and Attribution's won deals that close up to a sales cycle later are not
  the same deals yet: deals younger than your sales cycle are "still
  maturing", and the comparison says so.

## When to trigger

- The user pastes platform numbers (spend, conversions, revenue, ROAS,
  CPL, etc.) and asks how Attribution compares.
- The user names a discrepancy ("Meta says X but I'm seeing Y") and
  wants the Attribution-side reconciliation.

Do NOT trigger:

- Without platform numbers. If the user asks "how is Meta doing?" with
  no pasted figures, run `get_dashboard_report` and report the
  Attribution view alone (or hand off to `weekly-pacing-review`); this
  skill compares two sources and needs both.
- For "should I cut Meta spend" questions — that's
  `budget-reallocation-grounded`, which may consult this skill.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_report` (one call) — Attribution's view of the same
  window the user specified.
- May consult `get_project_context` for channel names if not already
  visible in this conversation.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id`.
- `primary_attribution_model` — passed as `attribution_model`. The
  skill names the model in the output, since the gap depends on it.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `platform_aliases` — the buyer-extensible **platform → pattern map** (Meta/Facebook, Google/AdWords, TikTok, X/Twitter; the B2B map adds LinkedIn). The skill resolves a
  pasted platform to the project's **ACTUAL** channel name by matching these
  patterns **against the live filter-tree channel names** (the customer-vocabulary rule in `../orientation/SKILL.md`) — never
  a hardcoded alias. Discloses reliance on the default map.

No threshold config — this skill is a side-by-side reconciliation,
not a verdict skill.

## Protocol

1. **Parse the user-pasted platform numbers.** Expect free-form text
   ("Meta reported \$50,300 revenue on \$12,400 spend last week, 4.06x
   ROAS") or structured ("Meta: spend \$12,400, revenue \$50,300"). The
   skill extracts only what the user explicitly pasted — never infers,
   never normalizes a missing field. Required minimum: a platform name
   and at least one numeric metric. If less, ask the user to paste more.

2. **Resolve the platform to the project's ACTUAL channel name** (the customer-vocabulary rule in `../orientation/SKILL.md`).
   Match the pasted platform against the config `platform_aliases` patterns
   (e.g. Meta → `["meta","facebook","fb"]`) **against the live filter tree's
   actual top-level channel names** (from `get_project_context`):
   - **Exactly one** channel matches → use that channel's **real name** (e.g.
     `Meta Ads: <brand> - <currency>`, NOT a hardcoded "Facebook").
   - **No** channel matches → tell the buyer the platform isn't tracked in
     this project's tree and stop (Attribution has no view of it).
   - **More than one** channel matches → **CONFIRM with the buyer** which real
     channel to use, listing the candidates; do **not** guess.
   **Never** silently map to a channel name the project does not use. Disclose
   reliance on the default `platform_aliases` map.

3. **Resolve the date window.** The user must name a window ("last
   week," "last 7 days," "2024-07-01 to 2024-07-07," etc.). The window
   must match the window the platform numbers came from — if the user
   doesn't name it, ask them to. The skill will not guess.

4. **Call `get_dashboard_report`** with the resolved view, event, model,
   start, and end.

5. **Extract the Attribution-side figures for the resolved channel.** Use
   the top-of-tree row for the channel resolved in step 2 (the project's
   **real** channel name, e.g. `Meta Ads: <brand> - <currency>`, not a
   hardcoded alias). Read Spend, Conversions, Revenue, Profit (loss),
   Conversion Rate, Visits, and **served ROAS** **verbatim** from the
   response (the ROAS column is served today — read it, never
   recompute it).

6. **Side-by-side comparison.** For each metric the user provided AND
   Attribution returned, present a pair:
   - "Platform (Meta): Revenue **\$50,300**. Attribution (linear): Revenue
     **$X**, channel **<resolved real channel>**. Direction: Attribution
     **lower than** platform."
   The direction word is one of: "higher than," "lower than," "about
   the same as." The skill **does not compute the difference** in
   dollars or as a percentage. If the user asks "by how much," respond
   with both values + a note that the brain does not compute deltas.
   - **ROAS pair (served, not recomputed).** When the user pasted a platform
     ROAS, show **Attribution's served ROAS verbatim** beside it with a
     direction word, and add the **different-denominator caveat**: the
     platform's last-click ROAS and Attribution's multi-touch ROAS are
     different numbers, so a gap is **expected, not an error**. Never recompute
     ROAS from Revenue/Spend and never equate the two.

7. **Name the model.** Per the methodology rule, surface the attribution
   model used, in plain words on the surface and by name in the audit line,
   and offer to re-run under another ("I shared credit across every ad and
   visit before each sale; giving all credit to the last or the first touch
   may move the Attribution figure closer to or further from Meta's
   last-click view.").

8. **Surface the warranty boundary (once per session)** verbatim before the reconciliation
   table.

9. **Output the gap as observation, not verdict.** This skill
   surfaces the divergence; it does not recommend cutting / scaling /
   reallocating based on the gap alone. If the user asks "so should I
   cut Meta?", hand off to `budget-reallocation-grounded`.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`:

- **Never invent platform numbers.** If the user pasted only Revenue
  for Meta, the skill names only Revenue in the comparison. Do not
  imply Spend, Conversions, or ROAS the user did not provide.
- **Never compute the gap.** Name both values; use direction words.
  Subtraction and percentage-change are forbidden — exactly the kind
  of silent rounding/sign error the discipline prevents.
- **Never normalize windows the user did not match.** If the platform
  numbers cover Mon–Sun and Attribution is being queried over the
  same Mon–Sun, fine. If they cover different windows, the comparison
  is invalid; refuse and explain.
- **An all-zero Attribution side is a data question**
  (`../../zero-result-protocol.md`): if the resolved channel's
  Attribution row is all-zero, diagnose the read (channel resolution, window,
  view) before concluding the platform is "all overstatement" — a true zero is
  possible, but so is a mis-resolved channel; never narrate zero as a finding
  without that caveat.
- **Show Attribution's served ROAS beside the platform's; never recompute or
  equate them.** Attribution serves ROAS today, so the skill
  **reads the served ROAS column verbatim** and shows it next to the pasted
  platform ROAS with a **direction word** (higher / lower / about the same —
  a comparison of two known values, no-math-safe). It **never recomputes** a
  ROAS from Revenue/Spend and **never equates** the two: a
  platform's last-click ROAS and Attribution's multi-touch ROAS have
  **different denominators**, so a gap is **expected, not an error** — state
  that caveat alongside the direction word. The skill does **not** offload the
  comparison to the buyer's mental arithmetic (that would be a rule-1
  violation); it shows both served values and the direction between them.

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

Per `../../output-formatting.md`:

```
Analysis: platform vs Attribution credit check (platform: <platform name as user named it>)

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

End with one specific next step. Examples:

- *Next: re-run this under `last_touch` to see whether the gap closes
  on Meta's last-click view.*
- *Next: paste Google's numbers for the same window so we can do the
  full reconciliation across paid channels.*
- *Next: if the gap holds across two models, run
  `budget-reallocation-grounded` to evaluate whether the
  Attribution-side credit warrants a shift.*

Never close with filler.

## Example trigger phrases

- "Meta says I did \$50k last week but I'm seeing less in Attribution."
- "Is Google overstating ROAS?"
- "Reconcile what Facebook reports with Attribution."
- "Compare these platform numbers to Attribution."
- "Why is Meta's CPL different from Attribution's?"
