---
name: ai-referral-tracker
description: Tracks the traffic and revenue AI assistants send - ChatGPT, Perplexity, Gemini, Copilot, Claude and the rest - as a standalone trend, and says so plainly when none is present. Use it for "how is ChatGPT doing," "show me the AI referral channels," "Perplexity traffic this week," "are LLMs driving any revenue." Do not use for the picture across every channel, which the briefing gives.
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# AI Referral Tracker

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Isolates the project's **AI-referral** channels (config `ai_engines` patterns
matched against the tree's **actual** channel and source names, under
whatever the project names the parent) from the `get_dashboard_report` tree,
and reports them as a standalone trend.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders.** Keyed to the won event, or the opportunity event for
  the pipeline. Say "won deals" and "deals entering your pipeline"; revenue
  stays "revenue" unless the revenue setting counts won deals only
  (`../../basis-selection.md`, the mixed-truth check).
- **The 3-deal floor on any verdict.** Under the minimum deal count (3 generic,
  `../../small-n-verdict-suppression.md`) a line is reported and watched, never
  judged.
- **Your sales cycle for maturity.** The window is the last full quarter
  (`../../basis-selection.md`, The study window); deals younger than your sales
  cycle are "still maturing". The engine names are the B2B config's own list.

## When to trigger

- ChatGPT, Perplexity, Claude, Gemini, LLM, or "AI referral" traffic /
  conversions / revenue; or a weekly review surfaced AI Referral as a top
  mover and the user wants detail.

Do NOT trigger:

- For aggregate questions across all channels — that's
  `weekly-pacing-review`; nor for a paid channel drill-down.
- If no channel or source matches the `ai_engines` patterns. The skill surfaces the absence ("no AI-referral
  channel or source matching ChatGPT / Perplexity / … is tracked in this
  project's tree — instrument one, or extend `ai_engines`") rather than
  guessing.

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward
  view, its `look_forward_scope`.
- `get_dashboard_report` — called once for the window.
- May consult `get_project_context` if filter-tree info isn't already visible.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id`, `primary_attribution_model`,
  `primary_conversion_event` — standard tool params.
- `ai_engines` — the buyer-extensible **AI-engine pattern list** (ChatGPT, Perplexity, Gemini, Copilot, Claude, variants), matched
  **as case-insensitive substrings against the project's ACTUAL channel
  and source names**. Discloses reliance on the default list.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. Any AI sub-channel that is itself a declared rollup is
  **excluded** from the subtree it sums/surfaces (`../../no-math-discipline.md`).
  If empty, note none is excluded.

## Protocol

1. **Establish project context.** Per `../orientation/SKILL.md`, **match the
   `ai_engines` patterns (case-insensitive) against the project's ACTUAL
   channel and source names**; none → surface the absence and stop. Disclose
   reliance on the default list (the customer-vocabulary rule in `../orientation/SKILL.md`).

2. **Resolve the date window.** Default: `last 30 days`, explicit
   `start`/`end`.

3. **Call `get_dashboard_report` for the window.**

4. **Transparency check.** The header (`## Report: <start> to <end>`) must
   match the computed window; a mismatch stops the skill.

5. **Extract the AI-referral subtree by pattern match.** The matching parent
   and sub-rows (e.g. `chatgpt.com`, `utm_source=perplexity`); never assume a
   literal "AI Referral" label. **Exclude any sub-channel that is itself a declared
   `manual_rollup_channels` entry**.

6. **Read figures verbatim.** Spend, Visits, Conversion Rate,
   Conversions, Revenue Per Conversion, Revenue, Profit (loss) for
   the AI Referral parent row AND for each sub-channel.

7. **Assemble output.** Parent and sub-channel numbers verbatim.

8. **Name the model.** AI-referral credit is model-sensitive; name the model
   and offer the re-run.

9. **Surface the warranty boundary (once per session)** before any "this is growing,
   consider [action]" framing.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: rows are read verbatim, never summed to
check the parent; an expected sub-channel that is absent is reported absent,
never as zero; raw Conversion counts are named so the buyer can judge noise.
**An all-zero AI-referral read is a data question**
(`../../zero-result-protocol.md`): check the pattern match and window before
reporting "no AI referral activity".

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
Analysis: AI-assistant referral tracker

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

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

One specific next step (e.g. re-run under `first_touch`); never filler.

## Example trigger phrases

- "How is ChatGPT doing?"
- "Are LLMs driving any revenue?"
