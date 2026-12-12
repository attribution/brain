## 10. Subscription cohort economics (the Cohort report)

### Bounded cost, unbounded revenue

A cohort is fixed by **cost**: every touch with a cost in the chosen period. **Revenue accrues to that fixed cost
going forward**, with no time cap, for the life of the customer when the view keeps later revenue with the acquiring
visits (Exclude-after-cutoff on Date range, or the Lifetime scope); under Date range scope only while no later visit
takes over.

### What keeps lifetime revenue with the acquiring spend

Without a cutoff rule or Lifetime scope, a later touch (retargeting, a direct visit before a renewal) takes over the
revenue. Exclude-after-cutoff **reassigns whole conversions**; Lifetime **shares every conversion fractionally**
(section 5 table).

### The Cohort report requires a look-forward view

On a backward view it produces a hybrid (vendor-confirmed): check the view's direction first and refuse on a backward
view. **Both forward scopes are valid**; on a Lifetime view the "Lifetime gap" reading rule applies (section 9).

### Break-even is a computed field

The report surfaces the break-even period directly. Read it; never hand-assemble it from separate dashboard pulls.

### Report controls

- **Granularity:** day, week, month, quarter.
- **Channel / campaign drill-down:** "how fast does it break even, or does it at all?" (the long-cycle leak
  question).
- **Absolute revenue view:** total revenue from a period's ads regardless of profitability (promo evaluation).
