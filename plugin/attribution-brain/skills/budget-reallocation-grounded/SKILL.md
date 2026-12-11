---
name: budget-reallocation-grounded
description: Whether and how to move budget - three cut depths across every money-losing line, each with the spend it frees and the revenue at stake, never a forecast of what the moved money would earn. Use it for "should I cut Meta," "where should I reallocate spend," "what's the budget shift recommendation," "can I move money from Google to Meta." Do not use for finding the money-losing lines themselves, which profit-leak-finder does.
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
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Answers a budget-shift question from **profit-leak-finder's Stage 1 rank-based candidate surfacing** (every
negative-`Profit (loss)` leaf, worst first, **no dollar gate**), cut at three depths — **Aggressive** (the full
list), **Moderate** (the worst few), **Hold** (cut nothing; observe one more period) — each with two code-computed
sums, **spend-freed** and **revenue-at-risk**, kept **separate**. **Source-side only:** never what freed budget would
PRODUCE elsewhere. It **refuses** to recommend on platform-CPL logic alone, and surfaces the warranty boundary
**before** any scenario.

## When to trigger

- Should-I-cut / should-I-shift / where-should-I-move budget questions, or a reallocation a `weekly-pacing-review`
  suggested.

Do NOT trigger:

- For "where are my leaks" (`profit-leak-finder`), "what's working" (`winning-creative-amplifier`) or platform
  reconciliation (`platform-vs-attributed-credit-check`).

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward view, its `look_forward_scope`.
- `get_dashboard_report` (one call) — Attribution's view of the window.
- The **code-execution tool** — the per-scenario sums (step 8). The model does no arithmetic.
- `get_project_context` if not visible.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`) still on its template placeholder means
the brain is unbound — stop and say so, never pass a placeholder to `get_dashboard_report`. Reads:

- `default_view_id`, `primary_attribution_model`, `primary_conversion_event` — standard tool params.
- `kill_loss_threshold` / `fix_loss_threshold` — action labels only (step 7), never candidacy or membership;
  `fix_loss_threshold` must be less negative.
- `conversion_settling_days` — step 9. `max_spend_shift_per_period` — the per-period ceiling, named regardless of
  scenario.
- `manual_rollup_channels` — **excluded** from the candidates, the scenarios, AND the sums (step 5).

Not `materiality_floor`. Any defaulted field is disclosed (`../../output-formatting.md`).

## Protocol

1. **Establish project context** (consult `../orientation/SKILL.md`).

2. Read `../budget-reallocation-grounded/references/platform-refusal.md` (2. Refusal check (platform-CPL)) when the question cites platform metrics without Attribution data, in Claude chat, Cowork or a Code session.

3. **Resolve event, model, window.** Per `../pick-conversion-event/SKILL.md` and `../pick-attribution-model/SKILL.md`.
   Default `last 30 days`, explicit `start`/`end`. Record `window_end` and the as-of date (step 9). One report, one
   model, one window, one revenue group, so step 8's sums are **same-basis**.

4. **Call `get_dashboard_report`** with resolved params.

5. **Surface the rank-based candidate list (inherit profit-leak Stage 1).** Terminal leaves only (`└─` depth;
   **never double-count a parent with its children**); every negative-`Profit (loss)` leaf, verbatim, worst first.
   **No dollar gate.** **Exclude every leaf under a channel in `manual_rollup_channels`** (it would double-count; the
   parent check does NOT catch it). If the list is empty, note no rollup is excluded.

6. **Cut depths → scenarios.** None is empty when negatives exist:
   - **Aggressive** — the **full** ranked candidate list.
   - **Moderate** — the **worst few** (top-3 most-negative; with fewer than 3 candidates, the whole list).
   - **Hold** — **no** leaves; flag the list to observe one more period.

7. **Annotate each cut leaf**: **recommend-cut** if `Profit (loss) ≤ kill_loss_threshold`, else **review**. Disclose
   still-default thresholds.

8. **Code-compute the two per-scenario sums** (Aggressive and Moderate; Hold has none). Via the **code-execution
   tool**, per the code-boundary convention (`../../output-formatting.md`: quoted here-doc, **bare numeric literals**
   into the code, the `$` attached only in the model-authored output):
   - **spend-freed** = Σ of the scenario leaves' Spend.
   - **revenue-at-risk** = Σ of the scenario leaves' attributed Revenue.
   **Show the per-leaf input values that feed each sum and the operation.** Label both **calculated by code (the
   buyer validates)**, distinct from the warranted reads.

9. **Maturity / basis-soundness.** If `as_of − window_end < conversion_settling_days`, both sums are **not final
   yet** (disclose default reliance). Name the model and window with the figures.

10. **Framing (the crux) — state with the sums**, once per scenario set, in the template's words:
    **revenue-at-risk is bidirectional, not an unconditional ceiling**
    (`../../no-math-discipline/attributed-credit-not-incrementality.md`, "attributed credit is not causal
    incrementality") — a ceiling for direct-response leaves, possibly a floor for upper-funnel / assist ones (validate
    those with a holdout before acting); never a point forecast ("you'll lose $X"). **spend-freed** is freed, not
    saved. **No single net-benefit number.**

11. Read `../budget-reallocation-grounded/references/destination-refusal.md` (11. Source-side only) when the customer asks what moving the freed budget would gain, in Claude chat, Cowork or a Code session, here or after the briefing's study runs these scenarios.

12. **Model + re-run; warranty; hand off.** Name the model and offer the alternate. Surface the warranty boundary
    (once per session) before any recommend-cut. End with the user's next-step choice, not the skill's.

13. **Read the plan box now, before writing.** Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing
    box) now; do not write the answer until it is read. The action box, the "Our rules" line and the plan-ledger offer
    come from it.

### Against the objective (`../../settings.md`, section 1b)

- **Fences first.** A never-touch line is never a candidate: it is named once
  as fenced ("left out: <line>, a line you said never to touch"), and the
  scenarios are built from the rest.
- **The cap and the ceiling in force.** Each scenario's spend-freed share is checked against the period in force's
  step cap (else the all-year step cap), named with whose it is.
- Read `../budget-reallocation-grounded/references/growth-destination.md` (Where freed spend could go (growth)) when the goal in force is growth, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).
- **An invitation to judge a line** ("budget allocation is a fair question") runs these scenarios for that line,
  never a hold.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`:

