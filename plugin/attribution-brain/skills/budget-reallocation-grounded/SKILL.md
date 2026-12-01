---
name: budget-reallocation-grounded
description: Whether and how to move budget - three cut depths across every money-losing line, each with the spend it frees and the revenue at stake, never a forecast of what the moved money would earn. Use it for "should I cut Meta," "where should I reallocate spend," "what's the budget shift recommendation," "can I move money from Google to Meta." Do not use for finding the money-losing lines themselves, which profit-leak-finder does.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "dtc-ecommerce"
  version: "3.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Budget Reallocation, Grounded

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

The highest-stakes DTC skill. The user asks a budget-shift question. The
skill **inherits profit-leak-finder's Stage 1 rank-based candidate
surfacing** — it walks terminal leaves and ranks **every**
negative-`Profit (loss)` leaf most-negative first, with **no dollar gate**.
The three scenarios — Aggressive, Moderate, Hold — are **cut depths** into
that ranked list:

- **Aggressive** — cut the full ranked candidate list.
- **Moderate** — cut the worst few (a deliberately conservative subset).
- **Hold** — cut nothing; flag the list and observe one more period.

Because the candidates are rank-based, **a mis-scaled threshold can never
empty a scenario**.

For each leaf the skill names Spend, Revenue, and Profit (loss) **verbatim**
(Attribution-warranted). **Per scenario** (Aggressive and Moderate — Hold
cuts nothing) it then **code-computes two same-basis sums** via the
code-execution tool, inputs and operation shown, labeled **the brain's calculation**:

- **spend-freed** — the sum of the scenario's leaves' Spend.
- **revenue-at-risk** — the sum of the scenario's leaves' attributed Revenue.

**revenue-at-risk is a CEILING, not a forecast** (the most you could lose;
true incremental loss is lower — see Framing). The two sums are kept
**separate**: there is no single net-benefit number, because the gap between
them is exactly where incrementality uncertainty lives.

The skill is **source-side only**: it quantifies what cutting these leaves
frees and risks (backward-looking). It does **not** forecast what moving the
freed budget to another channel would PRODUCE — that is a forward
projection requiring a model the brain does not have. The skill **refuses**
to recommend on platform-CPL logic alone, and surfaces the warranty
boundary **before** any scenario.

## When to trigger

- The user asks should-I-cut / should-I-shift / where-should-I-move
  questions about budget.
- A weekly review (run by `weekly-pacing-review`) suggests reallocation
  and the user wants concrete scenarios.

Do NOT trigger:

- For "where are my leaks" — that's `profit-leak-finder`, whose Stage 1
  surfacing this skill mirrors. (profit-leak ranks; it does not sum.)
- For "what's working" — that's `winning-creative-amplifier`.
- For a platform-reconciliation question — that's
  `platform-vs-attributed-credit-check`.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_report` (one call) — Attribution's view of the window.
- The **code-execution tool** — computes the per-scenario `spend-freed` and
  `revenue-at-risk` sums over the leaves' MCP-read values. The model never
  does the arithmetic; the tool does, inputs shown. Follow the
  code-boundary convention in `../../output-formatting.md`.
- May consult `get_project_context` if not visible in this conversation.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id`, `primary_attribution_model`,
  `primary_conversion_event` — standard tool params.
- `kill_loss_threshold` — an **action label** only: a cut leaf at or below
  this Profit (loss) is annotated **recommend-cut**. It does **NOT** gate
  candidacy (rank-based) and does **NOT** define scenario membership (depth).
- `fix_loss_threshold` — the action-label boundary: a cut leaf between this
  and `kill_loss_threshold` is annotated **review**. A label only; never
  gates. Must be less negative than `kill_loss_threshold`.
- `conversion_settling_days` — the forward conversion-settling assumption
  (reused from `weekly-pacing-review` / `profit-leak-finder`): if a scenario
  includes leaves in a still-settling window, its sums are provisional.
- `max_spend_shift_per_period` — named as the upper bound on how much spend
  should move across periods, regardless of scenario.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. Leaves under these are **excluded** from the candidate list,
  the scenarios, AND the per-scenario sums (`../../no-math-discipline.md`) —
  otherwise a rollup re-slices spend already counted under a real channel and
  the sums double-count. If empty, the skill notes no rollup is excluded.

