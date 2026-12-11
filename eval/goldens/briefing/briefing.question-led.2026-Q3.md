> **Analysis: your marketing briefing for Acme (project 1234)** (built from: break-even payback by channel, closed-won revenue by channel, cost per opportunity)
>
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

## 1. What I studied

You asked which of your channels are paying back, and what to do about the ones that aren't. I answer it in section 3, right after the picture of your whole business. To answer it honestly I read 10 reports across your paid, organic, referral and AI-assistant channels, plus your tracking health and your pipeline. Every figure below links back to one of these.

- **[R1] Tracking health: demos in September**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R1?dashboard_report_id=EXAMPLEBRIEFR10000000000000000000000000000)
  `Audit: get_dashboard_report · "Default View" (<default_view_id>) · backward · lookback 90d · linear · Demo Booked (synthetic) · 2026-09-01→09-30 · all channels · why: the primary event, last complete month; its revenue column counts all revenue, so it is read for volume only`
- **[R2] Won deals, last full quarter, full-cycle measure (the main read)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R2?dashboard_report_id=EXAMPLEBRIEFR20000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 90d" (<won_new_business_90d_view_id>) · backward · lookback 90d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · all channels · why: the revenue-bearing event over one 90-day sales cycle; the last full quarter, its final month flagged as still settling`
- **[R3] Won deals, short cross-check (paid channels only)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R3?dashboard_report_id=EXAMPLEBRIEFR30000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 30d" (<won_new_business_30d_view_id>) · backward · lookback 30d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · scoped Google Ads / LinkedIn Ads / Reddit Ads · why: triangulates R2 on a shorter count; traffic setting differs from R2 and R4: rows only, never totals`
- **[R4] Won deals, long cross-check (paid channels only)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R4?dashboard_report_id=EXAMPLEBRIEFR40000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 180d" (<won_new_business_180d_view_id>) · backward · lookback 180d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · scoped Google Ads / LinkedIn Ads / Reddit Ads · why: triangulates R2 on a longer count`
- **[R5] New-business deals entering the pipeline (the gap check)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R5?dashboard_report_id=EXAMPLEBRIEFR50000000000000000000000000000)
  `Audit: get_dashboard_report · "Pipeline - New Business 90d" (<pipeline_new_business_view_id>) · backward · lookback 90d · position_based · Deal Created (synthetic) (override) · 2026-07-01→09-30 · all channels · result: 0 deals, total · why: the pipeline read the verdicts need`
- **[R6] All deals entering the pipeline (the workaround)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R6?dashboard_report_id=EXAMPLEBRIEFR60000000000000000000000000000)
  `Audit: get_dashboard_report · "Default View" (<default_view_id>) · backward · lookback 90d · linear · Deal Created (synthetic) (override) · 2026-07-01→09-30 · all channels · why: R5 came back zero; every pipeline, so it can include more than new business`
- **[R7] What each month's spend went on to earn, all channels**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R7?cohort_report_id=EXAMPLEBRIEFR70000000000000000000000000000)
  `Audit: get_cohort_report · "Won Deals - Spend Forward" (<look_forward_view_id>) · forward · Date range scope · linear · revenue: All Revenue · months 2026-03→2026-09 · all traffic, not scoped by channel · why: payback needs the spend-forward measure`
- **[R8] What each month's Google Ads spend went on to earn (your question's read)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-Q8?cohort_report_id=EXAMPLEBRIEFQ80000000000000000000000000000)
  `Audit: get_cohort_report · "Won Deals - Spend Forward" (<look_forward_view_id>) · forward · Date range scope · linear · revenue: All Revenue · months 2026-03→2026-09 · scoped Google Ads · why: the paid channel with enough won deals for a payback verdict; LinkedIn and Reddit have none to read`
- **[R9] Your whole business: last full quarter against the quarter before**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R9A?comparison_report_id=EXAMPLEBRIEFR9A000000000000000000000000000000000000000)
  [Open part 2 in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R9B?comparison_report_id=EXAMPLEBRIEFR9B000000000000000000000000000000000000000)
  `Audit: get_dashboard_comparison · "Won Deals - New Business 90d" (<won_new_business_90d_view_id>) · backward · lookback 90d · linear · Won Deal (synthetic) · A 2026-07-01→09-30 vs B 2026-04-01→06-30 · why: the topline first, on the main read's lens; the comparison reads baseline→recent`
