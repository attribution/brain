---
name: profit-leak-finder
description: Finds the money-losing campaigns, keywords and ad sets - every line with negative profit, worst first, the clearest zero-return leaks highlighted and recent lines still settling marked to watch. Use it for "where are my leaks," "what should I kill," "which campaigns are bleeding," "where am I losing money," "show me the worst performers." Do not use for a keyword-by-keyword search check, which keyword-leak-report runs.
metadata:
  brain: "dtc-ecommerce"
  version: "2.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Profit Leak Finder

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view note:** on a look-forward view, the forward rules are the
> no-semantics rule's (`../../always-on.md`).
> A zero-return leaf on a forward view is never a time-window cap - see
> `../../look-forward-attribution.md` and its forward-view-zero drill-down before
> explaining it.
>
> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

Finds the terminal ad units (keyword, ad set or sub-campaign - the deepest level the filter tree exposes) that lose
money, in **two stages**. **Stage 1 — surfacing (no threshold gates the surface), on TWO signals:** **Signal 1 —
negative profit** (every negative leaf, ranked worst-first, the clearest zero-return leaks highlighted) and **Signal 2
— below ROAS target (profitable but underperforming)** (served ROAS below the resolved target, labeled **review (below
ROAS target)**). **Stage 2 — judgment, per surfaced leaf:** maturity, an action **label** that never gates surfacing,
the model disclosure, and the warranty boundary before any recommend-cut.

## When to trigger

- Where money is lost, what to cut, where the leaks are, the worst-performing units; or drilling into drag a
  `weekly-pacing-review` showed.

Do NOT trigger:

- For channel-level summaries, "what should I scale" (`winning-creative-amplifier`) or period-over-period pacing
  (`weekly-pacing-review`).

## Required tools

- `list_project_views` - the bound view's attribution type and, on a forward view, its `look_forward_scope`.
- `get_dashboard_report` (one call) — a markdown table with `Profit (loss)` at every node.
- `get_project_context` if not already visible (`../orientation/SKILL.md`).

The skill reads and ranks returned values only. The **code-execution tool**'s one use is the Plan line's re-check
date (a date plus the configured duration, `DF-GRAMMAR`); a magnitude gap goes through it only on request.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`) still on its template placeholder means
the brain is unbound — stop and say so, never pass a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id` to `get_dashboard_report`.
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `materiality_floor` — gates only the Stage 1 zero-return **highlight** (spend at least this); never which leaves
  surface.
- `kill_loss_threshold` — `Profit (loss)` at or below it labels **recommend-cut**. Labels, does not gate.
- `fix_loss_threshold` — between this and `kill_loss_threshold` labels **review**. Labels, does not gate. Must be
  less negative than `kill_loss_threshold`; the skill errors if not.
- `per_channel_targets` — Signal 2's target: the channel's `overrides` entry, else `blanket_roas`.
- `conversion_settling_days` — the Stage 2 maturity horizon.
- `manual_rollup_channels` — leaves under these are **excluded** from the candidates and the highlight
  (`../../no-math-discipline.md`). If empty, note that no rollup is excluded.

