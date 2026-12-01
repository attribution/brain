---
name: journey-patterns
description: What converting journeys look like - the common paths to a purchase, which channels assist, and how many touches come before the sale. Use it for "what does the path to conversion look like," "which channels assist," "how many touches before they buy," "most common path to purchase," "show me the conversion paths," "what's the assist picture." Do not use for re-reading an analysis under another attribution model, which pick-attribution-model does.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_paths_report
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
> attribution type is forward; never take it from a header or assume it.
> `date_range` or missing: read as usual. `lifetime`: the paths report adds
> conversions after the visitor's next visit past the range while touchpoints
> stay inside the range (vendor-confirmed); say so, and say
> that conversions dated before the range are excluded. Any other value: say
> the served value is unexpected and its meaning unverified, check the vendor
> changelog, and read with Date range behavior plus that disclosure. The paths
> report does not use the attribution model or the revenue group: never
> explain a paths result by either (`../../look-forward-attribution.md`).

## What this skill does

Answers "what do converting journeys look like" questions — the most common
paths to conversion, which channels show up as assists, how many touchpoints
precede a purchase, and how long journeys take — by running `get_paths_report`
and reading its aggregated pattern table (the top 50 patterns plus a quantified
long tail) verbatim.

Two facts govern everything this skill reports:

- **Whole-journey basis.** A paths "Conversion" is a **whole
  converting journey**, NOT the fractional multi-touch credit
  `get_dashboard_report` reports. The two **never reconcile**, and the skill
  **never** mixes them in a sum, ratio, or change. Every figure states its
  basis; if a dashboard figure appears for context, each is labeled on its own
  basis and the two are never combined.
- **Live GET — no polling URL.** Unlike the async report tools,
  `get_paths_report` returns **live**. There is **no** `started
  report polling` line to surface, so the report-link rule does not misfire expecting one —
  the skill states plainly there is no polling URL for this report.

## The B2B reading

A shared skill: it runs in both brains. In the B2B brain:

- **Deals, not orders.** The paths are keyed to the won event (journeys to a
  won deal), or to the opportunity event for journeys into the pipeline; the
  surface says "won deals" and "deals entering your pipeline", never orders
  or purchases. Counts stay whole journeys and never mix with the dashboard's
  shared credit (the paths rule in `../../always-on.md`).
- **The 3-deal floor on any verdict.** A pattern is described, never judged
  ("this path works"), when it covers fewer deals than the minimum deal count
  (3 generic, `../../small-n-verdict-suppression.md`).
- **Your sales cycle for maturity.** The window is the last full quarter
  (`../../basis-selection.md`, The study window); a journey to a deal won in it
  can start a full sales cycle earlier, and deals from it younger than your
  sales cycle are "still maturing", so the pattern can still change.

## When to trigger

- The user asks what converting journeys / paths look like, which channels
  assist, how many touchpoints precede conversion, the most common path, or
  the assist picture.

Do NOT trigger:

- For "how is X performing" / profit / spend questions — that's
  `get_dashboard_report`-based (`weekly-pacing-review`, `profit-leak-finder`);
  a different basis, never mixed with paths.