- **[R10] Your whole business: last full quarter against the same quarter last year**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R10A?comparison_report_id=EXAMPLEBRIEFR10A00000000000000000000000000000000000000)
  [Open part 2 in Attribution](https://app.attributionapp.com/reports/EXAMPLE-BRIEF-R10B?comparison_report_id=EXAMPLEBRIEFR10B00000000000000000000000000000000000000)
  `Audit: get_dashboard_comparison · "Won Deals - New Business 90d" (<won_new_business_90d_view_id>) · backward · lookback 90d · linear · Won Deal (synthetic) · A 2026-07-01→09-30 vs B 2025-07-01→09-30 · why: the same quarter a year earlier, for seasonality; B dates by the code tool`

`Audit: Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool. Shares, sums and dates: code tool, inputs shown inline, brain-derived. The 14-day change check was not read this time: the payback read for your question took its place, after tracking, the topline, the main read, both cross-checks and the pipeline, so no line is flagged as already changed.`

## 2. My assumptions (each one is yours to correct by number)

1. **You run a B2B sales pipeline.** Your data tracks demos, deals entering a pipeline, and won deals, and no online orders.
2. **I judge money on won deals, not demos.** Your everyday numbers count demos, but they're set to count all your revenue beside them, not revenue from demos. Those two don't belong in the same return calculation, so I use demos for volume only.
3. **I measure over a full sales cycle, roughly 90 days.** That's a generic starting value, not one learned from your data. Tell me your real cycle and I'll use it.
4. **Credit is shared across the ads and visits that led to each deal.** That's why counts can be fractional: 6.2 deals means roughly 6 deals' worth of credit.
5. **A channel needs at least 3 won deals before I'll call a verdict.** That's a generic default too. It blocks a verdict, not a test: a campaign group with nothing on any measure and at least $5,000 of spend in the period gets a test (also a generic starting value).
6. **My recommendations follow a generic decision framework, cited in plain words below ("our rule: ...").** You can read it and replace it with your own.
7. **Revenue here is revenue as your revenue setting counts it.** I haven't confirmed that it counts won deals only, so I don't call it won revenue. Tell me if it counts won deals alone and I'll say so.
8. **"Paid Traffic" is a summary channel that re-counts others, so I left it out.** Its spend equals your whole paid total [R2], so it re-counts the paid channels instead of adding one.
9. **I treat every paid line as running for won deals unless you tell me otherwise.** Tell me which lines run for awareness or leads and how you judge them; I'll judge those on your measure, never on sales.

## 3. What your data says

**Your whole business first, last full quarter (Jul 1 to Sep 30) [R9, R10]:** revenue was $1,270,750.00, $90,750.00 more than the quarter before (Apr 1 to Jun 30) and $220,750.00 more than the same quarter last year (Jul 1 to Sep 30, 2025). Spend for Jul 1 to Sep 30 was $462,000.00, $22,000.00 more than the quarter before and $72,000.00 more than the same quarter last year; profit after media spend for the quarter was $808,750.00, up $68,750.00 on the quarter before and $148,750.00 on last year. Paid channels brought $240,250.00 of the quarter's revenue (19%); everything else, including revenue with no channel attached, brought $1,030,500.00 (the brain's calculation) [R2]. The business grew against both comparisons; the rest of this section asks which paid channels earn their place in that.

**Your question: which channels are paying back.**

- **Your spending as a whole earns back fast.** Every month's spend from March to August 2026 earned back what it spent within its first month [R7]. The report's own summary says recent months are declining: "newest 3 matured cohorts avg ROAS 1.77x vs 3.67x for the prior 3". September 2026's spend has earned 0.80x one month in: too early to judge [R7].
  - **One frame to keep in mind:** calendar months tell you what happened in a month; spend months tell you what that month's spend eventually earned. I report in the first and judge by the second.
  - **Your biggest earners spend nothing on media.** Last full quarter (Jul 1 to Sep 30), the report's top three profit drivers (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard) were Unknown Source, Direct Traffic and Organic Search, none of them paid [R2].
- **Among paid channels, only Google Ads has enough won deals to judge, and only one of its months has paid back.** Google Ads spend from March to September 2026 came to $693,000 and has earned $448,000 so far [R8]. Its summary reads "Paid back: 1 of 7 cohorts" [R8].

