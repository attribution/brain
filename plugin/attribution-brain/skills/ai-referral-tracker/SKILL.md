---
name: ai-referral-tracker
description: Tracks the traffic and revenue AI assistants send - ChatGPT, Perplexity, Gemini, Copilot, Claude and the rest - as a standalone trend, and says so plainly when none is present. Use it for "how is ChatGPT doing," "show me the AI referral channels," "Perplexity traffic this week," "are LLMs driving any revenue." Do not use for the picture across every channel, which the briefing gives.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# AI Referral Tracker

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

Isolates the project's **AI-referral** channels — found by matching the
config `ai_engines` patterns (ChatGPT, Perplexity, Gemini, Copilot, Claude,
…) against the tree's **actual** channel and source names, under whatever
the project names the parent (e.g. "AI Sources", not necessarily a literal
"AI Referral") — from the full `get_dashboard_report` tree, and reports them
as a standalone trend.

AI-referral channels are an emerging source of attributable traffic
that DTC marketers are increasingly curious about but rarely surface
in the standard pacing review. This skill makes them first-class.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders.** The read is keyed to the won event, and to the
  opportunity event when the question is about deals entering the pipeline;
  its counts are won deals and pipeline deals, never orders or sales. Say
  "won deals" and "deals entering your pipeline"; revenue stays "revenue"
  unless the revenue setting counts won deals only (`../../basis-selection.md`,
  the mixed-truth check).
- **The 3-deal floor on any verdict.** No AI-assistant line is called working
  or not working under the minimum deal count (3 generic,
  `../../small-n-verdict-suppression.md`): under it the line is reported,
  watched and re-read, never judged.
- **Your sales cycle for maturity.** The window is the last full quarter
  (`../../basis-selection.md`, The study window); deals from it younger than
  your sales cycle are "still maturing", so a small count is not yet a
  result. The AI-engine names are the B2B config's own list.

## When to trigger

- The user asks about ChatGPT, Perplexity, Claude, Gemini, LLM, or
  "AI referral" traffic / conversions / revenue.
- A weekly review (run by `weekly-pacing-review`) surfaces AI Referral
  as a top mover (for example as the only channel where every metric
  moved higher) and the user wants
  more detail.

Do NOT trigger:

- For aggregate questions across all channels — that's
  `weekly-pacing-review`.
- For drill-down into a paid channel (Google, Meta) — those aren't AI
  referrals, even if a query mentions both.
