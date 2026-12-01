<!-- Pinned reference (the proposal road; ../briefing/SKILL.md, The objective). SYNTHETIC store Acme (project 1234). Part 1: "I don't know" takes the proposal road; the month report is on the surface, so the season comes from one read (the last 13 months by Month, the Total row and the channel rows), and so do the floors (each from its own series, the lowest month at or above break-even, the window's figures printed as where you are now) and the new-customer share from one first-time read: "objective reads: 2 of 2". Beat 1's section 2 opens with "The objective I'd set, from your data", each item a proposal with its evidence, numbered first, the other assumptions numbered on. Part 2: "just make it work" fits nothing in the block, so it is quoted back as the customer's words, and the proposal follows; the month report is not on the surface, so the season falls back to the one year-ago comparison and says so: "objective reads: 1 of 2". Sections 1 and 3 abridged. -->
## Part 1 - "I don't know", the month report on the surface

**Customer:** I don't know

**Brain (section 2 of beat 1):**

## 2. My assumptions (each one is yours to correct by number)
The objective I'd set, from your data:
1. **A peak from September to December, the off-season February to August.** Last year your spend and revenue ran highest from September to December [R10]; the split is the brain's calculation over the 13 served months. Confirm or adjust the months.
2. **All year: a blended floor of 3.2x and a paid floor of 1.6x.** Your lowest month at or above break-even was March for all channels, 3.21x, and February for paid alone, 1.63x [R10] (paid alone and the rounding, the brain's calculation); the generic values are no blended floor and a 2.5x paid floor. Where you are now: all channels 4.54x and paid alone 2.19x in Sep 2 to Oct 1 [R2]. Confirm or adjust.
3. **Acme Corporate PMax judged on corporate gift forms, not sales** (Attribution setup 9001, forms on the corporate gifts page). Its name marks it as a lead line, and that setup counts its forms [R2]. Confirm or adjust.
4. **A new-customer allowance on Paid Social.** 64.2% of its revenue came from first-time buyers in Sep 2 to Oct 1 [R11], at or above the 50% line (generic); tell me the return you'd accept there.
5. **Payback within 3 months.** Your cohorts broke even at month 3 [R8]. Confirm or adjust.
6. **Draft Orders as an order type.** It carried revenue with no channel [R2]. What share of Draft Orders to count as marketing's, if any.
7. **Goal: growth, for the peak; step cap 25% (generic).** Spend up 18.0% and revenue up 24.0% on the prior 30 days [R2], and spend up 31.0% and revenue up 17.0% on the same weeks last year [R3], in the peak of item 1. Confirm or adjust.
8. **I treat every other paid line as running for sales unless you tell me otherwise.**
9. **Channels share credit for each order, so counts can be fractional** - 52.9 orders means roughly 52 to 53 orders' worth of credit.

`Audit: objective: proposal road ("I don't know") · objective reads: 2 of 2 ([R10] get_channel_performance_report · by Month · last 13 months · the study's backward view · Total row and channel rows; [R11] get_first_time_purchasers_report · backward · Sep 2 to Oct 1) · floors: trailing twelve complete months Oct 2025 to Sep 2026, 12 with spend; lowest at or above 1.0x: all channels Mar 2026 3.21x, paid alone Feb 2026 1.63x (paid rows' revenue ÷ spend by month, summary channels left out), rounded to one decimal (python3) · purpose line on "Acme Corporate Form" (9001)`

## Part 2 - "just make it work", no month report on the surface

**Customer:** just make it work

**Brain (section 2 of beat 1, its opening):**

## 2. My assumptions (each one is yours to correct by number)
You said: "just make it work". I can't set that as a number, so here is the objective I'd set from your data.
The objective I'd set, from your data:
1. **A season I can't see yet.** Your revenue in Sep 2 to Oct 1 was $95,100.00 against $81,300.00 in the same weeks last year [R3]: one month of last year; the full season needs the month report. Tell me your peak months.
2. **All year: no blended floor and a 2.5x paid floor (generic).** The month report isn't on this connection, so I can't see your lowest months; these are the generic starting values. Where you are now: all channels 4.54x and paid alone 2.19x in Sep 2 to Oct 1 [R2]. Confirm or adjust.

`Audit: objective: proposal road (their words quoted: "just make it work") · objective reads: 1 of 2 (no month report on this connection; the season from [R3], the year-ago comparison)`