- **Per-leaf reads are verbatim.** **The two per-scenario sums are computed by the code-execution tool, not the
  model**, inputs and Σ shown. No forecast, no net-benefit number, no reinvestment efficiency, no parent
  double-count.
- **An all-zero / empty candidate list is a data question** (`../../zero-result-protocol.md`): diagnose event, window
  and view first; never narrate "no negative leaves to cut" as clean without flagging a possible data / scope
  artifact.

## Output format

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write this skill's output, its action box included.

**The ladder bounds the verb** (`DF-LADDER`). The scenarios are cut **depths**, not verdicts: the action box
prescribes a chosen scenario as a **pause-test set** (`DF-TEST`) until a test judges it. The step-size cap stays a
**disclosed constraint** (`DF-STEP`), never a computed one; the scenarios are unchanged by it.

Read `../budget-reallocation-grounded/references/handoff-in.md` (Handoff in from profit-leak-finder) when profit-leak-finder handed over cut candidates, in Claude chat, Cowork or a Code session.

Per `../../output-formatting.md`, with this structure:

```
Analysis: budget reallocation scenarios

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

Reallocated spend does not always reinvest at equivalent efficiency.

### Aggressive — cut the full ranked candidate list (N lines; no dollar gate)
 1. <channel> → ... → <leaf>
    Spend <Spend>, Revenue <Revenue>, Profit (loss) <Profit>  [<label>]
 2. ...
spend-freed: $<sum>  ·  revenue-at-risk: $<sum>  — calculated by code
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
spend-freed: $<sum>  ·  revenue-at-risk: $<sum>  — calculated by code (counted the same way).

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

The Constraint states the ceiling only: never compared with a sum of the cut lines (rule 1 of `../../always-on.md`).

## Closing

End with the user's choice surfaced, e.g. *Pick a scenario or ask me to re-run it sharing credit another way. To
reconcile against a platform's view first, paste the platform numbers and I'll hand off to
`platform-vs-attributed-credit-check`.* Never close with filler or with the skill's own recommendation — the skill
lists trade-offs; the buyer chooses.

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
- "Can I move money from Google to Meta?"