This skill does **NOT** read `materiality_floor` (rank-based; no spend gate).

Per the loud-defaults rule, any defaulted threshold is disclosed. Per the warranty, the warranty boundary is surfaced before any recommend-cut. The
default-reliance rule is canonical in `../../output-formatting.md`.

## Protocol

1. **Establish project context** (consult `../orientation/SKILL.md`).

2. Read `../budget-reallocation-grounded/references/platform-refusal.md` (2. Refusal check (platform-CPL)) when the question cites platform metrics without Attribution data, in Claude chat, Cowork or a Code session.

3. **Resolve event, model, window.** Consult `../pick-conversion-event/SKILL.md`
   and `../pick-attribution-model/SKILL.md`. Default window: `last 30 days`. Use
   explicit `start`/`end`. Record `window_end` and the as-of date for the
   maturity check (step 9). One report, one model, one window, one revenue
   group — so the sums in step 8 are **same-basis**.

4. **Call `get_dashboard_report`** with resolved params.

5. **Surface the rank-based candidate list (inherit profit-leak Stage 1).**
   Walk terminal leaves (`└─` depth detection; **never double-count a
   parent with its children**). Keep every negative-`Profit (loss)` leaf,
   read verbatim, and **rank most-negative first** (sorting returned values
   is no-math-safe). **No dollar gate** decides candidacy. **Exclude every
   leaf under a channel in `manual_rollup_channels`** (config): a rollup
   re-slices spend already counted under a real channel, so including it in
   the candidate list, the scenarios, or the step-8 sums would **double-count**
   — and the no-parent-double-count check does NOT catch this cross-channel
   overlap (`../../no-math-discipline.md`). If `manual_rollup_channels` is empty,
   note that no rollup is excluded.

6. **Cut depths → scenarios.** None is empty when negatives exist:
   - **Aggressive** — the **full** ranked candidate list.
   - **Moderate** — the **worst few** (top-3 most-negative; if fewer than 3
     candidates, Moderate equals the candidate list).
   - **Hold** — **no** leaves; flag the list to observe one more period.

7. **Annotate each cut leaf** with an action label (label, never a gate):
   **recommend-cut** if `Profit (loss) ≤ kill_loss_threshold`, else
   **review**. Disclose reliance on still-default thresholds.

8. **Code-compute the two per-scenario sums** (Aggressive and Moderate;
   Hold cuts nothing → no sums). Via the **code-execution tool**, following
   the code-boundary convention (`../../output-formatting.md`: quoted
   here-doc, **bare numeric literals** into the code, attach the `$` only in
   the model-authored output):
   - **spend-freed** = Σ of the scenario leaves' Spend.
   - **revenue-at-risk** = Σ of the scenario leaves' attributed Revenue.
   **Show the per-leaf input values that feed each sum and the operation.**
   Label both **the brain's calculation (the buyer validates)**, distinct from the
   warranted per-leaf reads. The model performs no arithmetic itself.

9. **Maturity / basis-soundness.** Let `age = as_of − window_end`. If the
   scenario includes leaves in a still-settling window
   (`age < conversion_settling_days`), both sums are **not final yet** — say
   so and that they firm up over roughly the settling horizon (disclose the
   default settling reliance). Confirm the summed values are **same-basis**
   (step 3) so the sum is meaningful; name the model and window with the
   figures.

