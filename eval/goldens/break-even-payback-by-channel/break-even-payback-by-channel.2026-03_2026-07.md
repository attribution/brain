Analysis: break-even payback by channel

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_cohort_report · "B2B Look-Forward (Marketer Spend)" · forward · Date range scope · linear · revenue: All Revenue (not verified won-deals-only) · cohorts 2026-03-01 to 2026-07-31 · why: payback needs the spend-forward lens; months compared at the same age

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-B2B-COHORT?cohort_report_id=EXAMPLEB2BCOHORT0000000000000000)
[Open part 2 in Attribution](https://app.attributionapp.com/reports/EXAMPLE-B2B-GATE?dashboard_report_id=EXAMPLEB2BGATE00000000000000000000)

(Checked first: this read follows each month's spend forward to the deals it
went on to win. Deal payback is only valid read that way; a read that traces
credit back from each deal would have been refused. Long B2B cycles are read in MONTHS,
not weeks. A companion deal-won snapshot was read over the same cohort-formation
window 2026-03-01 to 2026-07-31 — GATE AND DISCLOSURE ONLY: per-channel deal
counts for the small-N floor and the Unknown Source share for disclosure. It is a
period snapshot; no snapshot number is ever combined with the cohort accrual
matrix — that would be TIME-SEMANTICS MIXING, an accrual matrix and a period
snapshot exchanging numbers. This is not a paths/rule-10 issue: both reads are
dashboard-family fractional.)

### What "revenue" means here
Revenue here, in the payback table and in the deal-count snapshot alike, is
revenue as your revenue setting counts it. I haven't confirmed that it counts
won deals only, so I don't call it closed-won revenue; that is a correctable
assumption. If it counts won deals alone, tell me and I'll say so.

### Headline (from the server Summary)
3 of 5 cohorts have paid back, median payback age M3 (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard). Overall ROAS 2.81x across
$500,000 spend and $1,405,000 revenue to date. Newest vs prior at the common age
M1: the server flags the 2026-07 cohort tracking below 2026-06 — declining. See
the small-N note before treating that as a verdict. (Quoted from the server
Summary, not re-derived.)

### Cohorts by acquisition month (served values, read verbatim)
| Cohort  | Spend    | Revenue to date | ROAS  | Break-Even | M1      | M2      | M3      |
| 2026-03 | $120,000 | $640,000        | 5.33x | M2         | $90,000 | $240,000| $420,000|
| 2026-04 | $110,000 | $430,000        | 3.91x | M3         | $40,000 | $95,000 | $180,000|
| 2026-05 | $100,000 | $250,000        | 2.50x | M4         | $25,000 | $60,000 | $90,000 |
| 2026-06 | $90,000  | $70,000         | 0.78x | —          | $20,000 | $45,000 | $70,000 |
| 2026-07 | $80,000  | $15,000         | 0.19x | —          | $15,000 | —       | —       |
(ROAS and Break-Even age are server-computed and read verbatim — not recomputed.)

### Small-N (deal counts from the companion snapshot — gate only)
Per-channel deal counts over the cohort-formation window: Channel Gamma shows
**2 deals**, below the minimum of 3 (a Generic B2B SLG default you
haven't customized). So Channel Gamma's read
($80,000 spend, $60,000 revenue as your revenue setting counts it) is reported as an **observation, not a
payback verdict** — at single-digit deal counts one deal moves every ratio.
Channels above the floor keep their verdicts. These counts only gate; they are
never combined with the cohort accrual figures above.

> **Watching, not acting** (below the floor, our rule: small numbers get a watch or a test, never a verdict):
> - Channel Gamma: an observation, not a verdict. What would resolve it: its
>   deal count reaching the floor. Re-read at the item 2 re-check (2026-10-29,
>   the brain's calculation as above).

### Maturity (read in months — the immaturity trap)
The 2026-06 and 2026-07 cohorts are still **immature**: on a 90-day (≈3-month)
cycle they have not had time to accrue, so their "—" Break-Even cells mean
**young, not failing**, never a zero or a loss. A channel showing thin deal
credit in a short window may be genuinely contributing and simply not matured —
the vertical's #1 wrong-verdict risk. These reads are not final until the
cohorts age past the cycle.

### Read at the same age
Comparing at the SAME age, never by totals: at M1 the 2026-03 cohort had earned
$90,000 against its spend, while the 2026-05 cohort had earned $25,000 at M1 —
lower at the same age. Against the payback target of 12 months, the three matured
cohorts break even well inside target (M2, M3, M4). Only the same MN column is
comparable — never a young cohort's total against an old cohort's total.

### Unknown-Source disclosure (companion snapshot; never a verdict)
Unknown Source carried 10 of 25 deals and $455,000 of $1,375,000 revenue (as your revenue setting counts it)
over the window — well above the 0.25 alert share. This is **disclosed, never
redistributed, and never ranked as a channel win**: Unknown-Source deals are an
identity-resolution reality of B2B (touchless / CRM-imported), not an acquisition
channel. The share is a disclosure trigger only; it is never added to or divided into a
cohort value.

### What shapes this read
What each month's spend went on to earn is shaped by the dates that select the
touches, by the next touch (on your Date range setting, a later visit takes
over), by how mature
each month is against your sales cycle, and by tracking. A month that hasn't
paid back yet is young, not failing.

### Do this now
1. **Fix tracking and identity resolution first.**
   *Why: Unknown Source carries $455,000 of revenue (as your revenue setting counts it), above the alert
   share, so no channel read climbs past review (our rule: we step up from watching to testing before we cut or scale). Confidence: high.*
2. **Re-read the youngest cohorts before judging them.**
   *Why: on a 90-day cycle the newest cohorts haven't matured; blank break-even
   cells (the BE column on the cohort page) mean young, not failing (our rule: young results are watched, not judged).*
   **Plan** - judge by: the served Break-Even age for the 2026-06 and 2026-07
   cohorts (re-run this cohort report, counted the same way) · re-check: 2026-10-29
   (the brain's calculation: cohort window end 2026-07-31 + your 90-day sales cycle) · reverse: if they break even inside target, move them to hold; if not,
   hand the channels that fed them to a pause or holdout test, where a holdout keeps some of your audience away from the ads as a comparison (our rule: a test settles an unclear result).
3. **Hold the matured cohorts; they pay back inside target.**
   *Why: they break even well inside the 12-month payback target (our rule: we step up from watching to testing before we cut or scale;
   this is the hold step). Confidence: high - served break-even, read verbatim.*

Our rules: your decision framework - the generic default, which you haven't customized.
Want me to save this as your plan and track the tests? I'll show you exactly what I'd record first. If you want it narrower or staged, say so - this plan is a proposal.
`Audit: framework rules - 1 DF-LADDER · 2 DF-MATURITY, DF-TEST · 3 DF-LADDER`
Losers I can call from this read: none. Channel Gamma is below the deal-count
floor (watching, above), and every matured cohort pays back inside target.

Next: re-read the 2026-06 and 2026-07 cohorts at M2 and M3 once they age past the
90-day cycle, and confirm whether the M1 decline holds before acting on it.
