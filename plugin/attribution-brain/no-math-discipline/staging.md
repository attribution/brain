## Staging — which skills compute today

Each skill keeps its no-math-safe behavior until individually adopted.

| Skill | Computes via code tool? |
|---|---|
| weekly-pacing-review | **adopted (pilot)** — the week-over-week delta (absolute + percent), inputs shown, "calculated by code"; three-state maturity label via `conversion_settling_days` (incomplete → withhold; complete-but-settling → provisional; settled → clean) |
| profit-leak-finder | **adopted (compares served ROAS vs config; optional code-computed magnitude gap on request)** — served ROAS vs `per_channel_targets` (override else `blanket_roas`) as its second Stage-1 surfacing signal, labeled *review (below ROAS target)*; ROAS never recomputed |
| winning-creative-amplifier | **adopted (compares served ROAS vs config; optional code-computed magnitude gap on request)** — served ROAS vs `per_channel_targets` (override else `blanket_roas`) as a filter-and-label over its profit-best-first rank, labeled above/at target; ROAS never recomputed |
| platform-vs-attributed-credit-check | not yet |
| budget-reallocation-grounded | **adopted (computes)** — per-scenario `spend-freed` (Σ Spend) and `revenue-at-risk` (Σ Revenue), inputs shown, "calculated by code"; revenue-at-risk a ceiling, the two sums separate (no net-benefit number), source-side only (refuses the destination forecast), provisional with still-settling leaves |
| ai-referral-tracker | not yet |
| orientation | **adopted (computes)** — the Unknown-Source share of the primary conversion event (A4), from served per-source Conversions and the Total |
| weekly-pacing-review, the morning check | **adopted (computes)** — the untraced share (Unknown Source revenue over Total), each week |
| keyword-leak-report | **adopted (computes)** — the window's dates and two halves, the step-cap share, any share or sum shown |

**The prescriptive layer:** profit-leak-finder, budget-reallocation-grounded,
cohort-payback-review and break-even-payback-by-channel compute each Plan line's
**re-check date** (a date in the output plus the configured duration) via the
code tool, "calculated by code" (`../../decision-framework.md`, `DF-GRAMMAR`).
Dates only.
