---
name: pick-attribution-model
description: Re-reads an analysis with credit shared another way - first-touch, last-touch, linear, time-decay or position-based - to see whether the answer holds. Use it for "what would this look like under first-touch," "compare last-touch vs linear," "try time-decay," "show me this under position-based." Do not use for changing which conversion counts, such as first-time buyers instead of all orders, which pick-conversion-event handles.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context"
---

# Pick Attribution Model

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

Decides which attribution model a downstream `get_dashboard_report` call
should use, defaulting to the brain config's primary model and naming the
choice so the user can re-run under a different model.

## When to trigger

- The user explicitly asks to switch or compare attribution models on an
  analysis the brain has already run or is about to run ("what would this
  look like under first-touch," "re-run under linear").
- A DTC recommendation skill is consulting this protocol while running, to
  decide which `attribution_model` to pass to `get_dashboard_report`. (This
  is a *reference* — Claude Code does not invoke one skill from another;
  the consuming skill includes this logic in its own protocol.)

Do NOT trigger:

- When the user already named a model in the question — use what they said.
- As a standalone analysis. This skill picks a label; it does not analyze.

## Required tools

- None directly. Reads available models from the **Attribution Models**
  section of `get_project_context`'s result if it is already in conversation
  context.
- If it is not — including after context compaction or a long gap — calls
  `get_project_context` to fetch them; no other tool serves them. Bias toward
  the redundant call over assumed context.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`. Reads:

- `primary_attribution_model` — default for any recommendation.

This is a binding field, but its safe fallback source is the live project, not
a placeholder: if neither local nor template supplies a real model, the skill
reads the default view's model from `get_project_context` (a real value) and
notes the fallback — it never passes the template placeholder
(`<linear | first_touch | …>`) to `get_dashboard_report`.

## Protocol

1. Inspect the user's phrasing for an explicit model: linear, first_touch,
   last_touch, time_decay, position_based.
2. If named, validate against the project's available models — from the
   Attribution Models section of `get_project_context`'s result if visible in
   this conversation, or by calling `get_project_context`. Surface any
   substitution.
3. If not named, use `primary_attribution_model` from config.
4. Recommendation skills consult this protocol from inside their own
   protocols — there is no separate skill-from-skill mechanism in Claude
   Code (see the *reference* note in "When to trigger"). The obligation
   to name the chosen model in the recommendation's output and to offer
   the alternate lives in the methodology rule in `../../output-formatting.md`, not here; this skill does not
   try to enforce it.

## Critical: no math, no estimation

Per `../../no-math-discipline.md`, this skill picks a label. It does not
compare models against each other except by actually re-calling
`get_dashboard_report`. Never claim "first_touch would show X" without
running it.

## Output format

Per `../../output-formatting.md`. A single line naming the chosen model and
the reason ("user said 'first touch'" or "config default").

## Closing

Hand back to the calling skill. This skill has no standalone close.

## Example trigger phrases

- "What would this look like under first-touch?"
- "Re-run this under last-touch."
- "Compare first-touch and last-touch on this campaign."
- "Switch to linear attribution."
- "Try time-decay on the last 30 days."
