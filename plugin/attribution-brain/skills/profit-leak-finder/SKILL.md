---
name: profit-leak-finder
description: Finds the money-losing campaigns, keywords and ad sets - every line with negative profit, worst first, the clearest zero-return leaks highlighted and recent lines still settling marked to watch. Use it for "where are my leaks," "what should I kill," "which campaigns are bleeding," "where am I losing money," "show me the worst performers." Do not use for a keyword-by-keyword search check, which keyword-leak-report runs.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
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

Finds the specific terminal ad units (keyword, ad set, or sub-campaign —
the deepest level the project's filter tree exposes for a branch) that are
losing money, in **two stages**:

- **Stage 1 — surfacing (no threshold gates the surface), on TWO signals.**
  Walk to terminal leaves and read each one's `Profit (loss)` and served
  `ROAS` directly from the dashboard.
  - **Signal 1 — negative profit.** Surface **every** negative-profit leaf,
    ranked most-negative first. Because surfacing is by **rank**, not by a
    dollar threshold, a clean run cannot produce false "no leaks" comfort —
    if negative leaves exist, they show. The clearest leaks (material spend,
    zero/near-zero return) are highlighted as a subset.
  - **Signal 2 — below ROAS target (profitable but underperforming).**
    Surface every leaf whose **server-served** ROAS is **below its resolved
    target** (`per_channel_targets` override else `blanket_roas`) —
    **even when the leaf is profitable**. This closes the coverage gap the
    negative-profit signal alone leaves open: a leaf can clear \$0 profit yet
    still miss the target. The comparison is served-ROAS-vs-config (two known
    values); the skill **never recomputes** ROAS. These
    leaves are labeled **review (below ROAS target)** — never recommend-cut
    (a profitable line is not a cut candidate).
- **Stage 2 — judgment, per surfaced leaf.** Apply maturity (a recent,
  still-settling window may have unlanded returns → **watch**, not a cut),
  an action **label** (recommend-cut vs review — the label never gates
  surfacing), the attribution-model disclosure, and the warranty
  boundary before any recommend-cut.

`Profit (loss)` is a column the Attribution dashboard returns pre-computed
at every node. Reading and ranking it is **no-math-safe** (
reading and sorting returned values is permitted; the skill computes
nothing). This redesign keeps that column rather than discarding it — it
fixes the old design, where absolute-dollar Kill/Fix gates 5–10× too large
for a small-leaf account hid real leaks behind a false "Hold."

## When to trigger

- The user asks where money is being lost, what should be cut, where
  there are leaks, which campaigns are losing money, or for a list of
  the worst-performing units.
- A weekly review (run by `weekly-pacing-review`) surfaces aggregate
  drag and the user wants to drill into specifics.

Do NOT trigger:

- For aggregate / channel-level questions ("is Meta doing OK?"). This
  skill walks terminal leaves; channel summaries belong elsewhere.
- For "what should I scale" questions — that's `winning-creative-amplifier`.
- For period-over-period pacing questions — that's `weekly-pacing-review`.

## Required tools

- `list_project_views` - to read the bound view's attribution type and, on a
  forward view, its `look_forward_scope` (scope reading, above).
- `get_dashboard_report` (one call) — the workhorse. Returns a markdown
  table with `Profit (loss)` at every node.
- May consult `get_project_context` if project context isn't already
  visible in this conversation (bias toward the redundant call per
  `../orientation/SKILL.md`).

The skill only reads and ranks returned values, which is no-math-safe without
computing anything. The one use of the **code-execution tool** is the Plan
line's re-check date (a date plus the configured duration,
`DF-GRAMMAR`); a magnitude gap routes through it only on request.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field
(`default_view_id`, `primary_attribution_model`, `primary_conversion_event`)
still on its template placeholder means the brain is unbound — the skill stops
and says so rather than passing a placeholder to `get_dashboard_report`. Reads:

- `default_view_id` — passed as `view_id` to `get_dashboard_report`.
- `primary_attribution_model` — passed as `attribution_model`.
- `primary_conversion_event` — passed as `conversion_event_name`.
- `materiality_floor` — a **low materiality floor** for the Stage 1
  zero-return **highlight** only: a leaf must spend at least this to be
  flagged "material spend, zero return." It does **NOT** gate which leaves
  surface — every negative leaf surfaces by rank regardless. Disclose
  reliance if still the default.
