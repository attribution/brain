<!-- Pinned reference (../orientation/SKILL.md step 4, the fixed summary-channel test): on the SYNTHETIC store Acme Store (project 1234), the plugin eval fixture's main read (plugin/evals/_mocks/attribution/get_dashboard_report.md: Google Ads: Acme $7,000.00 / $15,400.00; Meta Ads: Acme $5,000.00 / $3,500.00; Direct Traffic $0.00 / $20,000.00; Unknown Source $0.00 / $9,100.00; Total $12,000.00 / $48,000.00). Part 1, the fixture as served: Direct Traffic and Unknown Source both at $0.00 are not a match, and nothing is flagged. Part 2, the same read with one synthetic summary row, Paid Traffic $12,000.00 / $18,900.00 (Google plus Meta): both parts flag it. Part 3, Part 2's read on a local surface: (a) runs, (b) is not run and says so. Briefing excerpts: the assumption line and the read's audit line. -->
## Part 1 - the eval fixture: nothing flagged

**Brain (section 2, the assumption):**

5. **No line looks like a summary channel that re-counts others.** I checked every top-level channel with spend for a matching spend, and the channels' revenue against the total.

**The read's audit line:**

`Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-09-12 to 2026-10-11 · why: the verdict read · summary test: (a) rows with spend Google Ads: Acme $7,000.00, Meta Ads: Acme $5,000.00, no match; (b) $48,000.00 - $48,000.00 = $0.00, no excess, the brain's calculation · Settings: generic (none saved); yours: none`

## Part 2 - one summary row: flagged by both parts

**Brain (section 2, the assumption):**

5. **1 line looks like a summary channel that re-counts others: Paid Traffic.** Its spend matches your total spend while other paid channels also spend, and its revenue is exactly the amount your channels add up to above the total. I've left it out of every sum and verdict. If it is a summary channel, say so and I'll keep it out from now on.

**The read's audit line:**

`Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-09-12 to 2026-10-11 · why: the verdict read · summary test: (a) Paid Traffic $12,000.00 = the Total, with other paid rows; (b) $66,900.00 - $48,000.00 = $18,900.00 = Paid Traffic's revenue, the brain's calculation · Settings: said in this chat; yours: paid return target 3x (yours)`

## Part 3 - the same read on a local surface

**Brain (section 2, the assumption):**

5. **1 line looks like a summary channel that re-counts others: Paid Traffic.** Its spend matches your total spend while other paid channels also spend. I've left it out of every verdict. The revenue check for summary channels needs a calculation, so it was not run here.

**The read's audit line:**

`Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-09-12 to 2026-10-11 · why: the verdict read · summary test: (a) Paid Traffic $12,000.00 = the Total, with other paid rows; (b) not run (local surface) · calculator: none (local surface) · Settings: generic (none saved); yours: none`