- For CAC-payback / cohort questions — that's `cohort-payback-review`.
- For new-vs-returning questions — `new-vs-returning-split` (the customer-segment gate).

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_paths_report` — the workhorse. A **live GET**: it returns immediately
  with no polling URL. Options it may pass: `labels` ("channels" default, or
  "filters" for campaign-level patterns), `combine_recurring` (collapse
  consecutive repeats of the same touchpoint), path search (`match_operator`
  with one of `match_filter_id` / `match_filter_group_id`), and
  `include_diagram` (a server-built mermaid sankey — pass the block through
  **verbatim** when set).
- May consult `get_project_context` if project context isn't already visible
  (bias toward the redundant call per `../orientation/SKILL.md`).
- Deliberately does **NOT** call `get_dashboard_report`: its Conversions are a
  different (fractional) basis that must never be mixed with paths whole
  journeys.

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

No methodology thresholds — this skill surfaces patterns; it has no verdicts
and no thresholds of its own.

## Protocol

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol —
   reuse `get_project_context`'s result if already visible, else call it.

2. **Resolve the conversion event and model.** Consult
   `../pick-conversion-event/SKILL.md` (collapses to `primary_conversion_event`;
   new-vs-returning is `new-vs-returning-split`'s) and
   `../pick-attribution-model/SKILL.md` (`primary_attribution_model` unless the
   user named one).

3. **Resolve the date range and options.** Pass explicit `start`/`end`.
   Default `labels` to "channels"; use "filters" only if the user wants
   campaign-level patterns. Set `combine_recurring` when long retargeting
   chains would drown the patterns. Use path search only when the user asks to
   restrict to journeys touching a specific channel/filter. Set
   `include_diagram` only if the user wants the mermaid flow.

4. **Call `get_paths_report`.** It returns **live** — there is **no polling
   URL** to surface (state this so the buyer isn't left waiting for one). If
   `include_diagram` was set, pass the returned ```mermaid block through
   **verbatim**.

5. **Structural-emptiness check BEFORE concluding anything** (the paths-
   specific face of the all-zero rule). A paths report can be **structurally
   empty (or thin) for an event with real conversion volume**: conversions
   with **no web-visit journey** — CRM-imported / offline events, or heavy
   **Unknown-Source** credit — have **no paths**, so they collapse to a single
   degenerate single-touch pattern or nothing at all. Before reporting "no
   journeys," **disclose** that an empty or thin result may mean **these
   conversions carry no journeys, NOT that there was no activity**. Never
   narrate emptiness as a finding without that caveat.

6. **Lead with the server `## Summary`**. Quote the total
   conversion and distinct-path counts (including the **quantified long tail**
   — the remainder beyond the shown patterns), the most common path, the top
   revenue path, and the average touchpoints — do not re-rank or re-sum.

7. **Read the pattern table verbatim.** Report per-pattern Conversions, Share,
   Revenue, Avg Revenue, Avg Time to Conversion, Touches, and the touchpoint
   sequence exactly as returned. State the **whole-journey basis** on the
   counts, and never reconcile them with dashboard Conversions. Paths
   **Revenue** is what the conversion events carry (the report ignores the
   view's revenue group): never mix it with dashboard revenue, and never
   explain it by the revenue group.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`: the ban is on model-invented numbers;
reading served pattern values is permitted.

- Conversions, Share, Revenue, Avg Revenue, Avg Time to Conversion, Touches,
  and the quantified long tail are **read verbatim** — Attribution-warranted.
  The skill computes nothing — no re-summed totals, no re-derived shares.
- **Whole-journey basis:** paths Conversions are whole
  journeys, never fractional multi-touch credit. They **never** appear as an
  operand alongside a dashboard figure in a sum, ratio, or change.
- **No polling URL:** this is a live GET; the skill does not invent or wait on
  a polling link (concerns the async reports, not this one).
- Emptiness is a **data question** (`../../zero-result-protocol.md`): disclose the structural-emptiness possibility before treating an
  empty/thin result as a finding.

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
Analysis: journey patterns

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

End with one specific next step. Examples:

- *Next: re-run with `combine_recurring` on to collapse the retargeting chains
  and see the distinct assist patterns more clearly.*
- *Next: run a path search for journeys touching your top paid channel to see
  how often it assists vs converts last.*
- *Next: if the paths are mostly Unknown Source, check the pixel / UTM
  coverage before reading the assist picture — the journeys may not be
  captured, which is a data question, not a finding.*

Never close with filler.

## Example trigger phrases

- "What does the path to conversion look like?"
- "Which channels assist?"
- "How many touchpoints before they buy?"
- "Show me the most common path to purchase."
- "What's the assist picture?"
