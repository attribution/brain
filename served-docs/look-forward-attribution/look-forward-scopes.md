## 5. The two look-forward scopes

The scope is a per-view setting, served by `list_project_views` as `look_forward_scope` with
exactly two values, `date_range` and `lifetime`. A missing value means `date_range` (the API
default); any other value is rejected by the API with a 400, so an unexpected served value is a
served-shape surprise to report, not a third scope. The MCP sends the scope only on forward
requests, and only when it isn't `date_range`. The scope applies **when the type is forward**; on a
backward view the stored value is simply not applicable (section 1). **Lifetime applies across all
reports and features**, the Cohort report and the traffic options included (vendor-confirmed).

**Read the scope from the view record, never from a header.** Skills read `look_forward_scope` from
`list_project_views` for the view they bind, and only when that view's type is forward. A report
header with no scope line is consistent with Date range (the API default; a live forward Date
range dashboard header, 2026-10-05, printed model, conversion event and type only) but is
corroboration, not the source.

### Date range scope (default)

- The visits inside the range **share** the conversions they collect. Visits before the range get
  **nothing** (unlike Lookback Window, which would co-credit them).
- Under Date range scope, forward reach continues **until the customer comes back through a new
  visit after the range**. That visit **takes over**, and later conversions belong to the period
  containing it. Vendor-confirmed ("forward reach stops at the next touch"), under Date range scope
  only.
- Which visits count as a "new visit" is set by the **traffic option**: an excluded visit (e.g. a
  direct visit under Exclude Direct, or any visit after the cutoff under Exclude-after-cutoff)
  cannot take over, so reach extends past it.
- **Every conversion lands whole in exactly one period.** Easy to total and compare period against
  period.

### Lifetime scope

- **Nothing takes over.** Under Lifetime scope no visit takes over: the in-range visits keep a
  share of **every later conversion of the customer, for life**.
- Each conversion is split across the customer's **whole journey**, including visits before and
  after the range. The report shows **only the in-range visits' share**.
- Consequences (all three are reading traps, section 9):
  - **Rows sum to less than the conversions the range collected.** The gap is credit held by
    visits outside the range. It is not missing revenue.
  - **Conversion counts are fractional** (e.g. 0.83: half of one purchase plus a third of another).
  - Conversions dated before the range are still excluded.
- Vendor guidance: Lifetime suits subscription, repeat-purchase and long multi-touch journeys, where
  a renewal or reorder should keep crediting the spend that acquired the customer rather than move
  wholesale to the latest return visit. Keep Date range unless renewals and reorders are a large
  part of revenue.

### Two routes to lifetime credit (do not conflate)

| | Date range + **Exclude all traffic after cutoff** | **Lifetime** scope |
|---|---|---|
| Mechanism | Post-cutoff visits cannot take credit or take over, so later revenue stays with the pre-cutoff (acquiring) visits | No visit ever takes over; every conversion is shared across the whole journey |
| Credit unit | Whole conversions, reassigned | Fractional shares |
| Post-acquisition touches (retargeting, direct) | Earn nothing | Earn a share |
| Can a window show $0 because revenue moved to an earlier cohort? | Yes | Not by reassignment; but the shown share can be small |

Traffic options still decide which visits may take credit under Lifetime, as under any type; the
Cohort report on a Lifetime view reads Lifetime (both vendor-confirmed). The exact
per-option arithmetic under Lifetime has no vendor worked example yet: don't hand-derive it, read
the served figures.

---