Any field still carrying its "Generic DTC default" marker is disclosed in the output ("flagged per the default
−\$500 action threshold, which you haven't customized"); the rule is canonical in `../../output-formatting.md`.

## Protocol

### Stage 1 — candidate surfacing (no dollar threshold gates the surface)

1. **Establish project context.** Per `../orientation/SKILL.md`: reuse a visible `get_project_context`, else call it.

2. **Resolve the conversion event.** Per `../pick-conversion-event/SKILL.md`: `primary_conversion_event`.

3. **Resolve the model.** Per `../pick-attribution-model/SKILL.md`: the named model, else `primary_attribution_model`.

4. **Resolve the date window.** Default `last 30 days`. Pass explicit `start`/`end`, never a saved preset. Record
   `window_end` and the as-of date for step 10.

5. **Call `get_dashboard_report`** with the resolved view, event, model, start, and end.

6. **Walk the response to find terminal leaves.**

   Read `../profit-leak-finder/references/leaf-detection.md` (Dependency: leaf detection) when a row's leaf status is unclear from its indent glyphs, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).

   Skip the `**Total**` row. A row whose next non-blank row has a **greater** indent depth (count of `└─` glyphs) is a
   parent, skipped; otherwise (or the last row, or no glyph and no children) it is a **terminal leaf**.

7. **Keep negative-profit leaves and RANK them — no dollar gate.** Keep every terminal leaf whose `Profit (loss)` is
   negative (`-$…`), read verbatim, sorted most-negative first. No spend or loss threshold decides whether a leaf
   appears. A dash (`—`) `Profit (loss)` has no value to rank: note it separately.

8. **Highlight the clearest leaks (the zero-return subset).** Within the ranked list, highlight `Spend ≥
   materiality_floor` **and** (`Conversions = 0` or `Revenue` zero/near-zero) — direct reads only. The floor gates
   only this highlight.

8b. **Second surfacing signal — below ROAS target (profitable but under).** Read each leaf's served `ROAS` verbatim
    against its resolved target; surface every leaf below target, profitable ones included, ranked by served ROAS
    ascending. Qualitative (above / at / below); a magnitude gap only on request, through the code-execution tool.
    Label **review (below ROAS target)**, never recommend-cut; a leaf both negative and below target stays in Signal 1
    with its action label.

9. **Exclude declared manual rollups.** Drop every leaf under a `manual_rollup_channels` channel from steps 7 and 8:
   a rollup re-slices spend already counted under a real channel, and step 12 does **NOT** catch it, since both are
   top-level terminal leaves (`../../no-math-discipline/manual-rollups.md`, "manual rollups double-count"). If the
   list is empty, **note** that no rollup is excluded. **Always** run the summary-channel test on the read's top-level rows, declared rollups
   or none (`../orientation/SKILL.md`, Flag suspected summary channels): flag each suspect and keep it in every count, ranking and list (never excluded, never "left out below").

### Stage 2 — verdict / judgment pass, per surfaced leaf

10. **Maturity (reuse `conversion_settling_days`).** `age = as_of − window_end`. If `age < conversion_settling_days`
    (or the field is unavailable), the return may not have landed: the verdict is **"watch — return may still be
    landing,"** NOT a recommend-cut, with the default-settling disclosure ("the default 7-day settling horizon, which
    you haven't customized"). If settled, the loss is a **real leak** and the step 11 label stands.

10b. **The tracking hold, by rule, before any label (`../../small-n-verdict-suppression.md`).** A surfaced leaf
    the ladder holds for tracking, the verdict minimum here being the floor (`materiality_floor`), gets
    no action label, and stays listed under **Held for tracking**, the heading the ladder names.

11. **Action label (labels, never gates).**
    - **recommend-cut** — `Profit (loss) ≤ kill_loss_threshold`.
    - **review** — `kill_loss_threshold < Profit (loss) < \$0`.
    A settled recommend-cut is a cut **candidate** on the experiment step (`../../decision-framework.md`,
    `DF-LADDER`): a **pause-test** until a test judges it. A provisional leaf is **watch** whatever its label.
    Disclose still-default thresholds.

12. **NEVER double-count parents.** Report the children, never the parent they sum to (step 6 enforces this). The
    skill does not subtract a parent's value from its children.

13. **Coverage (state plainly)**, as the template's Coverage block: two signals; the target is the buyer's opinion
    (disclose default reliance); ROAS is served, never recomputed.

    **Attribution-vs-incrementality ambiguity (once per cut-recommendation set, NOT per leaf)** —
    `../../no-math-discipline/attributed-credit-not-incrementality.md`, "attributed credit is not causal
    incrementality": state it once, in the template's words; treat suspected upper-funnel recommend-cuts with **extra
    caution**.

14. **Model + re-run; warranty.** Name the model and offer a re-run under another. Surface the warranty boundary
    **before** any recommend-cut.

    Read `../profit-leak-finder/references/model-stability.md` (Future, not built) when the customer asks for the leak set under several models at once, in Claude chat, Cowork or a Code session.

15. **Read the plan box now, before writing.** Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing
    box) now; do not write the answer until it is read. The action box, the "Our rules" line and the plan-ledger offer
    come from it.

### Against the objective (`../../settings.md`, section 1b)

- **The rank stays worst-first, under every goal**, and the audit line says so: "ranked by: loss, worst first
  (<goal>)". Under **growth**, a leaf whose served orders rose against the prior period carries "growing at a loss"
  beside its label; the order does not move.