| Google Ads spend month | Spend | Earned so far | ROAS | Earned back by |
|---|---|---|---|---|
| 2026-03 | $95,000 | $76,000 | 0.80x | not yet |
| 2026-04 | $98,000 | $147,000 | 1.50x | month 3 |
| 2026-05 | $100,000 | $60,000 | 0.60x | not yet |
| 2026-06 | $100,000 | $85,000 | 0.85x | not yet |
| 2026-07 to 2026-09 | (too young to judge) | | 0.40x / 0.30x / 0.10x | still settling |

- **Inside Google Ads, last full quarter (Jul 1 to Sep 30):** "Search - Brand" returned 1.30x counting the touches 90 days back and 1.55x counting 180 days back [R2, R4]. "Search - Competitors" and "Search - AI Tools" earned no won deals on all three counts, on $55,000.00 of spend that quarter (35,000.00 + 20,000.00; the brain's calculation) [R2, R3, R4].
- **LinkedIn and Reddit have no payback to show.** Last full quarter LinkedIn's $150,000.00 earned $250.00 at most on all three counts [R2, R3, R4], and Reddit's $12,000.00 earned nothing [R2]. With no won deals there is no payback month to read, so I didn't spend a report on it.

**The rest of the picture, last full quarter (Jul 1 to Sep 30), won deals [R2]:** you spent $462,000.00. Revenue was $1,270,750.00 across about 20 won deals, leaving $808,750.00 after media spend.

| Channel (Jul 1 to Sep 30, won deals) | Spend | Revenue | Won deals (credit) | ROAS | Profit (loss) |
|---|---|---|---|---|---|
| Google Ads | $300,000.00 | $240,000.00 | 6.2 | 0.80x | -$60,000.00 |
| LinkedIn Ads | $150,000.00 | $250.00 | 0.01 | 0.00x | -$149,750.00 |
| Reddit Ads | $12,000.00 | $0.00 | 0 | 0.00x | -$12,000.00 |
| Partner Referrals | $0.00 | $140,000.00 | 3.2 | — | $140,000.00 |
| Organic Search | $0.00 | $160,000.00 | 2.4 | — | $160,000.00 |
| Webinars | $0.00 | $90,000.00 | 0.6 | — | $90,000.00 |
| Email | $0.00 | $40,000.00 | 0.5 | — | $40,000.00 |
| AI Assistants | $0.00 | $500.00 | 0.02 | — | $500.00 |
| Direct Traffic | $0.00 | $200,000.00 | 1.1 | — | $200,000.00 |
| Unknown Source | $0.00 | $400,000.00 | 5.97 | — | $400,000.00 |
| **Total** | **$462,000.00** | **$1,270,750.00** | **20** | **2.75x** | **$808,750.00** |

*The "Paid Traffic" row is left out: its spend equals your whole paid total, so it's a summary of the rows above, not a channel.*

- **Some revenue can't be traced, and right now it's a lot.** About 31% of last quarter's revenue had no channel attached (400,000.00 ÷ 1,270,750.00; the brain's calculation) [R2]. About 30% of September's demos arrived the same way (18.0 ÷ 60; the brain's calculation) [R1]. Both are above the 25% line where I treat tracking as the first fix.
- **The pipeline is healthier than closed revenue suggests.** Last quarter 410 deals entered your pipeline across all pipelines [R6]. Paid search was credited with 85.5 of them and LinkedIn with 62 [R6].
- **AI assistants are a small, young source.** ChatGPT, Claude, Gemini and Perplexity sent 420 visits last quarter. They touched 8 new deals, but almost no revenue yet [R2, R6].

## Before I plan, can you tell me these?

Whatever you tell me, fixing tracking comes first: your CRM forms and demo booking need to carry the channel each deal came from, so more of your revenue has a source before any channel is judged.

1. Which of these run for awareness or leads rather than won deals, and how you judge them: 1 "Thought Leadership", 2 "Website Visits - Target Accounts", 3 "Lead Gen - Target Accounts", 4 "Search - Competitors", 5 "Search - AI Tools".
2. Your payback target for paid channels; I'm using a generic 12 months.
3. Your real sales cycle; I'm using a generic 90 days (assumption 3).

Or just say "go on".

**Customer:** Looks right. Our sales cycle is closer to 120 days, but keep 90 for now.

> **Analysis: your marketing briefing for Acme (project 1234), continued**

Because of your reply: I keep the 90-day measure for this plan, as you asked, and I note your real cycle is closer to 120 days; the re-check dates below would move later on a 120-day measure.

## 4. What it means

