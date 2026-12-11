## 9. Reading rules (the traps, stated as rules)

**1. Don't judge recent, narrow look-forward ranges as "no return."** *Name: young ranges.* The revenue hasn't accrued
yet (example B, row 1). Forward periods keep growing (section 4.5). In a subscription business even
a months-old cohort may not have crossed break-even, and that is expected. Either age the window,
use the Cohort report, or state that recent returns are incomplete. Backward periods, by contrast,
settle when the period ends.

**2. Cost-per-conversion is defensible; revenue-per-conversion usually is not (under
look-forward).** *Name: cost per conversion holds.* Cost / Conversions describes one cohort on one basis. Revenue / Conversions mixes
bases whenever the selected conversion event is not the only revenue event: Conversions counts the
selected event, Revenue accrues every revenue event in the view's revenue group (example B, row 5:
"$20 per conversion" when the conversion produced $3). General test for any server ratio: **do the
numerator and denominator count the same thing, over the same cohort, on the same basis?** (The
test is "do the two numbers count the same thing," not "did the user have both numbers.")

**3. A $0 or low-revenue range may be a rule artifact, not a dead period.** *Name: rule artifacts.* Under Exclude-after-
cutoff, revenue can be reassigned to an earlier cohort (example B, row 7). Know the view's traffic
option before calling a range unproductive.

**4. Cost is touch-date-windowed.** *Name: touch-dated cost.* Look-forward Cost is spend whose touches fell in the range. It
can differ from the ad platform's calendar spend. Don't reconcile naively.

**5. Read break-even and LTV from the Cohort report; don't reconstruct them from dashboard pulls.** *Name: break-even from the Cohort report.*
The Cohort report computes break-even period and cumulative revenue natively and auditably.

**6. Under Lifetime scope, the gap is not a leak.** *Name: Lifetime gap.* Rows sum to less than what the range collected;
the difference is credit held by visits outside the range. Never narrate it as missing, lost or
unattributed revenue. Conversion counts are fractional: never round them into "closed N deals."
Conversions dated before the range are excluded; say so. On the Cohort report (revenue-only) only
the revenue-gap half applies.

**7. The two types are not comparable as numbers.** *Name: not comparable as numbers.* They put different visits and conversions in a
range ([Attribution types](https://docs.attributionapp.com/docs/attribution-types)). Compare like with like: same type,
same window or scope, varying only the date range or the model. A backward read may be used to
check **whether** credit exists for something that reads zero on a forward view (a presence test);
the numeric difference between the two must never be narrated as an under-credit amount.

**8. All Traffic and Raw Traffic differ on purpose.** *Name: All versus Raw Traffic.* All Traffic is modeled: it counts a
conversion only when a visit inside the window or scope earned it. Raw Traffic counts by date only.
Under Lookback Window, conversions with no in-window visit appear only in Raw Traffic. Under
Marketer Spend View, All Traffic includes conversions dated after the range and excludes those
before it. Explain the gap by these mechanics before suspecting tracking.

**9. The same question has many defensible answers.** *Name: many defensible answers.* Type, window or scope, traffic option, cutoff
event, model, revenue group and company-based attribution each change the result legitimately. A
conclusion that holds across several configurations (of the same type) is robust; one that holds
under a single configuration is fragile and should be flagged.

### The failure the forward facts rule out

Reading a forward-view zero as spend "falling off the end of the window," a "30-day lookahead," or
"outside the forward window." **No such forward time window exists**: forward accrual has no time
cap, and the lookback does not apply to a forward view. A forward-view zero is explained by the
drill-down below, never by a time-window cap. State only documented or vendor-confirmed semantics
for a view setting; never infer a setting's behavior from its name (the no-semantics rule in `../../always-on.md`,
no-semantics).

### The forward-view zero drill-down

A **zero-attribution row on above-threshold spend on a FORWARD (Marketer Spend) view** gets a
**drill-down offer, never a certainty stamp**. Work the checks in order of cheapness, and **never**
attribute the zero to a forward time-window cap (none exists):

1. **Backward long-window basis check (a presence test).** Re-read the same spend on a backward
   view over a long lookback: the conversions may exist but be anchored to the other end of the
   journey. This check establishes **whether** credit exists; it never measures how much the
   forward view "under-credits," because the two types are not comparable as numbers (the "not comparable as numbers" reading rule).
   Never narrate the numeric difference between the forward and backward figures. Operationally:
   - **Enumerate the project's views live**, this session; never reuse a remembered list.
   - **Select the backward view with the widest lookback by its saved configuration** (the
     attribution type and day count on the saved-view record), **never by the view's name**. A
     name like "90-day" is a label, not a basis; when name and config disagree, config wins and
     the discrepancy is disclosed.
   - **Take the widest available, not the one that matches the sales cycle.** A cycle-matched
     window can miss late closes and falsely clear the zero.
   - **If the widest available is short relative to the sales cycle plus close lag, run the check
     anyway and state explicitly that it is weakened**: a backward window drops conversions whose
     touches are all older than it (section 3, documented 2026-10-04), so a zero there **does not
     clear** the basis question; it stays open and the drill-down continues.
2. **Next-touch reassignment (Date range scope).** Under Date range scope a later visit may have
   taken over and pulled the revenue to its own period, under the view's traffic/cutoff rule (the
   "Exclude All Traffic After <event>" reassignment; example B, row 7). Under Lifetime scope no
   visit takes over, so this check does not apply; a small shown share is the in-range visits'
   portion (the "Lifetime gap" reading rule), not a reassignment.
3. **Cohort immaturity.** The forward date range selects **touches**, so a recent cohort has not had
   time to accrue: its revenue simply hasn't happened yet (example B, row 1 and the "young ranges" reading rule). Young, not
   failing.
4. **Tracking / identity resolution.** If none of the above explains it, the touches may carry no
   resolvable identity (untagged, CRM-imported, heavy Unknown-Source): a tracking question,
   diagnosed like any all-zero read (`../../zero-result-protocol.md`).

Only after these does a forward-view zero become a finding, and even then it is disclosed as
**possible**, not stamped as certain.

---
