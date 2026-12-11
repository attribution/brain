## Staging — which skills compute today

This change is to the **principle**. Skill adoption is **staged**: changing the
rule does NOT mean every skill now computes. Each skill keeps its current
no-math-safe behavior until it is individually updated to use the code tool.

| Skill | Computes via code tool? |
|---|---|
| weekly-pacing-review | **adopted (pilot)** — computes the week-over-week delta (absolute + percent) via the code tool, inputs shown, labeled the brain's calculation; three-state maturity label via `conversion_settling_days` (incomplete → withhold; complete-but-settling → show it provisional; settled → show it clean) |
| profit-leak-finder | **adopted (compares served ROAS vs config; optional code-computed magnitude gap on request)** — reads served ROAS and compares it against `per_channel_targets` (override else `blanket_roas`) as its second Stage-1 surfacing signal (below-target-but-profitable leaves surface, labeled *review (below ROAS target)*); the comparison is two known values, ROAS never recomputed; a magnitude gap routes through the code tool only on request |
| winning-creative-amplifier | **adopted (compares served ROAS vs config; optional code-computed magnitude gap on request)** — reads served ROAS and compares it against `per_channel_targets` (override else `blanket_roas`) as a filter-and-label over its profit-best-first rank (surfaces paid winners above target, labeled above/at target); the comparison is two known values, ROAS never recomputed; a magnitude gap routes through the code tool only on request |
| platform-vs-attributed-credit-check | not yet |
| budget-reallocation-grounded | **adopted (computes)** — code-computes per-scenario `spend-freed` (Σ Spend) and `revenue-at-risk` (Σ Revenue) via the code tool, inputs shown, labeled the brain's calculation; revenue-at-risk framed as a ceiling (not a forecast), the two sums kept separate (no net-benefit number), source-side only (refuses the destination forecast), provisional when the scenario has still-settling recent leaves. (profit-leak-finder still ranks, does not sum.) |
| ai-referral-tracker | not yet |
| orientation | **adopted (computes)** — the Unknown-Source share of the primary conversion event in the data-health check (A4), computed by the code tool from the served per-source Conversions and the Total, inputs and method shown |
| weekly-pacing-review, the morning check | **adopted (computes)** — the untraced share (the Unknown Source row's revenue over the Total row's), each week, computed by the code tool |
| keyword-leak-report | **adopted (computes)** — the window's dates and its two halves, the step-cap share, and any share or sum it shows, computed by the code tool with inputs shown, labeled the brain's calculation |

**The prescriptive layer:** the four plan-bearing skills
(profit-leak-finder, budget-reallocation-grounded, cohort-payback-review,
break-even-payback-by-channel) also compute each Plan line's **re-check date**
(a date already in the output plus the configured duration) via the code tool,
labeled the brain's calculation (`../../decision-framework.md`, `DF-GRAMMAR`). Dates only:
no new metric arithmetic.

Do not read this doc as "every skill computes." The first adoption is the
weekly-pacing-review week-over-week delta pilot.