- **Paying back: your marketing as a whole, carried by channels with no media spend.** Every month from March to August 2026 earned back its spend in its first month [R7], and last quarter's top three profit drivers were all unpaid [R2].
- **Paying back, on thin evidence: brand search.** "Search - Brand" is the one paid campaign returning more than it cost last quarter [R2, R4]. It's under 3 won deals, so I'm watching it, not judging it.
- **Probably not paying back: Google Ads as a whole, but not yet a verdict.** Only April 2026's spend has earned back, by month 3 [R8]. March to June are old enough to judge, but none has reached your 12-month payback target age yet, so this calls for a closer look, not a cut [R8].
- **Not paying back: LinkedIn for closed deals.** I checked it three ways, counting the touches 30, 90 and 180 days before each won deal. All three agree: last quarter's $150,000.00 produced $250.00 of revenue at most [R2, R3, R4]. That holds across all three, so I'm confident in it.
  - **But LinkedIn does fill the pipeline.** It was credited with 62 deals entering it last quarter, all from its two lead-gen groups [R6].
  - **Three campaign groups show nothing on any measure:** no revenue on your won-deal numbers on any count, and no deals entering the pipeline, on $70,000.00 of spend last quarter (35,000.00 + 20,000.00 + 15,000.00; the brain's calculation). They are "Thought Leadership", "Website Visits - Target Accounts" and "Retargeting - Website" [R2, R3, R4, R6]. Too few deals for a verdict, but with nothing to move, they earn a test.
- **Not paying back: two non-brand Google campaigns.** "Search - Competitors" and "Search - AI Tools" earned no won deals on any of the three counts, on $55,000.00 last quarter (35,000.00 + 20,000.00; the brain's calculation) [R2, R3, R4]. They did put deals into the pipeline last quarter, 5 and 3 [R6], so they are test candidates, not cuts.
- **Can't be judged yet:**
  - "Search - Product Platform" and "Search - Category Terms" (together $205,000.00 last quarter, the brain's calculation: 110,000.00 + 95,000.00; real pipeline but few closed deals) are too few deals for a verdict [R2, R6].
  - Google Ads spend from July to September 2026, still settling [R8].
  - AI assistants, too small and too young [R2].
- **A blind spot in what I can measure.** I can't count new-business deals entering your pipeline. Narrowed to new business, that count comes back zero for the whole quarter [R5], which can't be true when the all-pipeline count is 410 [R6].
  - Why the two don't match is unverified; the likely cause is that the deal-created signal doesn't carry the pipeline label (judgment).
  - Until it's fixed I use the all-pipeline count. The catch: it can include deals beyond new business, so it reacts less sharply to a change in new-business spend.

## 5. What you should do

1. **Fix tracking first.**
   *Why: about 31% of last quarter's revenue has no channel attached [R2], so no channel read climbs past a test (our rule: we step up from watching to testing before we cut or scale). Confidence: high.*
2. **Pause the three LinkedIn campaign groups that show nothing on any measure, for one sales cycle - as a test, not a cut.**
   *Why: no revenue on your won-deal numbers on three checks and no deals entering the pipeline last quarter [R6]; they are 15.2% of last quarter's paid spend (70,000.00 ÷ 462,000.00; the brain's calculation), inside your 25% per-move limit (our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result; we cap how much spend moves at once). Confidence: moderate - these ads may work in ways I can't see.*
   **Plan** - judge by: deals entering your pipeline from every source, plus the untraced share, counted the same way as [R6] · re-check: 2027-01-10 (the brain's calculation: start 2026-10-12 + 90-day cycle) · reverse: deals entering the pipeline fall 20% or more against the baseline - restore all three. Baseline: [pending - read for 2026-07-14 to 2026-10-11 when you save the plan]
3. **Review Google Ads before changing its spend.**
   *Why: one of its four spend months old enough to judge has earned back [R8], and none has reached your 12-month target age (our rule: we step up from watching to testing before we cut or scale, review step). Confidence: moderate.*
   **Plan** - judge by: the March to June 2026 Google Ads spend months against your payback target (re-run [R8]) · re-check: 2027-01-10 (the brain's calculation, as above) · reverse: if those months earn back inside target, move Google Ads to hold.
4. **Queue the two zero-deal non-brand Google campaigns, "Search - Competitors" and "Search - AI Tools", as the next test.**
   *Why: no won deals on three checks last quarter [R2, R3, R4], but running both tests at once would move 27.1% of last quarter's spend (125,000.00 ÷ 462,000.00; the brain's calculation), over your 25% limit (our rule: we cap how much spend moves at once). Confidence: moderate.*
   **Plan** - judge by: decided when it starts, on the same grammar · re-check: set at start · reverse: set at start.

Our rules: your decision framework - the generic default, which you haven't customized.
`Audit: framework rules - 1 DF-LADDER · 2 DF-FLOOR, DF-TEST, DF-STEP · 3 DF-LADDER · 4 DF-STEP`

> **Watching, not acting** (under the 3-deal bar)
> - **Brand search ("Search - Brand", $40,000.00 last quarter).** Resolves when it reaches 3 won deals on the 90-day measure; re-read 2027-01-10 (the brain's calculation, as above).
> - **LinkedIn's lead-gen groups ("Lead Gen - Target Accounts" and "Lead Gen - Content", $50,000.00 and $30,000.00 last quarter).** They fill the pipeline but almost none close [R2, R6]; they get their own test when the first one reads, judged on whether their deals close. Re-read 2027-01-10.
> - **Reddit Ads ($12,000.00 last quarter, no won deals, 4 entering the pipeline) [R2, R6].** Joins the Google test queue; re-read 2027-01-10.

## 6. How to do it

**1. Fix tracking (this week).**
- **Untraced demos and deals.** Ask whoever owns your CRM forms and demo-booking flow to make every demo booking and new contact carry how the person arrived: the source on the booking form, plus the ad click IDs passed through the booking tool.
  - *Why it matters:* every untraced deal is one I can't credit to the work that earned it, so every channel looks worse than it is.
- **The new-business blind spot.** Forward this to whoever manages your Attribution account:

  > Please make the Deal Created (synthetic) event carry the deal's pipeline, so that the New Business pipeline filter can count it. Then create a saved view copied from "Won Deals - New Business 90d", changing only the conversion event to Deal Created (synthetic). Check it returns deals for 2026-07-01 to 2026-09-30. The equivalent read today returns zero (report link [R5] above).

If you want the exact steps in your CRM or in Attribution, ask me.

**2. LinkedIn test (start Monday, October 12).**
- **What to pause:** in LinkedIn Campaign Manager, pause these campaign groups, every campaign inside each:
  - "Thought Leadership"
  - "Website Visits - Target Accounts"
  - "Retargeting - Website"
- **What to leave running:** everything else, including both lead-gen groups.
- **Design:** a straight pause of three groups. A geographic or account-list holdout (keeping one region or account list away from the ads as a comparison) would be a stronger design, but these groups show no measurable deals either way, so the risk of a plain pause is low.
- **How it's judged:** I read deals entering your pipeline on January 10 and compare them to the 90 days before the pause.
- **Once you pause, I'll date it from your spend; you won't need to tell me when.**
- *Why a test and not a cut:* "Thought Leadership" sends no clicks to your site at all, so attribution can't see it working or failing. Turning it off and watching what happens is the only honest way to find out.

If you want the exact steps in LinkedIn Campaign Manager, ask me.

**3. Google Ads review.** No spend change. In Google Ads, compare "Search - Product Platform" and "Search - Category Terms" against your sales team's notes on which of those deals actually closed. Their spend decides whether Google Ads earns back. Judge it on January 10.
- *Why look before cutting:* only part of Google's spend has had time to earn back, and a cut now would judge young months as failures.

If you want the exact steps in Google Ads, ask me.

**4. Google test (queued, to start after January 10).**
- **What to pause:** in Google Ads, these two campaigns:
  - "Search - Competitors"
  - "Search - AI Tools"
- **What to leave running:** "Search - Brand" and every other campaign.
- **I'll write the full plan when it starts.** *Why queued:* together with the LinkedIn pause it would move more than a quarter of your spend at once, too big a jump to read cleanly.

If you want the exact steps in Google Ads, ask me.

## 7. Anything you'd like to change?

When you're happy with it, I can save it all in one go: this account (Acme, project 1234), so the next session starts without asking; this setup (won deals as the money measure, the 90-day measure, credit shared across touches, and "Paid Traffic" recorded as a summary channel), your note that your sales cycle is closer to 120 days; and this plan with its tests. Before I do, I'll show you exactly what I'd record, and I'll write nothing until you say yes.

Your search spend is large enough to check keyword by keyword; ask me for the keyword leak report.