10. **Framing (the crux) — state with the sums:**
    - **revenue-at-risk is bidirectional, not an unconditional ceiling**
      (`../../no-math-discipline/attributed-credit-not-incrementality.md`, "attributed credit is not causal
      incrementality"). For **over-attributed direct-response** leaves it is
      a **CEILING** — the most you could lose; the true loss is **lower**
      because some of those customers would convert through other touches
      even without this spend. But for **upper-funnel / assist** cut leaves
      the attributed sum can **UNDERstate** the loss — a **floor**, not a
      ceiling — because their conversions are **credited elsewhere**. For any
      cut leaf you suspect is upper-funnel, treat revenue-at-risk as
      **uncertain in both directions** and **validate with a holdout test
      before acting**. Measuring the real figure needs a holdout or
      media-mix model **the brain does not run**. Never a point forecast
      ("you'll lose $X"). Surface this **once per scenario set**, not per leaf.
    - **spend-freed** is **freed**, not **saved**: reallocated budget is
      redeployed, not saved.
    - **No single net-benefit number** — keep spend-freed and
      revenue-at-risk separate.

11. Read `../budget-reallocation-grounded/references/destination-refusal.md` (11. Source-side only) when the customer asks what moving the freed budget would gain, in Claude chat, Cowork or a Code session, here or after the briefing's study runs these scenarios.

12. **Model + re-run; warranty; hand off.** Name the model
    and offer the alternate. Surface the warranty boundary (once per session) before any
    recommend-cut. End with the user's next-step choice, not the skill's.

### Against the objective (`../../settings.md`, section 1b)

- **Fences first.** A never-touch line is never a candidate: it is named once
  as fenced ("left out: <line>, a line you said never to touch"), and the
  scenarios are built from the rest.
- **The cap and the ceiling in force.** Each scenario's spend-freed share is
  checked against the period in force's step cap (else the all-year step
  cap), named with whose it is.
- Read `../budget-reallocation-grounded/references/growth-destination.md` (Where freed spend could go (growth)) when the goal in force is growth, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).
- **An invitation to judge a line** ("budget allocation is a fair question")
  runs these scenarios for that line, never a hold.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md` (recalibrated — code-computed sums with
inputs shown are a permitted source, the model's own arithmetic is not):

- **Per-leaf reads are verbatim** (Attribution-warranted); the model never
  adjusts them.
- **The two per-scenario sums are computed by the code-execution tool, not
  the model** — per-leaf inputs and the Σ operation shown, labeled
  the brain's calculation. Follow the code-boundary convention
  (`../../output-formatting.md`): quoted here-doc, bare numeric literals into
  the code, the `$` attached only in the model-authored output.
- **revenue-at-risk is a ceiling, never a forecast** — no "you'll lose $X."
- **No single net-benefit number** — spend-freed and revenue-at-risk stay
  separate; their gap is the incrementality uncertainty.
- **Never project / never assume reinvestment efficiency** — the skill does
  not forecast what moved budget would produce (source-side only).
- **Never double-count a parent with its children.**
- **An all-zero / empty candidate list is a data question**
  (`../../zero-result-protocol.md`): diagnose the read (event,
  window, view) before concluding; "no negative leaves to cut" can be genuine,
  but never narrate it as a clean finding without flagging it could be a data /
  scope artifact.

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

**The box is a plan, not a posture** (`../../decision-framework.md`; the
plan-bearing action boxes in `../../output-formatting.md`). Every justification
cites its framework rule in plain words ("our rule: a test settles an unclear result"), the code in the box's audit line; a call not derivable
from a cited rule is labeled "(judgment)". Every non-certain bullet carries a
**Plan** line: the adjudicating metric with the report to re-run, the re-check
date (computed by the code-execution tool from a date already in the output
plus the configured duration, labeled the brain's calculation, never mental math), and
the reversal condition. One legend line under the box says whether the
decision framework is still the generic default: read the framework-selection
field in the brain's config and disclose reliance while it carries its loud
marker.

**Tight constraints, restated here because live output drifts from them:**

- **Every bullet cites a framework section or is labeled "(judgment)" - the
  tracking bullet included.** "Fix tracking first" cites `DF-LADDER` (a
  tracking gap caps the ladder); it is not exempt because it looks obvious.
- **One number per justification.** Any further figure stays in the data
  above the box, where it keeps its report link.
- **Regular dashes only** (" - "), never an em-dash or en-dash: in the
  headlines, the justifications, the Plan lines, **and the legend line**
  ("Our rules: your decision framework - the generic default, which you
  haven't customized.").

**Offer to record the plan (the plan ledger).** The box ends, directly under
the legend line, with one plain-text offer - not a numbered item: "Want me to
save this as your plan and track the tests? I'll show you exactly what I'd
record first.
If you want it narrower or staged, say so - this plan is a proposal." In Claude chat with no state backend, the plan-file line replaces it (`../../output-formatting.md`): no chat line says "track the tests". It is a write-gate offer (`../../config-resolution/plan-ledger.md`, Plan and
test ledger): nothing is written until the buyer sees the exact entries and
says yes. Each test entry carries its baseline (figure, link, window, basis)
and its threshold (the brain's moved-threshold default unless overridden, and
disclosed) - a test without both is not adjudicable and is not offered for the
ledger. The offer never displaces the next step: when an Unknown-Source
disclosure above the alert share appears, the next-step section still begins
with fixing tracking.

**When the buyer pushes back on scope, re-prescribe within the framework**
(`../../decision-framework.md`, `DF-GRAMMAR`, Buyer-revised scope). Narrower,
staged, or a holdout instead of a pause-and-watch: revise and re-prescribe
through the same grammar and the same write gate. Looser than the evidence
supports: say it is outside the framework and record it only as the buyer's
own call, never prescribe it.

**The ladder bounds the verb** (`DF-LADDER`). The scenarios are cut **depths**,
not verdicts: the action box prescribes a chosen scenario as a **pause-test
set** (`DF-TEST`) until a test judges it. The step-size cap stays a
**disclosed constraint** (`DF-STEP`), never a computed one; the scenarios are
unchanged by it.

Read `../budget-reallocation-grounded/references/handoff-in.md` (Handoff in from profit-leak-finder) when profit-leak-finder handed over cut candidates, in Claude chat, Cowork or a Code session.

Per `../../output-formatting.md`, with this structure:

```
Analysis: budget reallocation scenarios

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