- If no channel or source in the project's filter tree matches the
  `ai_engines` patterns. The skill surfaces the absence ("no AI-referral
  channel or source matching ChatGPT / Perplexity / … is tracked in this
  project's tree — instrument one, or extend `ai_engines`") rather than
  guessing. Honest absence is correct; the bug it fixes is matching
  **nothing** when an AI subtree exists under a non-obvious parent name.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_report` — called once for the window.
- May consult `get_project_context` if filter-tree info isn't already
  visible (specifically to confirm AI Referral and its children
  exist in this project).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id`, `primary_attribution_model`,
  `primary_conversion_event` — standard tool params.
- `ai_engines` — the buyer-extensible **AI-engine pattern list** (ChatGPT, Perplexity, Gemini, Copilot, Claude, variants). The skill matches
  these **as case-insensitive substrings against the project's ACTUAL channel
  and source names** in the filter tree — never an exact match on
  a literal "AI Referral" parent. Discloses reliance on the default list.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. Any AI sub-channel that is itself a declared rollup is
  **excluded** from the subtree it sums/surfaces (`../../no-math-discipline.md`).
  In practice AI-referral channels are \$0-spend referrers and rarely rollups,
  so this is the inherited guard, applied for safety. If empty, note none is
  excluded.

No threshold config. This skill is a surfacing skill, not a verdict
skill.

## Protocol

1. **Establish project context.** Consult `../orientation/SKILL.md`. **Match the
   `ai_engines` patterns (case-insensitive) against the project's ACTUAL
   channel and source names** in `get_project_context`'s filter tree. If at
   least one matches, that is the AI-referral set; if none match, surface the
   absence and stop (per "Do NOT trigger" above). Disclose reliance on the
   default `ai_engines` list (the customer-vocabulary rule in `../orientation/SKILL.md`).

2. **Resolve the date window.** Default: `last 30 days`. Pass explicit
   `start`/`end` on the call.

3. **Call `get_dashboard_report` for the window.**

4. **Transparency check.** The tool echoes the date range in the response
   header (`## Report: <start> to <end>`); confirm it matches the window
   the skill computed. Mismatch stops the skill.

5. **Extract the AI-referral subtree by pattern match.** From the response,
   identify the AI-referral channel(s) by matching the `ai_engines` patterns
   (case-insensitive) against the **actual** channel / source names — the
   parent may be named "AI Sources", "AI Referral", "LLM Traffic", etc., and
   sub-rows like `chatgpt.com` or `utm_source=perplexity` match by their own
   names. Extract the matching parent (top-of-tree) and its matching sub-rows;
   do **not** assume a literal "AI Referral" label. **Exclude any sub-channel
   that is itself a declared
   `manual_rollup_channels` entry** (config) so a rollup is not summed or
   surfaced alongside a real AI sub-channel (`../../no-math-discipline.md`,
   inherited guard). If `manual_rollup_channels` is empty, note none is
   excluded.

6. **Read figures verbatim.** Spend, Visits, Conversion Rate,
   Conversions, Revenue Per Conversion, Revenue, Profit (loss) for
   the AI Referral parent row AND for each sub-channel.

7. **Assemble output.** Name the AI Referral parent's numbers and each
   sub-channel's numbers verbatim.

8. **Name the model.** AI-referral attribution is especially sensitive
   to model choice (ChatGPT often shows as last-touch but rarely as
   first-touch). Surface the model used and offer the re-run option
   per the methodology rule.

9. **Surface the warranty boundary (once per session)** before any "this is growing,
   consider [action]" framing. AI-referral data is new enough that
   directional reads can be misleading at small volumes.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`:

- The skill reads each row verbatim. It does NOT sum sub-channels to
  cross-check the parent row (Attribution computes the parent
  aggregate; the skill trusts it).
- If a sub-channel is expected but absent from the response, surface
  the absence — do not fill in zero.
- AI-referral volume is small enough in many projects that one
  conversion can swing direction. The skill names raw Conversion
  counts so the buyer can judge whether direction is signal or noise.
- **An all-zero AI-referral read is a data question**
  (`../../zero-result-protocol.md`): before reporting "no AI
  referral activity," diagnose the read (do the engine patterns match the
  project's real channel/source names? is the window right?) — a true zero is
  possible, but so is a pattern that missed the AI subtree; never narrate zero
  as a clean finding without that caveat.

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
Analysis: AI-assistant referral tracker

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

### AI Referral (parent)
Spend <Spend>, Visits <Visits>, Conversion Rate <Conv Rate>,
Conversions <Conversions>, Revenue <Revenue>, Profit (loss) <Profit>.

### Sub-channels
1. ChatGPT
   Spend <…>, Visits <…>, Conversions <…>, Revenue <…>, Profit (loss) <…>.
2. Perplexity
   ...

### Re-run option
This is under `<model>`. Re-run under `first_touch` to see whether
AI-referral credit shifts when the model rewards prospecting touches.
```

## Closing

End with one specific next step. Examples:

- *Next: re-run weekly-pacing-review and note where AI Referral lands
  among the top movers — it was the only channel with every metric
  higher in this read.*
- *Next: re-run this under `first_touch` to test whether AI-referral
  credit changes meaningfully under a model that rewards earlier
  touches.*
- *Next: instrument additional AI-referral sources (Claude.ai,
  Gemini, Copilot) in the Attribution filter tree if you want this
  channel split more finely.*

Never close with filler.

## Example trigger phrases

- "How is ChatGPT doing?"
- "Show me the AI referral channels."
- "Perplexity traffic this week."
- "Are LLMs driving any revenue?"
- "AI referral trend."
