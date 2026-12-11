<!-- Pinned reference: the two-beat first briefing on the SYNTHETIC store Acme (project 1234), no saved account. Beat 1 stops after section 3 and its close; the assumptions are numbered; the recent-change check flags two lines at window level, and the customer is asked only whether the changes were theirs and why, never when. The customer's reply carries context and a question. Beat 2 opens with what changed because of the reply, answers the question, dates both changes from the comparison reads (figures from eval/synthetic-fixtures/spend-steps/daily.json), and offers one bundled save: account, setup, context, the dated changes and the plan. Beat 2 opens its sections with "In short" (at most five lines, each a figure or verdict that appears again below with its read tag, the open item a statement), and the close names the recap and the team hand-off lists by what they are for, since the briefing judged lines in more than one paid channel. -->
> **Analysis: your marketing briefing for Acme (project 1234)** (built from: profit leaks, winners, weekly pacing)
>
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

## 1. What I studied

I read 5 reports across your paid, organic, referral and AI-assistant channels, plus your tracking health. Every figure below links back to one of these.

- **[R1] Tracking health: orders in September**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R1?dashboard_report_id=EXAMPLETBR10000000000000000000000)
  `Audit: get_dashboard_report · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · 2026-09-01→09-30 · why: the money event, last complete month`
- **[R2] Orders, the last four settled weeks (the main read)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R2?dashboard_report_id=EXAMPLETBR20000000000000000000000)
  `Audit: get_dashboard_report · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · 2026-09-08→10-05 · why: four weeks old enough to have settled`
- **[R3] Your whole store: those four weeks against the four before**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R3?dashboard_comparison_id=EXAMPLETBR30000000000000000000000)
  `Audit: get_dashboard_comparison · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · A 2026-09-08→10-05 vs B 2026-08-11→09-07 · why: the topline first`
- **[R4] Your whole store: those four weeks against the same weeks last year**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R4?dashboard_comparison_id=EXAMPLETBR40000000000000000000000)
  `Audit: get_dashboard_comparison · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · A 2026-09-08→10-05 vs B 2025-09-09→10-06 · why: seasonality`
- **[R5] Has anything just changed: the last 14 days against the 14 before, by line**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R5?dashboard_comparison_id=EXAMPLETBR50000000000000000000000)
  `Audit: get_dashboard_comparison · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · A 2026-09-30→10-13 vs B 2026-09-16→09-29 · why: the recent-change check`

`Audit: Study reads: 5 of 5 (presence check: the main read [R2], already the widest backward view on this revenue setting; tie-breaker: none, no other backward view counts revenue this way). Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool. Calculations: perl. Dating reads: none in beat 1 (the cohort route is off); the comparison route runs in beat 2.`

## 2. My assumptions (each one is yours to correct by number)

1. **You run an online store.** Your data tracks orders and the revenue they carry.
2. **I judge money on paid orders, counted the way your "Net Revenue" setting counts them.** You set that up as your main measure, so I use it.
3. **I read the last four settled weeks.** Orders keep arriving for about a week after a click, so newer days aren't final yet.
4. **Credit is shared across the ads and visits that led to each order.** That's why counts can be fractional: 6.7 orders means roughly 6 to 7 orders' worth of credit.
5. **I judge paid channels against a 2.5x return.** That's a generic starting value, not one learned from your business.
6. **My recommendations follow a generic decision framework, cited in plain words below ("our rule: ...").** You can read it and replace it with your own.
7. **I treat every paid line as running for sales unless you tell me otherwise.** Tell me which lines run for awareness or leads and how you judge them; I'll judge those on your measure, never on sales.

## 3. What your data says

**Your whole store first, Sep 8 to Oct 5 [R3, R4]:** revenue was $412,386.40, $38,214.15 more than the four weeks before (Aug 11 to Sep 7) and $61,092.77 more than the same weeks last year. Spend for Sep 8 to Oct 5 was $96,118.52, $4,207.30 more than the four weeks before.

