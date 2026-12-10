## 5. The two look-forward scopes

`list_project_views` serves the per-view `look_forward_scope` with exactly two values, `date_range` and `lifetime`; a
missing value means `date_range` (the API default); any other value is a served-shape surprise to report, not a third
scope. The scope applies **only when the type is forward** (section 1). **Lifetime applies across all reports and
features**, the Cohort report and traffic options included.

**Read the scope from the view record, never from a header.** A forward report's header ("Look-forward Scope: Date
range") corroborates the view record but is never the source.

### Date range scope (default)

- In-range visits **share** the conversions they collect; visits before the range get **nothing**.
- Forward reach continues **until the customer comes back through a new visit after the range**, which **takes
  over**; later conversions belong to its period (Date range scope only).
- The **traffic option** decides what counts as a new visit: an excluded visit cannot take over.
- **Every conversion lands whole in exactly one period.**

### Lifetime scope

- **Nothing takes over.** In-range visits keep a share of **every later conversion of the customer, for life**;
  each conversion is split across the **whole journey**, and the report shows **only the in-range visits' share**.
- Reading traps (section 9): **rows sum to less than the conversions the range collected** (credit held by visits
  outside the range, not missing revenue); **conversion counts are fractional**; conversions dated before the range
  are still excluded.

### Two routes to lifetime credit (do not conflate)

| | Date range + **Exclude all traffic after cutoff** | **Lifetime** scope |
|---|---|---|
| Mechanism | Post-cutoff visits cannot take credit or take over | No visit ever takes over; every conversion shared across the journey |
| Credit unit | Whole conversions, reassigned | Fractional shares |
| Post-acquisition touches (retargeting, direct) | Earn nothing | Earn a share |
| Can a window show $0 because revenue moved to an earlier cohort? | Yes | Not by reassignment; but the shown share can be small |

Traffic options still apply under Lifetime. Per-option arithmetic under Lifetime has no vendor worked example: don't
hand-derive it, read the served figures.
