Analysis: profit-leak scan

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_report · "Default view" · linear · Order Paid · 2024-07-01 to 2024-07-07 · why: the primary event over a settled week

I shared credit across every ad and visit before each sale. I can re-run
this giving all credit to the first touch, all to the last touch, more to
touches nearer the sale, or most to the first and last touch, to see if the
ranking shifts.

### Money-losing lines — ranked worst-first (15 lines; no dollar gate)
Surfacing is by rank, not by a dollar threshold, so no leak can be hidden.

 1. Google → Search - Brand → Watch → watches *(filter)*
    Spend $3,462.63, Revenue $511.67, Profit (loss) -$2,950.96  [recommend-cut]
 2. Google → Search - Brand → Watch → watch *(filter)*
    Spend $3,420.17, Revenue $600.00, Profit (loss) -$2,820.17  [recommend-cut]
 3. Google → Search - Brand → Watch → automatic *(filter)*
    Spend $3,645.89, Revenue $833.33, Profit (loss) -$2,812.56  [recommend-cut]
 4. Google → Search - Brand → Watch → quartz *(filter)*
    Spend $3,488.84, Revenue $808.33, Profit (loss) -$2,680.51  [recommend-cut]
 5. Sales Calls → Sales Rep A *(filter)*
    Spend $986.33, Revenue $0.00, Profit (loss) -$986.33  [recommend-cut]
 6. Sales Calls → Sales Rep B *(filter)*
    Spend $981.42, Revenue $0.00, Profit (loss) -$981.42  [recommend-cut]
 7. Sales Calls → Sales Rep C *(filter)*
    Spend $951.46, Revenue $0.00, Profit (loss) -$951.46  [recommend-cut]
 8. X → Mens watch *(filter)*
    Spend $1,165.44, Revenue $233.33, Profit (loss) -$932.11  [recommend-cut]
 9. Facebook → Mens watch → mens minimalistic watch *(filter)*
    Spend $1,708.39, Revenue $816.67, Profit (loss) -$891.72  [recommend-cut]
10. Facebook → Watch → watch eu *(filter)*
    Spend $1,691.47, Revenue $825.00, Profit (loss) -$866.47  [recommend-cut]
11. X → Watch *(filter)*
    Spend $1,193.83, Revenue $391.67, Profit (loss) -$802.16  [recommend-cut]
12. X → Womans watch *(filter)*
    Spend $1,165.86, Revenue $375.00, Profit (loss) -$790.86  [recommend-cut]
13. Google → Display - Remarketing → Retargeting → 14 days *(filter)*
    Spend $1,207.84, Revenue $433.33, Profit (loss) -$774.51  [recommend-cut]
14. Google → Display - Remarketing → Retargeting → 7 days *(filter)*
    Spend $1,179.73, Revenue $593.33, Profit (loss) -$586.40  [recommend-cut]
15. Conference → Sales Kickoff *(filter)*
    Spend $188.80, Revenue $100.00, Profit (loss) -$88.80  [review]

Labels: [recommend-cut] = Profit (loss) ≤ the default -$500 action threshold
(which you haven't customized); [review] otherwise (the default -$100 fix
boundary, likewise). Labels do NOT gate surfacing — every money-losing line above
is shown regardless of label. The -$500 / -$100 defaults are at generic scale;
tune to your account.

