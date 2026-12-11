## 10. Subscription cohort economics (the Cohort report)

The Cohort report's stated purpose: *"see how fast your ad spend breaks even and track lifetime
value over time."*

### Bounded cost, unbounded revenue

A cohort is fixed by **cost**: pick a period, and every touch with a cost in it forms the cohort.
That cost never changes however far forward you look. **Revenue accrues to that fixed cost going
forward**, and, when the view keeps later revenue attached to the acquiring visits (Exclude-after-
cutoff on Date range, or the Lifetime scope), it keeps accruing for the life of the customer. The
vendor's words: *"the look-forward window never closes; a campaign from a year ago still gets
credit when a customer converts today"*: true with no time cap, and under Date range scope only
while no later visit takes over. A subscription business can then rationally spend, say, three
months of revenue to acquire a customer who stays nine: watch the fixed cost get chased down by
growing revenue until it crosses.

### What keeps lifetime revenue with the acquiring spend

Without a cutoff rule or Lifetime scope, a later touch (retargeting, a direct visit before a
renewal) takes over and pulls revenue away from the original spend, and the acquiring period looks
like it stopped producing. Exclude-after-cutoff does this by **reassigning whole conversions**;
Lifetime does it by **sharing every conversion fractionally** (section 5 table). The choice
determines whether you are measuring acquisition-to-lifetime-value at all.

### The Cohort report requires a look-forward view

The Cohort report is a look-forward instrument. Run against a backward view it produces a hybrid
(correctly attributed data combined incorrectly; vendor-confirmed). Check the view's
direction first and refuse on a backward view. **Both forward scopes are valid** for the Cohort
report: on a Lifetime view it reads Lifetime, and the Lifetime revenue-gap rule applies (section 9,
the "Lifetime gap" reading rule).

### Break-even is a computed field

The report surfaces the break-even period directly. Vendor example: a week's cohort spent $7,383;
week 1 generated $0, week 2 $6,000, week 3 another $1,500 (cumulative $7,500): break-even week 3.
Read it; never hand-assemble it from separate dashboard pulls.

### Report controls

- **Granularity:** day, week, month, quarter. (Day-level enables findings like "Google Ads never
  break even on weekends," a documented case that led to shifting spend midweek.)
- **Channel / campaign drill-down:** "how fast does it break even, or does it at all?" For long
  cycles this is the right leak question, replacing "is this negative this period."
- **Absolute revenue view:** total revenue from a period's ads regardless of profitability. Useful
  for promo evaluation (documented case: a three-week 50% discount produced the same total revenue
  as a normal week; more customers, no incremental revenue).

---