- `kill_loss_threshold` — an **action-label** threshold: a surfaced leak
  with `Profit (loss)` at or below this is labeled **recommend-cut**. It
  **labels, it does not gate** — the leaf surfaces either way. On a
  small-leaf account the default may label nothing (the leaks still
  surface); disclose reliance if still the default.
- `fix_loss_threshold` — an action-label boundary: a surfaced leak between
  this and `kill_loss_threshold` is labeled **review** rather than
  recommend-cut. Also labels, does not gate. Must be less negative than
  `kill_loss_threshold`; the skill errors if not.
- `per_channel_targets` (`blanket_roas` + a per-channel `overrides` map) —
  the ROAS target for the **second Stage-1 surfacing signal** (step 8b). A
  leaf's **resolved target** is its channel's `overrides` entry if present,
  else `blanket_roas`. The skill **compares** the server-served ROAS against
  that target (a comparison of two known values, no-math-safe) and **never
  recomputes** ROAS. Disclose reliance if `blanket_roas`
  still carries its Generic DTC default marker.
- `conversion_settling_days` — the forward conversion-settling assumption
  (reused from `weekly-pacing-review`): how long after the window closes a
  leaf's attributed return keeps firming up. Used by the Stage 2 maturity
  check. Disclose reliance if still the default.
- `manual_rollup_channels` — declared spend-re-slicing aggregation channels. Leaves under these are **excluded** from the candidate list and
  the zero-return highlight (`../../no-math-discipline.md`). If empty, the skill
  notes it is not excluding any rollup.

Per the loud-defaults rule, any threshold still carrying its "Generic DTC
default" loud marker is disclosed in the output ("flagged per the default
−\$500 action threshold, which you haven't customized"). The
default-reliance rule is canonical in `../../output-formatting.md`.

## Protocol

### Stage 1 — candidate surfacing (no dollar threshold gates the surface)

1. **Establish project context.** Consult `../orientation/SKILL.md`'s
   protocol — reuse `get_project_context`'s result if already visible in
   this conversation, otherwise call it again (bias toward the redundant
   call). Pull project name, default view, and the available channels.