Reallocated spend does not always reinvest at equivalent efficiency.

### Aggressive — cut the full ranked candidate list (N lines; no dollar gate)
 1. <channel> → ... → <leaf>
    Spend <Spend>, Revenue <Revenue>, Profit (loss) <Profit>  [<label>]
 2. ...
spend-freed: $<sum>  ·  revenue-at-risk: $<sum>  — the brain's calculation
  (code tool: spend-freed = Σ of the Spend values above; revenue-at-risk =
   Σ of the Revenue values above; under <model>, <start> to <end>.)
  revenue-at-risk is BIDIRECTIONAL (once per scenario set): for direct-response
  leaves a CEILING — the most you could lose, true loss lower (some convert
  through other touches); for upper-funnel / assist leaves it can UNDERstate the
  loss (a floor) since their conversions are credited elsewhere — for those,
  treat it as uncertain both ways and validate with a holdout before acting. Real
  figure needs a holdout / MMM the brain does not run. spend-freed is freed
  (redeployed), not saved.

### Moderate — cut the worst few (top-3 of the ranked list)
 1. <leaf> — Spend ..., Revenue ..., Profit (loss) ...  [<label>]
 ...
spend-freed: $<sum>  ·  revenue-at-risk: $<sum>  — the brain's calculation (counted the same way).

### Hold — cut nothing, observe one more period
No lines cut, no sums. Re-run next period to see whether the ranking shifted.

### Maturity
<settled → figures final | provisional → recent leaves still settling, both
 sums firm up over ~<conversion_settling_days> days; default disclosed>

### Re-run option
Credit: <the model in plain words>. I can re-run this sharing credit another
way (all to the first touch, all to the last touch, more nearer the sale, or
mostly split between first and last) to see how the ranking and sums shift.

### Constraint
Even under Aggressive, no single shift should exceed
<max_spend_shift_per_period> (the buyer's risk ceiling; disclose if default).
```

Labels, sums, and the settling caveat carry the default-reliance disclosure
per `../../output-formatting.md` while the governing field is still default.

## Closing

End with the user's choice surfaced, not a skill recommendation. Examples:

- *Pick a scenario or ask me to re-run it sharing credit another way. To
  reconcile against a platform's view first, paste the platform numbers and
  I'll hand off to `platform-vs-attributed-credit-check`.*
- *Next: run `winning-creative-amplifier` to find where the reallocated
  spend could land — its current performance, not a forecast.*

Never close with filler. Never close with the skill's own recommendation —
the skill lists trade-offs; the buyer chooses.

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer). The reconciliation
offer above, when this close makes it, is its one pointer.

## Example trigger phrases

- "Should I cut Meta?"
- "Where should I reallocate spend?"
- "What's the budget shift recommendation?"
- "Can I move money from Google to Meta?"
- "Show me the scenarios for cutting underperformers."
