Analysis: budget reallocation scenarios

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_report · "Default view" · linear · Order Paid · 2024-07-01 to 2024-07-07 · why: the primary event over a settled week

Reallocated spend does not always reinvest at equivalent efficiency.

### Aggressive — cut the full ranked candidate list (15 lines; no dollar gate)
Every money-losing line, ranked worst-first, each figure verbatim.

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

spend-freed: $26,438.10  ·  revenue-at-risk: $6,521.66  — the brain's calculation
  (the brain's calculation: spend-freed = Σ of the 15 Spend values above; revenue-at-risk =
   Σ of the 15 Revenue values above; counted the same way, 2024-07-01 to 2024-07-07.)
  revenue-at-risk is BIDIRECTIONAL, not an unconditional ceiling (once per
  scenario set): for over-attributed direct-response lines it is a CEILING — the
  most you could lose, true incremental loss (the sales the spend actually caused, not just
  the credit it got) lower because some of these customers
  convert through other touches even without this spend. But for any upper-funnel
  / assist line that was cut the attributed sum can UNDERstate the loss — a floor, not a
  ceiling — because its conversions are credited elsewhere; treat those as
  uncertain in both directions and validate with a holdout test before acting (a holdout keeps some of
  your audience away from the ads as a comparison).
  Measuring the real loss needs a holdout or a media-mix model the brain does not
  run. spend-freed is freed (redeployed if reallocated), not saved. (Labels:
  [recommend-cut] = Profit
  (loss) ≤ the default -$500 action threshold, which you haven't customized;
  [review] otherwise (-$100 boundary). The label never decides membership —
  Aggressive is the full ranked list.)

### Moderate — cut the worst few (top-3 of the ranked list)
 1. Google → Search - Brand → Watch → watches *(filter)*
    Spend $3,462.63, Revenue $511.67, Profit (loss) -$2,950.96  [recommend-cut]
 2. Google → Search - Brand → Watch → watch *(filter)*
    Spend $3,420.17, Revenue $600.00, Profit (loss) -$2,820.17  [recommend-cut]
 3. Google → Search - Brand → Watch → automatic *(filter)*
    Spend $3,645.89, Revenue $833.33, Profit (loss) -$2,812.56  [recommend-cut]

spend-freed: $10,528.69  ·  revenue-at-risk: $1,945.00  — the brain's calculation
  (the brain's calculation: Σ of the 3 Spend values, and Σ of the 3 Revenue values above;
   counted the same way, 2024-07-01 to 2024-07-07.) revenue-at-risk is a ceiling,
   not a forecast; spend-freed is freed, not saved. The two are kept separate —
   no net-benefit number — because the gap is where incrementality lives.

### Hold — cut nothing, observe one more period
No lines cut, no sums. Re-run against the next period to see whether the
candidate ranking has shifted.

### Maturity
The window (2024-07-01 to 2024-07-07) is months old — well past the default
7-day conversion-settling horizon — so the figures and both sums are final, not
still changing.

### Re-run option
I shared credit across every ad and visit before each sale. I can re-run this
giving all credit to the first touch, all to the last touch, more to touches
nearer the sale, or most to the first and last touch, to see how the ranking
and sums shift.

### Constraint
Even under Aggressive, no single shift should exceed the default 25%
limit on how much spend moves per period (which you haven't customized) — the buyer's risk
ceiling, not the brain's verdict.

### Do this now
1. **Pause-test the Moderate set, the worst Search-Brand lines, before any cut.**
   *Why: it frees $10,528.69 in spend against the least revenue-at-risk, on
   attributed credit alone (our rule: we step up from watching to testing before we cut or scale). Confidence: moderate - a ceiling.*
   **Plan** - judge by: branded-search conversions and revenue from every
   source, and the Unknown-Source share (re-run this report counted the same way,
   audit line above) · re-check: 2026-06-03 (the brain's calculation: as-of 2026-05-20 + a 7-day
   test window + your 7-day settling horizon) · reverse: if either
   moves, restore the spend and fix identity resolution first.
2. **Hold the freed budget until the test reads; don't assume it reinvests.**
   *Why: reallocated spend doesn't always reinvest at equal efficiency (our rule: a test settles an unclear result). Confidence: moderate until item 1 is judged.*
   **Plan** - judge by: the item 1 test · re-check: 2026-06-03 (the brain's calculation:
   as item 1) · reverse: if the test clears the pause, move the freed
   budget in steps inside your cap (our rule: we cap how much spend moves at once).
3. **Keep each shift within your per-period pace cap.**
   *Why: even Aggressive shouldn't exceed the 25% max shift, your risk ceiling,
   not the brain's verdict (our rule: we cap how much spend moves at once). Confidence: high - a disclosed cap.*

Our rules: your decision framework - the generic default, which you haven't customized.
Want me to save this as your plan and track the tests? I'll show you exactly what I'd record first. If you want it narrower or staged, say so - this plan is a proposal.
`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST, DF-STEP · 3 DF-STEP`

Next: pick a scenario to pause-test (a scenario is a pause-test set until a test
judges it, our rule: we step up from watching to testing before we cut or scale), or ask me to re-run it sharing credit another way. To match them up
against a platform's numbers first, paste the platform numbers and I'll hand off to
platform-vs-attributed-credit-check.