2. **Resolve the conversion event.** Consult `../pick-conversion-event/SKILL.md`
   — for any leak question this collapses to `primary_conversion_event`
   (new-vs-returning is `new-vs-returning-split`'s).

3. **Resolve the model.** Consult `../pick-attribution-model/SKILL.md`. If the
   user named a model, use it; otherwise use `primary_attribution_model`.

4. **Resolve the date window.** Default: `last 30 days` (matches the
   default `lookback_window`). Pass explicit `start`/`end`, never a saved
   preset (the connected view's saved range may be stale). Record
   `window_end` and the as-of date for the Stage 2 maturity check.

5. **Call `get_dashboard_report`** with the resolved view, event, model,
   start, and end.

6. **Walk the response to find terminal leaves.**

   Read `../profit-leak-finder/references/leaf-detection.md` (Dependency: leaf detection) when a row's leaf status is unclear from its indent glyphs, asked in Claude chat, Cowork or a Code session, or in the briefing's study (a scheduled run's prompt too).

   Detection rule:
   - The header `**Total**` row is skipped.
   - For every data row, find the next non-blank row beneath it. If that
     row's indent depth (count of `└─` glyphs) is **greater** than this
     row's, this row is a **parent** and is skipped. If equal or less (or
     this is the last row), this row is a **terminal leaf** and is kept.
   - Rows are terminal even with no `└─` glyph (top-level channels with no
     children in this report).

7. **Keep negative-profit leaves and RANK them — no dollar gate.** Keep
   every terminal leaf whose `Profit (loss)` is negative (parses as `-$…`),
   read verbatim. **Sort most-negative first** by the returned
   `Profit (loss)` value (sorting returned values is no-math-safe). This
   ranked list is the surface: there is **no** spend or loss threshold
   deciding whether a leaf appears, so a leak cannot be hidden by a
   mis-scaled threshold. If a leaf's `Profit (loss)` is a dash (`—`, zero
   conversions and zero revenue), it carries no negative value to rank —
   note it separately rather than ranking it.

8. **Highlight the clearest leaks (the zero-return subset).** Within the
   ranked list, highlight leaves with **material spend and zero/near-zero
   return**: `Spend ≥ materiality_floor` **and** (`Conversions = 0` or
   `Revenue` is zero/near-zero) — all direct reads, no computation. This is
   the "spending into nothing" signal. The materiality floor gates only
   this highlight, never the surface (step 7).

8b. **Second surfacing signal — below ROAS target (profitable but under).**
    For every terminal leaf, read its **server-served** `ROAS` verbatim and
    resolve its target: the `per_channel_targets.overrides` entry for the
    leaf's channel if present, else `blanket_roas`. Surface every leaf
    whose **served ROAS is below its resolved target** — **including
    profitable leaves** the negative-profit signal (step 7) misses. This is a
    **comparison of two known values** (served ROAS vs config target),
    no-math-safe; the skill **never recomputes** ROAS, and
    surfaces the comparison **qualitatively** (above / at / below target) by
    default — routing a magnitude gap through the code-execution tool
    only on request. Rank this second list by served ROAS
    ascending (worst-vs-target first; sorting a read value is no-math-safe).
    Label each **review (below ROAS target)** — never recommend-cut (a
    profitable leaf is not a cut candidate; a leaf that is *both* negative
    and below target appears in Signal 1 with its action label). Disclose
    default-reliance on `blanket_roas` if it still carries its marker.

9. **Exclude declared manual rollups.** Drop every leaf under a channel in
   `manual_rollup_channels` (config) from the candidate list (step 7) and the
   highlight (step 8): a rollup re-slices spend already counted under a real
   channel, so ranking it alongside that channel double-counts. The
   no-parent-double-count check (step 12) does **NOT** catch this — the rollup
   and the real channel are both **top-level terminal leaves**
   (`../../no-math-discipline/manual-rollups.md`, "manual rollups double-count"). If
   `manual_rollup_channels` is empty, **note** that no rollup is being
   excluded (so undeclared overlap is visible, not silent).

### Stage 2 — verdict / judgment pass, per surfaced leaf

10. **Maturity (reuse `conversion_settling_days`).** Let
    `age = as_of − window_end`. If the window is still settling
    (`age < conversion_settling_days`), a leaf's low or zero return may
    simply not have **landed yet**, so its verdict is
    **"watch — return may still be landing,"** NOT a recommend-cut.
    Disclose the default-settling reliance, as `weekly-pacing-review` does
    ("the default 7-day settling horizon, which you haven't customized").
    If the window is **settled** (`age ≥ conversion_settling_days`), the
    negative profit is a **real leak** and the action label (step 11)
    stands. If `conversion_settling_days` is unavailable, be conservative
    and treat the window as still settling.

10b. **The tracking hold, by rule, before any label (`../../small-n-verdict-suppression.md`).** A surfaced leaf
    the ladder holds for tracking, the verdict minimum here being the floor (`materiality_floor`), gets
    no action label, and stays listed under **Held for tracking**, the heading the ladder names.

11. **Action label (labels, never gates).** For each surfaced leaf, apply
    the thresholds to **label** it — this affects only the label, never
    whether it was surfaced (step 7 already surfaced it):
    - **recommend-cut** — `Profit (loss) ≤ kill_loss_threshold`.
    - **review** — `kill_loss_threshold < Profit (loss) < \$0`.
    A settled recommend-cut is a cut **candidate** on the experiment step
    (`../../decision-framework.md`, `DF-LADDER`): its prescription is a
    **pause-test** until a test judges it, never a cut on attributed
    credit alone. A provisional leaf is **watch** (step 10) regardless of its
    would-be label. Disclose
    reliance on still-default thresholds.

12. **NEVER double-count parents.** If a parent shows `-\$11,000` and its
    three children sum to it, report the children, not the parent. Step 6's
    leaf detection enforces this; this is the invariant the skill commits
    to. The skill does not subtract a parent's value from its children.

13. **Coverage (state plainly).** This scan surfaces leaks on **two
    signals**: negative attributed profit (Signal 1) **and** below-ROAS-target
    underperformance (Signal 2, step 8b). **Target-relative underperformance**
    — a leaf that is profitable but below its ROAS target — **is caught**
    by Signal 2. Still be
    honest about the two remaining boundaries: (a) the target itself is the
    buyer's `per_channel_targets` opinion (disclose default-reliance on
    `blanket_roas` when unmarked); (b) ROAS is a served ratio compared against
    config — the skill never recomputes it and never derives
    a magnitude gap unless asked (then via the code tool).

    **Attribution-vs-incrementality ambiguity (once per cut-recommendation
    set, NOT per leaf)** — `../../no-math-discipline/attributed-credit-not-incrementality.md`, "attributed credit is
    not causal incrementality": a **high-spend, low-attributed-revenue** leaf
    at the top of the ranking may be **genuine waste** OR an **upper-funnel /
    assist** channel whose conversions are credited to **other touches** —
    attributed `Profit (loss)` cannot tell them apart. Treat any suspected
    upper-funnel recommend-cut with **extra caution**; distinguishing genuine
    waste from under-attribution needs an **incrementality test or a
    media-mix model the brain does not run**.

