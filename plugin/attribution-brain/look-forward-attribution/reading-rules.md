## 9. Reading rules (the traps, stated as rules)

**1. Don't judge recent, narrow look-forward ranges as "no return."** *Name: young ranges.* The revenue hasn't accrued
yet (example B, row 1; section 4.5). Age the window, use the Cohort report, or state that recent returns are
incomplete.

**2. Cost-per-conversion is defensible; revenue-per-conversion usually is not (under
look-forward).** *Name: cost per conversion holds.* Revenue / Conversions mixes bases whenever the selected event is
not the only revenue event (example B, row 5). Test for any server ratio: **do the numerator and denominator count the
same thing, over the same cohort, on the same basis?**

**3. A $0 or low-revenue range may be a rule artifact, not a dead period.** *Name: rule artifacts.* Under Exclude-after-
cutoff, revenue can be reassigned to an earlier cohort (example B, row 7). Know the traffic option first.

**4. Cost is touch-date-windowed.** *Name: touch-dated cost.* Don't reconcile it naively with platform calendar spend.

**5. Read break-even and LTV from the Cohort report; don't reconstruct them from dashboard pulls.** *Name: break-even from the Cohort report.*

**6. Under Lifetime scope, the gap is not a leak.** *Name: Lifetime gap.* Rows sum to less than what the range
collected; never narrate the difference as missing, lost or unattributed revenue. Never round fractional conversion
counts into "closed N deals." Say conversions dated before the range are excluded. On the Cohort report only the
revenue-gap half applies.

**7. The two types are not comparable as numbers.** *Name: not comparable as numbers.* Compare like with like (same
type, same window or scope). A backward read may test **whether** credit exists for something that reads zero on a
forward view (a presence test); never narrate the numeric difference as an under-credit amount.

**8. All Traffic and Raw Traffic differ on purpose.** *Name: All versus Raw Traffic.* All Traffic is modeled; Raw
Traffic counts by date only. Explain the gap by these mechanics before suspecting tracking.

**9. The same question has many defensible answers.** *Name: many defensible answers.* A conclusion that holds under
only one configuration is fragile and should be flagged.

### The failure the forward facts rule out

**No forward time window exists**: never read a forward-view zero as spend "falling off the end of the window," a
"30-day lookahead," or "outside the forward window." State only documented or vendor-confirmed semantics for a view
setting (the no-semantics rule in `../../always-on.md`).

### The forward-view zero drill-down

A **zero-attribution row on above-threshold spend on a FORWARD (Marketer Spend) view** gets a **drill-down offer,
never a certainty stamp**. Checks in order of cheapness:

1. **Backward long-window basis check (a presence test).** Re-read the same spend on a backward view over a long
   lookback. It establishes **whether** credit exists, never how much (the "not comparable as numbers" reading rule).
   - **Enumerate the project's views live**, this session; never reuse a remembered list.
   - **Select the backward view with the widest lookback by its saved configuration** (attribution type and day
     count), **never by the view's name**; when name and config disagree, config wins and the discrepancy is
     disclosed.
   - **Take the widest available, not the one that matches the sales cycle.**
   - **If the widest available is short relative to the sales cycle plus close lag, run the check anyway and state
     explicitly that it is weakened**: a zero there **does not clear** the basis question; the drill-down continues.
2. **Next-touch reassignment (Date range scope).** A later visit may have taken over the revenue under the view's
   traffic/cutoff rule (example B, row 7). Not under Lifetime (a small share there is the "Lifetime gap").
3. **Cohort immaturity.** A recent cohort has not had time to accrue (the "young ranges" reading rule).
4. **Tracking / identity resolution.** Untagged, CRM-imported or heavy Unknown-Source touches: diagnosed like any
   all-zero read (`../../zero-result-protocol.md`).

Only after these does a forward-view zero become a finding, disclosed as **possible**, not certain.