### Clearest leaks — material spend, zero return (highlighted subset)
Lines spending at or above the default $25 minimum (which you
haven't customized) with zero/near-zero return:
- Sales Calls → Sales Rep A *(filter)* — Spend $986.33, Revenue $0.00, Profit (loss) -$986.33
- Sales Calls → Sales Rep B *(filter)* — Spend $981.42, Revenue $0.00, Profit (loss) -$981.42
- Sales Calls → Sales Rep C *(filter)* — Spend $951.46, Revenue $0.00, Profit (loss) -$951.46

### Below ROAS target — profitable but under target (the second check; label review)
Served ROAS below the resolved target (the default return target of 2.5, which
you haven't customized — no per-channel override set). Ranked worst-vs-target
first; comparison only, ROAS is read from the served column and never
recomputed. These lines are profitable, so they are labeled review, never
recommend-cut — they were invisible to the negative-profit signal alone.
- Facebook → Womans watch → womans quartz watch *(filter)* — Spend $1,640.39,
  Revenue $1,750.00, served ROAS 1.07x vs target 2.5 (below)  [review (below ROAS target)]
- Facebook → Watch → watch usa *(filter)* — Spend $1,737.38, Revenue $2,596.67,
  served ROAS 1.49x vs target 2.5 (below)  [review (below ROAS target)]
- Facebook → Womans watch → womans minimalistic watch *(filter)* — Spend $1,635.02,
  Revenue $2,445.00, served ROAS 1.50x vs target 2.5 (below)  [review (below ROAS target)]
- Facebook → Mens watch → mens quartz watch *(filter)* — Spend $1,648.45,
  Revenue $3,300.00, served ROAS 2.00x vs target 2.5 (below)  [review (below ROAS target)]

### Maturity
The window (2024-07-01 to 2024-07-07) is months old — well past the default
7-day conversion-settling horizon — so every line above is settled: these are
real attributed losses, not unsettled returns. The labels stand as candidate
classes: a [recommend-cut] line is a cut candidate on the experiment step, so
its prescription is a pause-test until a test judges it (our rule: we step up from watching to testing before we cut or scale).

### Coverage (two signals)
Leaks surface on TWO signals: negative attributed profit (the first check, above) AND
below-ROAS-target underperformance (the second check). Target-relative underperformance
— a profitable line below its ROAS target — is now caught by the second check, closing
the gap this scan used to confess. The target is the default return target of 2.5
(your per-channel targets, not yet customized); ROAS is the served
column compared against config, never recomputed by the brain.
⚠ Attribution vs incrementality, the sales the ads actually caused (once, not per line): a high-spend,
low-attributed-revenue line may be genuine waste OR an upper-funnel / assist
channel whose conversions are credited to other touches — attributed
Profit (loss) cannot tell them apart. Treat suspected upper-funnel cuts with
extra caution; distinguishing needs an incrementality test / media-mix model
the brain does not run.

### Do this now
1. **Pause the zero-return Sales-Calls lines for one test window - as a test, not a cut.**
   *Why: real spend for $0.00 attributed return, but zero credit doesn't prove zero incrementality,
   the sales the ads actually caused (our rule: a test settles an unclear result). Confidence: moderate until the test reads.*
   **Plan** - judge by: Sales Calls conversions and revenue from every source,
   and the Unknown-Source share (re-run this report counted the same way, audit line
   above) · re-check: 2026-06-03 (the brain's calculation: as-of 2026-05-20 + a 7-day test
   window + your 7-day settling horizon) · reverse: if either moves,
   restore the lines and fix identity resolution first.
2. **Pause-test the Search-Brand -> Watch lines before any cut.**
   *Why: the worst line spends $3,462.63 and loses on it, on attributed credit
   alone (our rule: we step up from watching to testing before we cut or scale). Confidence: moderate - branded search may be an assist.*
   **Plan** - judge by: branded-search conversions and revenue from every
   source, as a holdout (some of your audience kept away from the ads as a comparison) where the platform can split, else pause-and-watch (the
   weaker design) (re-run this report) · re-check: 2026-06-03 (the brain's calculation: as
   item 1) · reverse: if total branded revenue falls, restore and
   treat these as assists.
3. **Review, don't cut, the below-target Facebook lines.**
   *Why: profitable but under the 2.5 ROAS target, so review, not cut (our rule: we step up from watching to testing before we cut or scale). Confidence: moderate - the target is an untuned default.*
   **Plan** - judge by: each line's served ROAS against your target (re-run
   this report) · re-check: 2026-06-03 (the brain's calculation: as item 1) ·
   reverse: if they clear target, drop the review.

Our rules: your decision framework - the generic default, which you haven't customized.
Want me to save this as your plan and track the tests? I'll show you exactly what I'd record first. If you want it narrower or staged, say so - this plan is a proposal.
`Audit: framework rules - 1 DF-TEST · 2 DF-LADDER · 3 DF-LADDER`

Next: confirm the three Sales-Calls zero-return lines and the four Search-Brand
→ Watch lines against the platform UI, then start the pause-tests above. Or hand
the cut candidates to budget-reallocation-grounded to size the pause-test set
(line names only; it re-reads them on its own basis and discloses the step-size
cap, our rule: we cap how much spend moves at once).