14. **Model + re-run; warranty.** Name the attribution
    model used and offer to re-run under another. Surface the warranty
    boundary **before** any recommend-cut.

    Read `../profit-leak-finder/references/model-stability.md` (Future, not built) when the customer asks for the leak set under several models at once, in Claude chat, Cowork or a Code session.

### Against the objective (`../../settings.md`, section 1b)

- **The rank stays worst-first, under every goal** (a clean run cannot hide a
  leak), and the audit line says so: "ranked by: loss, worst first (<goal>)".
  Under **growth**, a leaf whose served orders rose against the prior period
  carries "growing at a loss" beside its label; the order does not move.
- **The pair's target.** The second surfacing signal (served ROAS below the
  resolved target) uses the line's own target (a range's low end), else the
  period in force's paid floor, else the paid return target.
- **Fences.** A never-touch line is listed once, as fenced, with no action
  label; a purpose-tagged line is judged on its own measure (unchanged), read on its stored setup.
- **An invitation to judge a leaf** gets `budget-reallocation-grounded`'s
  scenarios for it, never a hold.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md` (recalibrated): the ban is on
model-invented numbers; reading and ranking returned values is permitted.

- The skill reads `Profit (loss)`, `Spend`, `Revenue`, `Conversions`
  verbatim and **ranks/sorts** them. It computes nothing — no totals, no
  loss recomputation, no ratios.
- Bucketing/labelling is a **comparison** of a returned value against a
  config threshold, not arithmetic.
- The skill does NOT subtract a parent's value from its children to isolate
  a "marginal" leak. Terminal leaves are reported as the tool returns them.
- A dash (`—`) `Profit (loss)` carries no value; it is noted, never
  treated as a leak or filled with a number.
- **An all-zero / all-`—` scan is a data question** (`../../zero-result-protocol.md`): diagnose the read (event, window, view) before concluding;
  a true "no negative leaves" is possible, but never narrate "no leaks, you're
  clean" without flagging it could be a data / scope artifact.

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

**The ladder bounds the verb** (`DF-LADDER`). A `[recommend-cut]` leaf is a cut
**candidate** on the experiment step: prescribe a **pause-test** (`DF-TEST`),
never a cut, until a test judges it or the zero drill-down completes
(basis, reassignment, immaturity, tracking). An attributed zero above the
floor is a pause-test. The labels stay; they map onto rungs.

**Handoff to reallocation** (same brain, same basis). Offer to hand the cut
candidates to `budget-reallocation-grounded` to size the pause-test set,
passing **leaf names only**, never figures: reallocation re-reads them with its
own `get_dashboard_report` call and discloses the step-size cap (`DF-STEP`).

Per `../../output-formatting.md`, with this structure:

```
Analysis: profit-leak scan

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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

Action labels and the settling caveat carry the default-reliance
disclosure per `../../output-formatting.md` only while the relevant field
still carries its Generic DTC default marker.

## Closing

End with one specific next step keyed to what the scan surfaced. Examples:

- *Next: confirm the top zero-return leaves against the platform UI, then run
  the pause-test in the Plan line; or hand the cut candidates to
  `budget-reallocation-grounded` to size the pause-test set.*
- *Next: re-run this under `first_touch` to see whether the ranking holds.*
- *Next: re-run once the window settles past the look-forward horizon for a
  non-provisional verdict on the watch leaves.*

Never close with filler ("let me know if…").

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
- "Find me the leaks."
- "Which campaigns are bleeding?"