- **Some revenue can't be traced, but not much.** About 9% of September's orders arrived with no channel attached (41.0 ÷ 455.6; the brain's calculation) [R1], under the line where I'd hold back channel calls.
- **Two lines changed sharply in the last two weeks.** Spend on "Search - Brand" went from $1,685.00 to $3,241.00 between Sep 16 to 29 and Sep 30 to Oct 13 [R5]. Spend on "Meta - Prospecting Broad" went from $4,202.00 to $1,494.00 over the same two weeks [R5]. Both moved by more than half (the brain's calculation), so I won't prescribe on either as if it were untouched.

## Before I plan, can you tell me these?

1. Which of these run for awareness or leads rather than sales, and how you judge them: 1 "Meta - Prospecting Broad", 2 "Search - Brand".
2. Whether the two spend changes in section 3, on 1 "Search - Brand" and 2 "Meta - Prospecting Broad", were you, and why. I'll date them from your spend myself.
3. Your target for paid return; I'm using a generic 2.5x (assumption 5). Beside it, what matters most right now: efficiency, growth, new customers, or repeat profit. I'm using blended, a generic starting value.

Or just say "go on".

**Customer:** Both were me. We raised brand for the fall sale and switched off broad prospecting because it wasn't working. Our target is 3x on paid. Is the brand raise paying off?

> **Analysis: your marketing briefing for Acme (project 1234), continued**

Because of your reply: your 3x paid target replaces the generic 2.5x; the review of "Meta - Prospecting Broad" is retired because you switched it off; the brand raise is judged as your change, not as untouched spend.

**Your question: is the brand raise paying off?** Too early to call. The raise started on Oct 1 (below), so the weeks after it aren't settled yet; I'll judge it on Oct 20, once the first full week after the raise has settled.

**When the two changes happened** (dated from your spend; you didn't need to tell me):

- **[R6] "Search - Brand", week by week, then day by day in the week that moved**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R6?dashboard_comparison_id=EXAMPLETBR60000000000000000000000) (opens the full report; this read was scoped to "Search - Brand")
  `Audit: get_dashboard_comparison · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · A 2026-09-28→10-04 vs B 2026-09-21→09-27, then A 2026-10-01 vs B 2026-09-30 · scoped to "Search - Brand" · dating read 2 of 6 for this line`
- **[R7] "Meta - Prospecting Broad", the days after its last full week**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TB-R7?dashboard_comparison_id=EXAMPLETBR70000000000000000000000) (opens the full report; this read was scoped to "Meta - Prospecting Broad")
  `Audit: get_dashboard_comparison · "Net Revenue" (<net_revenue_view_id>) · backward · lookback 30d · linear · Order Paid · A 2026-10-04 vs B 2026-10-05 · scoped to "Meta - Prospecting Broad" · the one scoped read for a stopped line`

`Audit: Dating reads, beat 2: 3 (at most 6 per line, 2 lines); beat 1's allowance not used here.`

- Spend on "Search - Brand" stepped up on Oct 1 from $120.00 a day to $240.38 a day [R6] (the brain's calculation over the daily spend rows).
- "Meta - Prospecting Broad" last spent on Oct 4 [R5, R7].

## In short

- **Where you stand:** your whole store grew against both the prior four weeks and last year [R3, R4].
- **First:** keep the brand raise running until its first settled week reads [R6].
- **Held:** can't be judged yet: the brand raise; it is your change from Oct 1 [R6], and the days since haven't settled.
- **Still open:** whether to save this plan, your 3x target and your two reasons (section 7).

## 4. What it means

- **Working: your whole store grew against both the prior four weeks and last year** [R3, R4], on spend that rose less than revenue in Sep 8 to Oct 5.
- **Can't be judged yet: the brand raise.** It is your change from Oct 1 [R6], and the days since haven't settled.
- **Settled: broad prospecting is off, by your call.** Nothing to prescribe there.

## 5. What you should do

1. **Keep the brand raise running until its first settled week reads** [R6].
   *Why: it is your change from Oct 1 and its days haven't settled (our rule: young results are watched, not judged). Confidence: moderate.*
   **Plan** - judge by: "Search - Brand" return against your 3x target (re-run this report counted the same way as [R2]) · re-check: 2026-10-20 (the brain's calculation: 2026-10-05 + 1 settled week + 7-day settling) · reverse: if its return falls below 3x on the settled week, step the budget back.
2. **Leave broad prospecting off; I'll record it as your own call.**
   *Why: you switched it off on Oct 4 after judging it yourself (judgment). Confidence: high.*

Our rules: your decision framework - the generic default, which you haven't customized.
`Audit: framework rules - 1 DF-MATURITY · 2 judgment`

## 6. How to do it

**1. Brand raise (no change now).** Leave "Search - Brand" at its current daily budget in Google Ads until Oct 20.
- *Why:* changing it again before a settled week reads would leave nothing clean to judge.

If you want the exact steps in Google Ads, ask me.

## 7. Anything you'd like to change?

I can save it all in one go: this account (Acme, project 1234), so the next session starts without asking; your main measure ("Net Revenue"); your 3x paid target, in your words; the two changes I dated, each with your reason ("raised brand for the fall sale", "switched off broad prospecting because it wasn't working"); and this plan. Before I do, I'll show you exactly what I'd record, and I'll write nothing until you say yes.

For your boss I can write a short recap; for each team, a hand-off list (search, paid social) with their lines, figures and one question each.