- **The pair's target.** Signal 2 uses the line's own target (a range's low end), else the period in force's paid
  floor, else the paid return target.
- **Fences.** A never-touch line is listed once, as fenced, with no action label; a purpose-tagged line is judged on
  its own measure (unchanged), read on its stored setup.
- **An invitation to judge a leaf** gets `budget-reallocation-grounded`'s scenarios for it, never a hold.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: read `Profit (loss)`, `Spend`, `Revenue`, `Conversions` verbatim, sort and compare
them against config; no totals, no recomputation, no ratios, no parent-minus-children. A dash (`—`) is noted, never
filled.

- **An all-zero / all-`—` scan is a data question** (`../../zero-result-protocol.md`): diagnose event, window and
  view first; never narrate "no leaks, you're clean" without flagging it could be a data / scope artifact.

## Output format

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write this skill's output, its action box included.

**The ladder bounds the verb** (`DF-LADDER`). A `[recommend-cut]` leaf is a cut candidate: prescribe a
**pause-test** (`DF-TEST`), never a cut, until a test judges it or the zero drill-down completes (basis,
reassignment, immaturity, tracking). An attributed zero above the floor is a pause-test. The labels stay; they map
onto rungs.

**Handoff to reallocation** (same brain, same basis). Offer to hand the cut candidates to
`budget-reallocation-grounded` to size the pause-test set, passing **leaf names only**, never figures: reallocation
re-reads them with its own `get_dashboard_report` call and discloses the step-size cap (`DF-STEP`).

Per `../../output-formatting.md`, with this structure:

```
Analysis: profit-leak scan

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

[Open this read in Attribution](<URL — passed through verbatim>)
Audit: get_dashboard_report · "<view name>" (<view id>) · <direction> · <window, backward lenses only> · <model> · <conversion event> · <start> to <end> · why: <lens and period reason>

Credit: <the model in plain words, e.g. shared across the ads and visits that
led to each sale>. I can re-run this sharing credit another way (all to the
first touch, all to the last touch, more nearer the sale, or mostly split
between first and last) to see if the ranking shifts.

### Money-losing lines — ranked worst-first (N lines; no dollar gate)
1. <channel> → … → <leaf>
   Spend <Spend>, Revenue <Revenue>, Profit (loss) <Profit (loss)>  [<label / verdict>]
2. …
(every negative leaf surfaces by rank; the label/verdict never gates the surface)

### Clearest leaks — material spend, zero return (highlighted subset)
- <leaf> — Spend <Spend>, Revenue <Revenue>, Profit (loss) <Profit (loss)>
(Spend ≥ the <materiality_floor> and zero/near-zero
 return; disclose if still the default)

### Below ROAS target — profitable but under target (the second check; label review)
Served ROAS below the resolved target (per_channel_targets override else
blanket_roas; disclose if still the default). Ranked worst-vs-target first;
comparison only, ROAS never recomputed.
- <leaf> — Spend <Spend>, Revenue <Revenue>, served ROAS <ROAS> vs target
  <target> (below)  [review (below ROAS target)]

### Maturity
<settled → real leaks | provisional → leaves downgraded to "watch — return
 may still be landing," with the default settling-horizon disclosure>

### Coverage (two signals)
Leaks surface on TWO signals: negative attributed profit AND below-ROAS-target
underperformance (profitable-but-below-target is now caught by the second check). The
target is your per-channel targets (disclose reliance on the default return
target while it is still marked; never name the config field); ROAS is a served ratio compared against config,
never recomputed by the brain.
⚠ Attribution vs incrementality (once, not per line): a high-spend,
low-attributed-revenue line may be genuine waste OR an upper-funnel / assist
channel whose conversions are credited to other touches — attributed
Profit (loss) can't tell them apart. Treat suspected upper-funnel cuts with
extra caution; distinguishing needs an incrementality test / media-mix model
the brain does not run.

Next: <one specific next step>.
```

## Closing

End with one specific next step keyed to what the scan surfaced, e.g. *Next: confirm the top zero-return leaves
against the platform UI, then run the pause-test in the Plan line; or hand the cut candidates to
`budget-reallocation-grounded` to size the pause-test set.* Never close with filler ("let me know if…").

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "Where am I losing money?"
- "Show me the worst-performing keywords."
- "What should I kill?"
